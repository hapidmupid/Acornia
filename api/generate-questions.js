// Vercel Serverless Function & Shared Local Dev Handler
// Generates structured Indonesian elementary school (SD) exam questions using Google Gemini (Free Tier)

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite'
const FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash'
]

const TYPE_DESCRIPTIONS = {
  mcq: 'Pilihan Ganda (4 opsi A, B, C, D dengan tepat 1 jawaban benar)',
  tf: 'Benar atau Salah (True/False)',
  short_answer: 'Isian Singkat (jawaban pendek berupa angka atau 1-3 kata yang jelas)',
  multi_mcq: 'Pilihan Ganda Kompleks / Checklist AKM (4 opsi A, B, C, D dengan 2 sampai 3 jawaban benar)',
  mixed: 'Campuran dari Pilihan Ganda (mcq), Benar/Salah (tf), Isian Singkat (short_answer), dan Pilihan Ganda Kompleks (multi_mcq)'
}

export function buildSystemPrompt() {
  return `Kamu adalah guru SD berpengalaman di Indonesia (Kurikulum Merdeka).
Tugasmu adalah membuat soal latihan untuk siswa Sekolah Dasar dalam Bahasa Indonesia yang santun, jelas, ramah anak, bebas ambigu, dan akurat secara materi.

Aturan ketat format output JSON:
Kembalikan HANYA sebuah JSON array valid (tanpa markdown code fence) di mana setiap elemen memiliki struktur:
{
  "type": "mcq" | "tf" | "short_answer" | "multi_mcq",
  "question_text": "Teks pertanyaan yang jelas untuk anak SD",
  "options_json": [
    { "key": "A", "text": "Teks opsi A" },
    { "key": "B", "text": "Teks opsi B" },
    { "key": "C", "text": "Teks opsi C" },
    { "key": "D", "text": "Teks opsi D" }
  ],
  "correct_answer": "B",
  "explanation": "Pembahasan singkat, sederhana, dan menyemangati yang mudah dipahami anak SD."
}

Detail per tipe soal:
1. "mcq": options_json berisi 4 opsi (A, B, C, D). correct_answer adalah satu huruf kapital: "A", "B", "C", atau "D".
2. "tf": options_json berisi [{"key":"Benar","text":"Benar"},{"key":"Salah","text":"Salah"}]. correct_answer adalah "Benar" atau "Salah".
3. "short_answer": options_json adalah [] (array kosong). correct_answer adalah jawaban singkat yang pasti (misal "27" atau "Surabaya").
4. "multi_mcq": options_json berisi 4 opsi (A, B, C, D). correct_answer adalah array JSON string dalam format string atau dipisah koma, misalnya "A,C" (minimal 2 jawaban benar, huruf kapital urut abjad).`
}

export function buildUserPrompt({ grade, subject, topic, questionType, count, difficulty }) {
  const typeLabel = TYPE_DESCRIPTIONS[questionType] || TYPE_DESCRIPTIONS.mcq
  return `Buatkan tepat ${count} soal latihan untuk siswa SD dengan detail berikut:
- Kelas: ${grade}
- Mata Pelajaran: ${subject}
- Topik / Materi: ${topic}
- Tipe Soal: ${typeLabel}
- Tingkat Kesulitan: ${difficulty}

Pastikan setiap soal sesuai usia anak ${grade}, angka dan fakta 100% benar, opsi pengecoh masuk akal, dan pembahasan mudah dipahami anak SD.`
}

function normalizeQuestion(item, fallbackType) {
  const validTypes = ['mcq', 'tf', 'short_answer', 'multi_mcq']
  let type = validTypes.includes(item?.type) ? item.type : (fallbackType === 'mixed' ? 'mcq' : fallbackType)
  if (!validTypes.includes(type)) type = 'mcq'

  let options = Array.isArray(item?.options_json) ? item.options_json : []
  if (type === 'tf') {
    options = [
      { key: 'Benar', text: 'Benar' },
      { key: 'Salah', text: 'Salah' }
    ]
  } else if (type === 'short_answer') {
    options = []
  } else {
    const keys = ['A', 'B', 'C', 'D', 'E']
    options = options.slice(0, 5).map((opt, idx) => ({
      key: String(opt?.key || keys[idx]).trim().toUpperCase(),
      text: String(opt?.text ?? opt ?? '').trim()
    }))
    while (options.length < 4) {
      options.push({ key: keys[options.length], text: '' })
    }
  }

  let correctAnswer = item?.correct_answer
  if (type === 'multi_mcq') {
    if (Array.isArray(correctAnswer)) {
      correctAnswer = correctAnswer.map((k) => String(k).trim().toUpperCase()).filter(Boolean)
    } else {
      correctAnswer = String(correctAnswer || '')
        .split(/[,;&\s]+/)
        .map((k) => k.trim().toUpperCase())
        .filter((k) => /^[A-E]$/.test(k))
    }
    if (correctAnswer.length === 0) correctAnswer = ['A', 'B']
  } else if (type === 'tf') {
    const raw = String(correctAnswer || '').trim().toLowerCase()
    correctAnswer = raw.startsWith('s') || raw === 'false' ? 'Salah' : 'Benar'
  } else if (type === 'mcq') {
    const raw = String(correctAnswer || 'A').trim().toUpperCase()
    const match = raw.match(/[A-E]/)
    correctAnswer = match ? match[0] : 'A'
  } else {
    correctAnswer = String(correctAnswer || '').trim()
  }

  return {
    type,
    question_text: String(item?.question_text || '').trim(),
    options_json: options,
    correct_answer: type === 'multi_mcq' ? JSON.stringify(correctAnswer) : correctAnswer,
    explanation: String(item?.explanation || '').trim(),
    is_essay: false
  }
}

