import axios from 'axios'
import { generateQuestionsWithGemini } from '../../api/generate-questions.js'

export async function generateQuestionsAI({
  grade,
  subject,
  topic,
  questionType,
  count,
  difficulty,
  apiKey
}) {
  const cleanKey = apiKey?.trim() || import.meta.env.VITE_GEMINI_API_KEY?.trim() || ''

  // 1. Coba lewat endpoint server (/api/generate-questions) — dipakai di lokal (Vite) & Vercel
  try {
    const response = await axios.post(
      '/api/generate-questions',
      {
        grade,
        subject,
        topic,
        questionType,
        count,
        difficulty,
        apiKey: cleanKey || undefined
      },
      { timeout: 60000 }
    )

    const questions = response.data?.questions || []
    return {
      questions: questions.map((q, idx) => ({
        ...q,
        tempId: `ai-${Date.now()}-${idx}`,
        warnings: []
      })),
      model: response.data?.model || 'gemini-3.5-flash-lite'
    }
  } catch (err) {
    const status = err?.response?.status
    const isStaticHost = status === 404 || status === 405

    // 2. Fallback langsung dari browser untuk hosting statis seperti GitHub Pages
    if (isStaticHost) {
      if (!cleanKey) {
        throw new Error(
          'Di GitHub Pages (hosting statis), klik "Atur API Key Sementara" lalu masukkan Gemini API Key Anda, atau gunakan tombol "Copy Prompt AI".'
        )
      }
      const { questions, model } = await generateQuestionsWithGemini(
        { grade, subject, topic, questionType, count, difficulty },
        cleanKey
      )
      return {
        questions: questions.map((q, idx) => ({
          ...q,
          tempId: `ai-${Date.now()}-${idx}`,
          warnings: []
        })),
        model
      }
    }

    const message =
      err?.response?.data?.error ||
      err?.message ||
      'Gagal menghubungi Gemini API. Coba gunakan fitur "Copy Prompt AI".'
    throw new Error(message)
  }
}
