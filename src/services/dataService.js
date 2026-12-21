import { supabase, isSupabaseConfigured } from './supabaseClient'
import {
  INITIAL_CLASSES,
  INITIAL_SUBJECTS,
  INITIAL_EXAMS,
  INITIAL_QUESTIONS,
  INITIAL_ATTEMPTS
} from '@/data/seedData'

const STORAGE_KEY = 'pintarsd_local_db_v1'

function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function loadLocalDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.classes) && Array.isArray(parsed.subjects)) {
        return parsed
      }
    }
  } catch {
    // fallback to seed
  }
  const seeded = {
    classes: structuredClone(INITIAL_CLASSES),
    subjects: structuredClone(INITIAL_SUBJECTS),
    exams: structuredClone(INITIAL_EXAMS),
    questions: structuredClone(INITIAL_QUESTIONS),
    attempts: structuredClone(INITIAL_ATTEMPTS)
  }
  saveLocalDb(seeded)
  return seeded
}

function saveLocalDb(db) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch (err) {
    console.warn('Gagal menyimpan data lokal:', err)
  }
}

export function resetLocalDemoData() {
  const seeded = {
    classes: structuredClone(INITIAL_CLASSES),
    subjects: structuredClone(INITIAL_SUBJECTS),
    exams: structuredClone(INITIAL_EXAMS),
    questions: structuredClone(INITIAL_QUESTIONS),
    attempts: structuredClone(INITIAL_ATTEMPTS)
  }
  saveLocalDb(seeded)
  return seeded
}

