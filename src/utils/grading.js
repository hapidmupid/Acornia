/**
 * PintarSD Grading & Evaluation Utilities
 * Mendukung penilaian otomatis untuk Pilihan Ganda, Benar/Salah, Isian Singkat,
 * Pilihan Ganda Kompleks (AKM), serta koreksi mandiri untuk Essay Panjang.
 */

export function parseMultiAnswer(value) {
  if (Array.isArray(value)) {
    return [...new Set(value.map((v) => String(v).trim().toUpperCase()).filter(Boolean))].sort()
  }
  if (!value) return []
  const str = String(value).trim()
  try {
    const parsed = JSON.parse(str)
    if (Array.isArray(parsed)) {
      return [...new Set(parsed.map((v) => String(v).trim().toUpperCase()).filter(Boolean))].sort()
    }
  } catch {
    // fallback comma-separated
  }
  return [
    ...new Set(
      str
        .split(/[,;&\s]+/)
        .map((v) => v.trim().toUpperCase())
        .filter(Boolean)
    )
  ].sort()
}

export function isAnswered(question, userAnswer) {
  if (userAnswer === null || userAnswer === undefined) return false
  if (question.type === 'multi_mcq') {
    return Array.isArray(userAnswer) ? userAnswer.length > 0 : parseMultiAnswer(userAnswer).length > 0
  }
  return String(userAnswer).trim().length > 0
}

export function evaluateQuestion(question, userAnswer) {
  const answered = isAnswered(question, userAnswer)

  if (!answered) {
    return {
      status: 'unanswered',
      isCorrect: false,
      isAutoGraded: !(question.type === 'short_answer' && question.is_essay)
    }
  }

  if (question.type === 'short_answer' && question.is_essay) {
    return {
      status: 'essay',
      isCorrect: null,
      isAutoGraded: false
    }
  }

  if (question.type === 'mcq') {
    const expected = String(question.correct_answer || '').trim().toUpperCase()
    const actual = String(userAnswer).trim().toUpperCase()
    const isCorrect = expected !== '' && actual === expected
    return { status: isCorrect ? 'correct' : 'wrong', isCorrect, isAutoGraded: true }
  }

  if (question.type === 'tf') {
    const expected = String(question.correct_answer || '').trim().toLowerCase()
    const actual = String(userAnswer).trim().toLowerCase()
    const isCorrect = expected !== '' && actual === expected
    return { status: isCorrect ? 'correct' : 'wrong', isCorrect, isAutoGraded: true }
  }

  if (question.type === 'short_answer') {
    const normalize = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ')
    const actual = normalize(userAnswer)
    // Mendukung beberapa variasi jawaban benar dipisah tanda | (misal: "oksigen|o2")
    const accepted = String(question.correct_answer || '')
      .split('|')
      .map(normalize)
      .filter(Boolean)
    const isCorrect = accepted.includes(actual)
    return { status: isCorrect ? 'correct' : 'wrong', isCorrect, isAutoGraded: true }
  }

  if (question.type === 'multi_mcq') {
    const expected = parseMultiAnswer(question.correct_answer)
    const actual = parseMultiAnswer(userAnswer)
    const isCorrect =
      expected.length > 0 &&
      expected.length === actual.length &&
      expected.every((val, idx) => val === actual[idx])
    return { status: isCorrect ? 'correct' : 'wrong', isCorrect, isAutoGraded: true }
  }

  return { status: 'wrong', isCorrect: false, isAutoGraded: true }
}

export function gradeExam(questions, answersMap = {}) {
  let correctCount = 0
  let wrongCount = 0
  let unansweredCount = 0
  let essayCount = 0
  let autoGradedTotal = 0

  const details = {}

  for (const q of questions) {
    const res = evaluateQuestion(q, answersMap[q.id])
    details[q.id] = res

    if (res.isAutoGraded) {
      autoGradedTotal++
      if (res.status === 'correct') correctCount++
      else if (res.status === 'wrong') wrongCount++
      else unansweredCount++
    } else {
      essayCount++
      if (res.status === 'unanswered') unansweredCount++
    }
  }

  const score =
    autoGradedTotal > 0 ? Math.round((correctCount / autoGradedTotal) * 100) : 100

  return {
    score,
    correctCount,
    wrongCount,
    unansweredCount,
    essayCount,
    autoGradedTotal,
    totalQuestions: questions.length,
    details
  }
}

export function getEncouragement(score) {
  if (score >= 90) {
    return {
      title: 'Luar Biasa Hebat! 🌟',
      subtitle: 'Nilaimu sangat memuaskan! Pertahankan semangat belajarmu ya!',
      badge: 'Juara Bintang',
      tone: 'emerald'
    }
  }
  if (score >= 75) {
    return {
      title: 'Kerja Bagus! 🎉',
      subtitle: 'Kamu sudah menguasai sebagian besar materi. Yuk cek pembahasan biar makin jago!',
      badge: 'Hebat Sekali',
      tone: 'indigo'
    }
  }
  if (score >= 55) {
    return {
      title: 'Cukup Baik, Terus Semangat! 💪',
      subtitle: 'Sedikit lagi makin paham. Baca pembahasan di bawah lalu coba ulangi ya!',
      badge: 'Terus Berkembang',
      tone: 'amber'
    }
  }
  return {
    title: 'Jangan Menyerah, Ayo Belajar Lagi! 🚀',
    subtitle: 'Setiap kesalahan adalah langkah untuk menjadi lebih pintar. Yuk pelajari pembahasannya!',
    badge: 'Pejuang Belajar',
    tone: 'rose'
  }
}

export function formatDuration(totalSeconds) {
  const secs = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function formatCorrectAnswerDisplay(question) {
  if (question.type === 'multi_mcq') {
    const keys = parseMultiAnswer(question.correct_answer)
    return keys.join(', ')
  }
  if (question.type === 'short_answer' && !question.is_essay) {
    return String(question.correct_answer || '')
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' atau ')
  }
  return String(question.correct_answer || '-')
}

export function questionTypeLabel(type, isEssay = false) {
  if (type === 'short_answer' && isEssay) return 'Essay (Koreksi Mandiri)'
  return (
    {
      mcq: 'Pilihan Ganda',
      tf: 'Benar / Salah',
      short_answer: 'Isian Singkat',
      multi_mcq: 'PG Kompleks (AKM)'
    }[type] || 'Pilihan Ganda'
  )
}
