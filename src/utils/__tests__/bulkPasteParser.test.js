import { describe, it, expect } from 'vitest'
import { parseBulkQuestions, SAMPLE_BULK_TEXT } from '../bulkPasteParser'

describe('bulkPasteParser', () => {
  it('parses standard PRD multiple choice format cleanly', () => {
    const input = `
1. Hasil dari 12 + 15 adalah...
A. 25
B. 27
C. 28
D. 30
Kunci: B
Pembahasan: 12 ditambah 15 sama dengan 27.

2. Ibu kota provinsi Jawa Timur adalah...
A. Bandung
B. Semarang
C. Surabaya
D. Yogyakarta
Kunci: C
Pembahasan: Surabaya adalah ibu kota Jawa Timur.
`
    const { questions, totalWarnings } = parseBulkQuestions(input)
    expect(totalWarnings).toBe(0)
    expect(questions).toHaveLength(2)

    expect(questions[0].type).toBe('mcq')
    expect(questions[0].question_text).toBe('Hasil dari 12 + 15 adalah...')
    expect(questions[0].options_json).toEqual([
      { key: 'A', text: '25' },
      { key: 'B', text: '27' },
      { key: 'C', text: '28' },
      { key: 'D', text: '30' }
    ])
    expect(questions[0].correct_answer).toBe('B')
    expect(questions[0].explanation).toBe('12 ditambah 15 sama dengan 27.')

    expect(questions[1].correct_answer).toBe('C')
    expect(questions[1].options_json[2].text).toBe('Surabaya')
  })

  it('handles tolerant format variations: 1), a., A), Jawaban:, Penjelasan:, inline options', () => {
    const input = `
1) Planet terdekat dari Matahari adalah...
a. Bumi   b. Merkurius   c. Mars   d. Venus
Jawaban: b. Merkurius
Penjelasan: Merkurius adalah planet pertama yang paling dekat dengan Matahari.

(2) Hewan yang memakan tumbuhan disebut...
(a) Karnivora
(b) Omnivora
(c) Herbivora
(d) Insektivora
Kunci Jawaban: C
Solusi: Herbivora adalah kelompok hewan pemakan tumbuhan.
`
    const { questions, totalWarnings } = parseBulkQuestions(input)
    expect(totalWarnings).toBe(0)
    expect(questions).toHaveLength(2)

    expect(questions[0].options_json).toHaveLength(4)
    expect(questions[0].correct_answer).toBe('B')
    expect(questions[0].explanation).toContain('Merkurius')

    expect(questions[1].correct_answer).toBe('C')
    expect(questions[1].options_json[2]).toEqual({ key: 'C', text: 'Herbivora' })
  })

  it('auto-detects multi_mcq (AKM checklist), tf (Benar/Salah), and short_answer', () => {
    const { questions, totalWarnings } = parseBulkQuestions(SAMPLE_BULK_TEXT)
    expect(totalWarnings).toBe(0)
    expect(questions).toHaveLength(5)

    expect(questions[0].type).toBe('mcq')
    expect(questions[1].type).toBe('mcq')
    expect(questions[2].type).toBe('multi_mcq')
    expect(JSON.parse(questions[2].correct_answer)).toEqual(['A', 'C'])

    expect(questions[3].type).toBe('tf')
    expect(questions[3].correct_answer).toBe('Benar')
    expect(questions[3].options_json).toHaveLength(2)

    expect(questions[4].type).toBe('short_answer')
    expect(questions[4].correct_answer).toBe('54')
    expect(questions[4].options_json).toEqual([])
  })

  it('reports warning when answer key is missing without crashing', () => {
    const input = `
1. Warna bendera Indonesia adalah...
A. Merah Putih
B. Biru Putih
C. Kuning Hijau
D. Hitam Putih
`
    const { questions, totalWarnings } = parseBulkQuestions(input)
    expect(questions).toHaveLength(1)
    expect(totalWarnings).toBeGreaterThan(0)
    expect(questions[0].warnings.length).toBeGreaterThan(0)
    expect(questions[0].correct_answer).toBe('')
  })

  it('supports multiline explanations cleanly', () => {
    const input = `
No. 1 Sebuah persegi memiliki sisi 5 cm. Kelilingnya adalah...
A. 10 cm
B. 15 cm
C. 20 cm
D. 25 cm
Kunci: C
Pembahasan: Rumus keliling persegi adalah 4 × sisi.
Jadi 4 × 5 cm = 20 cm.
`
    const { questions } = parseBulkQuestions(input)
    expect(questions).toHaveLength(1)
    expect(questions[0].correct_answer).toBe('C')
    expect(questions[0].explanation).toContain('Rumus keliling persegi')
    expect(questions[0].explanation).toContain('20 cm')
  })
})