export const dataService = {
  mode: isSupabaseConfigured ? 'supabase' : 'local',

  // ==================== CLASSES ====================
  async getClasses() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('classes').select('*').order('order', { ascending: true })
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    return [...db.classes].sort((a, b) => a.order - b.order)
  },

  async createClass(payload) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('classes').insert(payload).select().single()
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    const item = {
      id: generateId('cls'),
      name: payload.name.trim(),
      order: Number(payload.order) || db.classes.length + 1
    }
    db.classes.push(item)
    saveLocalDb(db)
    return item
  },

  async updateClass(id, payload) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('classes').update(payload).eq('id', id).select().single()
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    const idx = db.classes.findIndex((c) => c.id === id)
    if (idx === -1) throw new Error('Kelas tidak ditemukan')
    db.classes[idx] = { ...db.classes[idx], ...payload }
    saveLocalDb(db)
    return db.classes[idx]
  },

  async deleteClass(id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('classes').delete().eq('id', id)
      if (error) throw error
      return true
    }
    const db = loadLocalDb()
    db.classes = db.classes.filter((c) => c.id !== id)
    const deletedExamIds = new Set(db.exams.filter((e) => e.class_id === id).map((e) => e.id))
    db.exams = db.exams.filter((e) => e.class_id !== id)
    db.questions = db.questions.filter((q) => !deletedExamIds.has(q.exam_id))
    saveLocalDb(db)
    return true
  },

  // ==================== SUBJECTS ====================
  async getSubjects() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('subjects').select('*').order('name', { ascending: true })
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    return [...db.subjects]
  },

  async createSubject(payload) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('subjects').insert(payload).select().single()
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    const item = {
      id: generateId('sub'),
      name: payload.name.trim(),
      icon: payload.icon || 'BookOpen',
      color: payload.color || 'indigo'
    }
    db.subjects.push(item)
    saveLocalDb(db)
    return item
  },

  async updateSubject(id, payload) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('subjects').update(payload).eq('id', id).select().single()
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    const idx = db.subjects.findIndex((s) => s.id === id)
    if (idx === -1) throw new Error('Mapel tidak ditemukan')
    db.subjects[idx] = { ...db.subjects[idx], ...payload }
    saveLocalDb(db)
    return db.subjects[idx]
  },

  async deleteSubject(id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('subjects').delete().eq('id', id)
      if (error) throw error
      return true
    }
    const db = loadLocalDb()
    db.subjects = db.subjects.filter((s) => s.id !== id)
    const deletedExamIds = new Set(db.exams.filter((e) => e.subject_id === id).map((e) => e.id))
    db.exams = db.exams.filter((e) => e.subject_id !== id)
    db.questions = db.questions.filter((q) => !deletedExamIds.has(q.exam_id))
    saveLocalDb(db)
    return true
  },

  // ==================== EXAMS ====================
  async getExams() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('exams')
        .select('*')
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    return [...db.exams].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  },

  async createExam(payload) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('exams').insert(payload).select().single()
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    const item = {
      id: generateId('exam'),
      class_id: payload.class_id,
      subject_id: payload.subject_id,
      title: payload.title.trim(),
      description: (payload.description || '').trim(),
      duration_minutes: Math.max(0, Number(payload.duration_minutes) || 0),
      is_published: Boolean(payload.is_published),
      created_at: new Date().toISOString()
    }
    db.exams.unshift(item)
    saveLocalDb(db)
    return item
  },

  async updateExam(id, payload) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('exams').update(payload).eq('id', id).select().single()
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    const idx = db.exams.findIndex((e) => e.id === id)
    if (idx === -1) throw new Error('Paket ujian tidak ditemukan')
    db.exams[idx] = { ...db.exams[idx], ...payload }
    saveLocalDb(db)
    return db.exams[idx]
  },

  async deleteExam(id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('exams').delete().eq('id', id)
      if (error) throw error
      return true
    }
    const db = loadLocalDb()
    db.exams = db.exams.filter((e) => e.id !== id)
    db.questions = db.questions.filter((q) => q.exam_id !== id)
    db.attempts = db.attempts.filter((a) => a.exam_id !== id)
    saveLocalDb(db)
    return true
  },

  // ==================== QUESTIONS ====================
  async getAllQuestions() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .order('order_index', { ascending: true })
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    return [...db.questions].sort((a, b) => a.order_index - b.order_index)
  },

  async getQuestionsByExam(examId) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('questions')
        .select('*')
        .eq('exam_id', examId)
        .order('order_index', { ascending: true })
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    return db.questions
      .filter((q) => q.exam_id === examId)
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
  },

  async createQuestionsBulk(examId, items) {
    const existing = await this.getQuestionsByExam(examId)
    let nextOrder = existing.length ? Math.max(...existing.map((q) => q.order_index || 0)) + 1 : 1

    const prepared = items.map((item) => ({
      exam_id: examId,
      type: item.type || 'mcq',
      question_text: String(item.question_text || '').trim(),
      options_json: Array.isArray(item.options_json) ? item.options_json : [],
      correct_answer:
        typeof item.correct_answer === 'string'
          ? item.correct_answer
          : JSON.stringify(item.correct_answer || ''),
      explanation: String(item.explanation || '').trim(),
      is_essay: Boolean(item.is_essay),
      order_index: nextOrder++
    }))

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('questions').insert(prepared).select()
      if (error) throw error
      return data
    }

    const db = loadLocalDb()
    const created = prepared.map((q) => ({ id: generateId('q'), ...q }))
    db.questions.push(...created)
    saveLocalDb(db)
    return created
  },

  async updateQuestion(id, payload) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('questions').update(payload).eq('id', id).select().single()
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    const idx = db.questions.findIndex((q) => q.id === id)
    if (idx === -1) throw new Error('Soal tidak ditemukan')
    db.questions[idx] = { ...db.questions[idx], ...payload }
    saveLocalDb(db)
    return db.questions[idx]
  },

  async deleteQuestion(id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('questions').delete().eq('id', id)
      if (error) throw error
      return true
    }
    const db = loadLocalDb()
    db.questions = db.questions.filter((q) => q.id !== id)
    saveLocalDb(db)
    return true
  },

  // ==================== ATTEMPTS ====================
  async getAttempts() {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('attempts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100)
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    return [...db.attempts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  },

  async createAttempt(payload) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('attempts').insert(payload).select().single()
      if (error) throw error
      return data
    }
    const db = loadLocalDb()
    const item = {
      id: generateId('att'),
      exam_id: payload.exam_id,
      student_name: payload.student_name,
      student_class: payload.student_class || '',
      score: Number(payload.score) || 0,
      correct_count: Number(payload.correct_count) || 0,
      wrong_count: Number(payload.wrong_count) || 0,
      unanswered_count: Number(payload.unanswered_count) || 0,
      duration_seconds: Number(payload.duration_seconds) || 0,
      answers_json: payload.answers_json || {},
      created_at: new Date().toISOString()
    }
    db.attempts.unshift(item)
    saveLocalDb(db)
    return item
  },

  async deleteAttempt(id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('attempts').delete().eq('id', id)
      if (error) throw error
      return true
    }
    const db = loadLocalDb()
    db.attempts = db.attempts.filter((a) => a.id !== id)
    saveLocalDb(db)
    return true
  }
}
