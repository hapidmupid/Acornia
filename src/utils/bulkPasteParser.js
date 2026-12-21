/**
 * PintarSD Bulk Paste Parser
 * Memecah teks soal dari Word / WA / ChatGPT / Gemini menjadi daftar soal terstruktur
 * secara toleran terhadap variasi format penomoran, opsi, kunci jawaban, dan pembahasan.
 */

const QUESTION_START_RE = /^(?:(?:soal|no\.?)\s*)?(?:\((\d+)\)|(\d+)[.):\-])\s+(.+)$/i
const OPTION_LINE_RE = /^(?:\(([A-Ea-e])\)|([A-Ea-e])[.):])\s+(.+)$/
const ANSWER_LINE_RE = /^(?:kunci(?:\s+jawaban)?|jawaban(?:\s+benar)?|jawab|answer|kj)\s*[:=\-]\s*(.+)$/i
const EXPLANATION_LINE_RE = /^(?:pembahasan|penjelasan|solusi|keterangan|alasan)\s*[:=\-]\s*(.*)$/i

// Deteksi opsi yang ditulis sejajar dalam satu baris, misal: "A. 25   B. 27   C. 28   D. 30"
const INLINE_OPTIONS_RE = /(?:^|\s{2,}|\t)(?:\(([A-Ea-e])\)|([A-Ea-e])[.)])\s+/g

export const SAMPLE_BULK_TEXT = `1. Hasil dari 12 + 15 adalah...
A. 25
B. 27
C. 28
D. 30
Kunci: B
Pembahasan: 12 ditambah 15 sama dengan 27.

2. Ibu kota provinsi Jawa Timur adalah...
a) Bandung
b) Semarang
c) Surabaya
d) Yogyakarta
Jawaban: C
Pembahasan: Surabaya adalah ibu kota provinsi Jawa Timur.

3) Manakah bilangan genap di bawah ini? (Pilih semua yang benar)
A) 4
B) 7
C) 10
D) 13
Kunci Jawaban: A, C
Penjelasan: Bilangan genap adalah bilangan yang habis dibagi 2, yaitu 4 dan 10.

4. Matahari terbit dari sebelah timur.
Kunci: Benar
Pembahasan: Karena bumi berotasi dari barat ke timur, matahari tampak terbit dari arah timur.

5. Berapakah hasil dari 9 × 6?
Jawaban: 54
Pembahasan: Perkalian 9 dikali 6 menghasilkan 54.`

function splitInlineOptions(line) {
  const matches = [...line.matchAll(INLINE_OPTIONS_RE)]
  if (matches.length < 2) return null

  const extracted = []
  for (let i = 0; i < matches.length; i++) {
    const match = matches[i]
    const key = (match[1] || match[2]).toUpperCase()
    const startIdx = match.index + match[0].length
    const endIdx = i + 1 < matches.length ? matches[i + 1].index : line.length
    const text = line.slice(startIdx, endIdx).trim()
    extracted.push({ key, text })
  }
  return extracted
}