export async function generateQuestionsWithGemini(payload, apiKey) {
  const {
    grade = 'Kelas 4 SD',
    subject = 'Matematika',
    topic = 'Pecahan Sederhana',
    questionType = 'mcq',
    count = 5,
    difficulty = 'Sedang'
  } = payload || {}

  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY belum dikonfigurasi. Tambahkan GEMINI_API_KEY di file .env atau gunakan fitur "Copy Prompt AI".'),
      { statusCode: 400 }
    )
  }

  const clampedCount = Math.min(Math.max(Number(count) || 5, 1), 20)
  const envModel = typeof process !== 'undefined' ? process.env?.GEMINI_MODEL : undefined
  const preferredModel = payload?.model || envModel || DEFAULT_GEMINI_MODEL
  const candidateModels = [...new Set([preferredModel, ...FALLBACK_MODELS])]

  const body = {
    system_instruction: {
      parts: [{ text: buildSystemPrompt() }]
    },
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: buildUserPrompt({
              grade,
              subject,
              topic,
              questionType,
              count: clampedCount,
              difficulty
            })
          }
        ]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'ARRAY',
        items: {
          type: 'OBJECT',
          properties: {
            type: {
              type: 'STRING',
              enum: ['mcq', 'tf', 'short_answer', 'multi_mcq']
            },
            question_text: { type: 'STRING' },
            options_json: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  key: { type: 'STRING' },
                  text: { type: 'STRING' }
                },
                required: ['key', 'text']
              }
            },
            correct_answer: { type: 'STRING' },
            explanation: { type: 'STRING' }
          },
          required: ['type', 'question_text', 'options_json', 'correct_answer', 'explanation']
        }
      }
    }
  }

  let data = null
  let usedModel = candidateModels[0]
  let lastError = null

  for (const modelName of candidateModels) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })

    const json = await response.json()
    if (response.ok) {
      data = json
      usedModel = modelName
      break
    }

    const errMsg = json?.error?.message || `Gemini API error (${response.status})`
    lastError = Object.assign(new Error(errMsg), { statusCode: response.status })

    // Jika error karena model tidak tersedia / deprecated, coba fallback model berikutnya
    const isModelUnavailable =
      response.status === 404 ||
      /no longer available|not found|not supported|deprecated/i.test(errMsg)

    if (!isModelUnavailable) {
      throw lastError
    }
  }

  if (!data) {
    throw lastError || Object.assign(new Error('Semua model Gemini tidak tersedia saat ini.'), { statusCode: 502 })
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (!rawText) {
    throw Object.assign(new Error('Respon AI kosong. Silakan coba lagi.'), { statusCode: 502 })
  }

  let parsed
  try {
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim()
    parsed = JSON.parse(cleaned)
  } catch {
    throw Object.assign(new Error('Format JSON dari AI tidak valid. Silakan coba generate ulang.'), {
      statusCode: 502
    })
  }

  const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.questions) ? parsed.questions : []
  const questions = list
    .map((item) => normalizeQuestion(item, questionType))
    .filter((q) => q.question_text.length > 0)

  return { questions, model: usedModel }
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json')

  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed. Gunakan POST.' })
    return
  }

  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const apiKey = payload.apiKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY
    const { questions, model } = await generateQuestionsWithGemini(payload, apiKey)
    res.status(200).json({ questions, model })
  } catch (err) {
    const status = err?.statusCode || 500
    res.status(status).json({ error: err?.message || 'Gagal menghasilkan soal dengan AI.' })
  }
}
