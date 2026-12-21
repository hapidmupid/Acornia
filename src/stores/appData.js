import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { dataService, resetLocalDemoData } from '@/services/dataService'

export const useAppDataStore = defineStore('appData', () => {
  const classes = ref([])
  const subjects = ref([])
  const exams = ref([])
  const questions = ref([])
  const attempts = ref([])

  const loading = ref(false)
  const initialized = ref(false)
  const toast = ref(null) // { message, type: 'success' | 'error' | 'info' }
  let toastTimer = null

  function showToast(message, type = 'success') {
    toast.value = { message, type }
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toast.value = null
    }, 3600)
  }

  async function loadAll(force = false) {
    if (initialized.value && !force) return
    loading.value = true
    try {
      const [cls, sub, ex, qs, att] = await Promise.all([
        dataService.getClasses(),
        dataService.getSubjects(),
        dataService.getExams(),
        dataService.getAllQuestions(),
        dataService.getAttempts()
      ])
      classes.value = cls
      subjects.value = sub
      exams.value = ex
      questions.value = qs
      attempts.value = att
      initialized.value = true
    } catch (err) {
      showToast(err.message || 'Gagal memuat data.', 'error')
    } finally {
      loading.value = false
    }
  }

  // Getters / Lookup helpers
  const classMap = computed(() => Object.fromEntries(classes.value.map((c) => [c.id, c])))
  const subjectMap = computed(() => Object.fromEntries(subjects.value.map((s) => [s.id, s])))
  const examMap = computed(() => Object.fromEntries(exams.value.map((e) => [e.id, e])))

  function getQuestionsByExam(examId) {
    return questions.value
      .filter((q) => q.exam_id === examId)
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
  }

  function getQuestionCount(examId) {
    return questions.value.filter((q) => q.exam_id === examId).length
  }

  function getBestScoreForExam(examId, studentName = '') {
    const filtered = attempts.value.filter(
      (a) =>
        a.exam_id === examId &&
        (!studentName || a.student_name.toLowerCase() === studentName.toLowerCase())
    )
    if (!filtered.length) return null
    return Math.max(...filtered.map((a) => a.score))
  }

  // CRUD Classes
  async function addClass(payload) {
    const created = await dataService.createClass(payload)
    classes.value = [...classes.value, created].sort((a, b) => a.order - b.order)
    showToast(`Kelas "${created.name}" berhasil ditambahkan.`)
    return created
  }

  async function editClass(id, payload) {
    const updated = await dataService.updateClass(id, payload)
    classes.value = classes.value
      .map((c) => (c.id === id ? updated : c))
      .sort((a, b) => a.order - b.order)
    showToast('Kelas berhasil diperbarui.')
    return updated
  }

  async function removeClass(id) {
    await dataService.deleteClass(id)
    await loadAll(true)
    showToast('Kelas dihapus.')
  }

  // CRUD Subjects
  async function addSubject(payload) {
    const created = await dataService.createSubject(payload)
    subjects.value = [...subjects.value, created]
    showToast(`Mapel "${created.name}" berhasil ditambahkan.`)
    return created
  }

  async function editSubject(id, payload) {
    const updated = await dataService.updateSubject(id, payload)
    subjects.value = subjects.value.map((s) => (s.id === id ? updated : s))
    showToast('Mata pelajaran berhasil diperbarui.')
    return updated
  }

  async function removeSubject(id) {
    await dataService.deleteSubject(id)
    await loadAll(true)
    showToast('Mata pelajaran dihapus.')
  }

  // CRUD Exams
  async function addExam(payload) {
    const created = await dataService.createExam(payload)
    exams.value = [created, ...exams.value]
    showToast(`Paket ujian "${created.title}" dibuat.`)
    return created
  }

  async function editExam(id, payload) {
    const updated = await dataService.updateExam(id, payload)
    exams.value = exams.value.map((e) => (e.id === id ? updated : e))
    showToast('Paket ujian berhasil diperbarui.')
    return updated
  }

  async function removeExam(id) {
    await dataService.deleteExam(id)
    exams.value = exams.value.filter((e) => e.id !== id)
    questions.value = questions.value.filter((q) => q.exam_id !== id)
    attempts.value = attempts.value.filter((a) => a.exam_id !== id)
    showToast('Paket ujian dihapus.')
  }

  // CRUD Questions
  async function addQuestionsBulk(examId, items) {
    const created = await dataService.createQuestionsBulk(examId, items)
    questions.value = [...questions.value, ...created]
    showToast(`${created.length} soal berhasil disimpan!`)
    return created
  }

  async function editQuestion(id, payload) {
    const updated = await dataService.updateQuestion(id, payload)
    questions.value = questions.value.map((q) => (q.id === id ? updated : q))
    showToast('Soal berhasil diperbarui.')
    return updated
  }

  async function removeQuestion(id) {
    await dataService.deleteQuestion(id)
    questions.value = questions.value.filter((q) => q.id !== id)
    showToast('Soal dihapus.')
  }

  // Attempts
  async function recordAttempt(payload) {
    const created = await dataService.createAttempt(payload)
    attempts.value = [created, ...attempts.value]
    return created
  }

  async function removeAttempt(id) {
    await dataService.deleteAttempt(id)
    attempts.value = attempts.value.filter((a) => a.id !== id)
    showToast('Riwayat nilai dihapus.')
  }

  async function resetDemo() {
    resetLocalDemoData()
    await loadAll(true)
    showToast('Data demo berhasil dikembalikan ke awal.', 'info')
  }

  return {
    mode: dataService.mode,
    classes,
    subjects,
    exams,
    questions,
    attempts,
    loading,
    initialized,
    toast,
    classMap,
    subjectMap,
    examMap,
    showToast,
    loadAll,
    getQuestionsByExam,
    getQuestionCount,
    getBestScoreForExam,
    addClass,
    editClass,
    removeClass,
    addSubject,
    editSubject,
    removeSubject,
    addExam,
    editExam,
    removeExam,
    addQuestionsBulk,
    editQuestion,
    removeQuestion,
    recordAttempt,
    removeAttempt,
    resetDemo
  }
})