function parseAnswerForBlock(rawAnswer, options) {
  const trimmed = (rawAnswer || '').trim()
  if (!trimmed) {
    return { type: options.length ? 'mcq' : 'short_answer', correctAnswer: '' }
  }

  // Cek apakah soal Benar/Salah (tidak punya opsi A-E atau opsinya memang Benar/Salah)
  const lower = trimmed.toLowerCase()
  const isTfOptions =
    options.length === 2 &&
    options.some((o) => o.text.toLowerCase() === 'benar') &&
    options.some((o) => o.text.toLowerCase() === 'salah')

  if (
    (options.length === 0 || isTfOptions) &&
    /^(benar|salah|true|false|b|s)$/i.test(lower) &&
    !(options.length === 0 && (lower === 'b' || lower === 's'))
  ) {
    const normalized = lower.startsWith('s') || lower === 'false' ? 'Salah' : 'Benar'
    return {
      type: 'tf',
      correctAnswer: normalized,
      normalizedOptions: [
        { key: 'Benar', text: 'Benar' },
        { key: 'Salah', text: 'Salah' }
      ]
    }
  }

  // Jika tidak ada opsi A-E -> Isian Singkat
  if (options.length === 0) {
    return { type: 'short_answer', correctAnswer: trimmed }
  }

  const validKeys = new Set(options.map((o) => o.key))

  // Cek jawaban pilihan ganda kompleks (lebih dari 1 huruf: "A, C", "A & C", "A dan C", "A; B; D")
  const multiCandidate = trimmed
    .replace(/\bdan\b/gi, ',')
    .replace(/[;&/+]+/g, ',')
    .split(',')
    .map((part) => {
      const m = part.trim().match(/^\(?([A-Ea-e])\)?(?:[.):\s]|$)/)
      return m ? m[1].toUpperCase() : null
    })
    .filter((k) => k && validKeys.has(k))

  const uniqueMulti = [...new Set(multiCandidate)].sort()
  if (uniqueMulti.length >= 2) {
    return {
      type: 'multi_mcq',
      correctAnswer: JSON.stringify(uniqueMulti)
    }
  }

  // Cek jawaban tunggal, misal "B", "b.", "(B)", atau "B. 27"
  const singleMatch = trimmed.match(/^\(?([A-Ea-e])\)?(?:[.):\s]|$)/)
  if (singleMatch && validKeys.has(singleMatch[1].toUpperCase())) {
    return {
      type: 'mcq',
      correctAnswer: singleMatch[1].toUpperCase()
    }
  }

  // Fallback: cocokkan isi teks kunci jawaban dengan teks opsi
  const matchedOption = options.find(
    (o) => o.text.trim().toLowerCase() === trimmed.toLowerCase()
  )
  if (matchedOption) {
    return { type: 'mcq', correctAnswer: matchedOption.key }
  }

  return { type: 'mcq', correctAnswer: '' }
}

/**
 * Parse teks soal massal menjadi array objek soal siap preview & simpan.
 * @param {string} rawText
 * @returns {{ questions: Array, totalWarnings: number }}
 */
export function parseBulkQuestions(rawText) {
  if (!rawText || !rawText.trim()) {
    return { questions: [], totalWarnings: 0 }
  }

  // Normalisasi line endings & bersihkan karakter zero-width dari copy-paste WA/Word
  const lines = rawText
    .replace(/\r\n?/g, '\n')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .split('\n')

  const blocks = []
  let current = null
  let section = 'question' // 'question' | 'option' | 'explanation'
  let prevWasBlank = true

  function startNewBlock(number, firstLineText) {
    if (current) blocks.push(current)
    current = {
      sourceNumber: number ? Number(number) : blocks.length + 1,
      questionLines: [firstLineText.trim()],
      options: [],
      rawAnswer: '',
      explanationLines: []
    }
    section = 'question'
  }

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i]
    const trimmed = rawLine.trim()

    if (!trimmed) {
      prevWasBlank = true
      continue
    }

    // 1. Cek apakah baris adalah Kunci Jawaban
    const answerMatch = trimmed.match(ANSWER_LINE_RE)
    if (answerMatch && current) {
      current.rawAnswer = answerMatch[1].trim()
      section = 'answer'
      prevWasBlank = false
      continue
    }

    // 2. Cek apakah baris adalah Pembahasan
    const explanationMatch = trimmed.match(EXPLANATION_LINE_RE)
    if (explanationMatch && current) {
      if (explanationMatch[1].trim()) {
        current.explanationLines.push(explanationMatch[1].trim())
      }
      section = 'explanation'
      prevWasBlank = false
      continue
    }

    // 3. Cek apakah baris adalah awal soal baru
    const qMatch = trimmed.match(QUESTION_START_RE)
    if (qMatch) {
      const detectedNum = Number(qMatch[1] || qMatch[2])
      const textAfterNum = qMatch[3]

      const shouldStartNew =
        !current ||
        prevWasBlank ||
        section === 'answer' ||
        section === 'explanation' ||
        current.options.length > 0 ||
        detectedNum === current.sourceNumber + 1

      if (shouldStartNew) {
        startNewBlock(detectedNum, textAfterNum)
        prevWasBlank = false
        continue
      }
    }

    // Jika belum ada soal sama sekali tapi user lupa menulis nomor di soal pertama
    if (!current) {
      startNewBlock(1, trimmed)
      prevWasBlank = false
      continue
    }

    // 4. Cek opsi sejajar dalam satu baris (A. ... B. ... C. ... D. ...)
    const inlineOpts = splitInlineOptions(trimmed)
    if (inlineOpts && section !== 'explanation') {
      for (const opt of inlineOpts) {
        const existingIdx = current.options.findIndex((o) => o.key === opt.key)
        if (existingIdx >= 0) current.options[existingIdx] = opt
        else current.options.push(opt)
      }
      section = 'option'
      prevWasBlank = false
      continue
    }

    // 5. Cek satu baris opsi (A. / a) / (A) ...)
    const optMatch = trimmed.match(OPTION_LINE_RE)
    if (optMatch && section !== 'explanation') {
      const key = (optMatch[1] || optMatch[2]).toUpperCase()
      const text = optMatch[3].trim()
      const existingIdx = current.options.findIndex((o) => o.key === key)
      if (existingIdx >= 0) {
        current.options[existingIdx] = { key, text }
      } else {
        current.options.push({ key, text })
      }
      section = 'option'
      prevWasBlank = false
      continue
    }

    // 6. Lanjutan teks berdasarkan section aktif
    if (section === 'explanation') {
      current.explanationLines.push(trimmed)
    } else if (section === 'option' && current.options.length > 0) {
      const lastOpt = current.options[current.options.length - 1]
      lastOpt.text = `${lastOpt.text} ${trimmed}`.trim()
    } else {
      current.questionLines.push(trimmed)
    }

    prevWasBlank = false
  }

  if (current) blocks.push(current)

  let totalWarnings = 0
  const questions = blocks
    .map((block, index) => {
      const questionText = block.questionLines.join('\n').trim()
      const { type, correctAnswer, normalizedOptions } = parseAnswerForBlock(
        block.rawAnswer,
        block.options
      )

      const optionsJson = normalizedOptions || (type === 'short_answer' ? [] : block.options)
      const explanation = block.explanationLines.join('\n').trim()
      const warnings = []

      if (!questionText) {
        warnings.push('Teks pertanyaan kosong.')
      }
      if ((type === 'mcq' || type === 'multi_mcq') && optionsJson.length < 2) {
        warnings.push('Opsi jawaban kurang dari 2 pilihan.')
      }
      if (!correctAnswer || correctAnswer === '[]') {
        warnings.push('Kunci jawaban belum terdeteksi — silakan pilih manual.')
      }

      totalWarnings += warnings.length

      return {
        tempId: `bulk-${index + 1}-${Date.now()}`,
        sourceNumber: block.sourceNumber,
        type,
        question_text: questionText,
        options_json: optionsJson,
        correct_answer: correctAnswer,
        explanation,
        is_essay: false,
        warnings
      }
    })
    .filter((q) => q.question_text.length > 0 || q.options_json.length > 0)

  return { questions, totalWarnings }
}

