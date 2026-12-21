import { describe, it, expect } from 'vitest'
import { gradeExam, evaluateQuestion } from '../grading'

describe('grading engine', () => {
  const sampleQuestions = [
    { id: '1', type: 'mcq', correct_answer: 'B', is_essay: false },
    { id: '2', type: 'tf', correct_answer: 'Benar', is_essay: false },
    { id: '3', type: 'short_answer', correct_answer: 'oksigen|o2', is_essay: false },
    { id: '4', type: 'multi_mcq', correct_answer: JSON.stringify(['A', 'C']), is_essay: false },
    { id: '5', type: 'short_answer', correct_answer: 'Penjelasan panjang', is_essay: true }
  ]

  it('evaluates short_answer case-insensitively with trim and pipe alternatives', () => {
    expect(evaluateQuestion(sampleQuestions[2], '  Oksigen  ').isCorrect).toBe(true)
    expect(evaluateQuestion(sampleQuestions[2], 'O2').isCorrect).toBe(true)
    expect(evaluateQuestion(sampleQuestions[2], 'karbon').isCorrect).toBe(false)
  })

  it('evaluates multi_mcq regardless of selection order', () => {
    expect(evaluateQuestion(sampleQuestions[3], ['C', 'A']).isCorrect).toBe(true)
    expect(evaluateQuestion(sampleQuestions[3], ['A']).isCorrect).toBe(false)
    expect(evaluateQuestion(sampleQuestions[3], ['A', 'B', 'C']).isCorrect).toBe(false)
  })

  it('computes score out of auto-graded questions and marks essay separately', () => {
    const result = gradeExam(sampleQuestions, {
      1: 'B',
      2: 'Salah',
      3: 'oksigen',
      4: ['A', 'C'],
      5: 'Menurut saya karena angkanya senilai.'
    })

    expect(result.correctCount).toBe(3)
    expect(result.wrongCount).toBe(1)
    expect(result.unansweredCount).toBe(0)
    expect(result.essayCount).toBe(1)
    expect(result.score).toBe(75)
    expect(result.details['5'].status).toBe('essay')
  })
})