/**
 * Membuat prompt siap salin untuk ChatGPT / Gemini Web sebagai fallback jika API limit.
 */
export function buildFallbackCopyPrompt({
  grade,
  subject,
  topic,
  questionType,
  count,
  difficulty
}) {
  const typeInstruction = {
    mcq: 'Pilihan Ganda (opsi A, B, C, D dengan 1 jawaban benar)',
    tf: 'Benar atau Salah (Kunci: Benar atau Salah)',
    short_answer: 'Isian Singkat (tanpa opsi A-D, Kunci berupa jawaban singkat)',
    multi_mcq: 'Pilihan Ganda Kompleks AKM (opsi A, B, C, D dengan 2-3 jawaban benar, tulis Kunci misal: A, C)',
    mixed: 'Campuran Pilihan Ganda, Benar/Salah, Isian Singkat, dan Pilihan Ganda Kompleks'
  }[questionType] || 'Pilihan Ganda'

  return `Buatkan ${count} soal latihan untuk siswa ${grade} mata pelajaran ${subject} tentang materi "${topic}".
Tipe soal: ${typeInstruction}
Tingkat kesulitan: ${difficulty}

Gunakan Bahasa Indonesia yang ramah, jelas, dan mudah dipahami anak SD.
WAJIB ikuti format persis seperti contoh berikut agar bisa langsung saya tempel ke aplikasi PintarSD:

1. Tulis pertanyaan di sini...
A. Pilihan A
B. Pilihan B
C. Pilihan C
D. Pilihan D
Kunci: B
Pembahasan: Penjelasan singkat dan mudah dipahami anak SD.

(Untuk Benar/Salah tidak perlu opsi A-D, langsung tulis "Kunci: Benar" atau "Kunci: Salah". Untuk Isian Singkat langsung tulis "Kunci: jawaban". Untuk Pilihan Ganda Kompleks tulis "Kunci: A, C".)`
}
