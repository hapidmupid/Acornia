import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { supabase, isSupabaseConfigured } from '@/services/supabaseClient'

const STUDENT_KEY = 'pintarsd_student_session_v1'
const PROFILES_KEY = 'pintarsd_student_profiles_v1'
const ADMIN_LOCAL_KEY = 'pintarsd_admin_session_v1'

export const DEFAULT_LOCAL_ADMIN_EMAIL =
  import.meta.env.VITE_ADMIN_EMAIL?.trim() || 'admin@pintarsd.id'
export const DEFAULT_LOCAL_ADMIN_PASSWORD =
  import.meta.env.VITE_ADMIN_PASSWORD?.trim() || 'pintarsd123'

export const useAuthStore = defineStore('auth', () => {
  const student = ref(null) // { name, classId, className, pin? }
  const savedProfiles = ref([]) // Akun sederhana tersimpan di perangkat
  const adminUser = ref(null) // { email, mode: 'local' | 'supabase' }
  const authReady = ref(false)

  const isStudentLoggedIn = computed(() => Boolean(student.value?.name))
  const isAdminLoggedIn = computed(() => Boolean(adminUser.value))

  function loadSavedProfiles() {
    try {
      const raw = localStorage.getItem(PROFILES_KEY)
      savedProfiles.value = raw ? JSON.parse(raw) : []
    } catch {
      savedProfiles.value = []
    }
  }

  function persistProfiles() {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(savedProfiles.value))
    } catch {
      // ignore
    }
  }

  async function initAuth() {
    loadSavedProfiles()

    try {
      const rawStudent = localStorage.getItem(STUDENT_KEY)
      if (rawStudent) student.value = JSON.parse(rawStudent)
    } catch {
      student.value = null
    }

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getSession()
      if (data?.session?.user) {
        adminUser.value = { email: data.session.user.email, mode: 'supabase' }
      }
    } else {
      try {
        const rawAdmin = localStorage.getItem(ADMIN_LOCAL_KEY)
        if (rawAdmin) adminUser.value = JSON.parse(rawAdmin)
      } catch {
        adminUser.value = null
      }
    }
    authReady.value = true
  }

  function setStudentSession({ name, classId, className, pin = '', saveAsProfile = false }) {
    const cleanName = name.trim()
    if (!cleanName) throw new Error('Nama siswa harus diisi.')

    const session = {
      name: cleanName,
      classId: classId || '',
      className: className || ''
    }
    student.value = session
    localStorage.setItem(STUDENT_KEY, JSON.stringify(session))

    if (saveAsProfile) {
      const existingIdx = savedProfiles.value.findIndex(
        (p) => p.name.toLowerCase() === cleanName.toLowerCase()
      )
      const profile = {
        id: existingIdx >= 0 ? savedProfiles.value[existingIdx].id : `prof-${Date.now()}`,
        name: cleanName,
        classId: session.classId,
        className: session.className,
        pin: pin.trim()
      }
      if (existingIdx >= 0) savedProfiles.value[existingIdx] = profile
      else savedProfiles.value.unshift(profile)
      persistProfiles()
    }
  }

  function loginWithSimpleProfile(profileId, pinInput = '') {
    const prof = savedProfiles.value.find((p) => p.id === profileId)
    if (!prof) throw new Error('Profil siswa tidak ditemukan.')
    if (prof.pin && prof.pin !== pinInput.trim()) {
      throw new Error('PIN salah. Coba cek kembali ya!')
    }
    setStudentSession({
      name: prof.name,
      classId: prof.classId,
      className: prof.className
    })
  }

  function removeSavedProfile(profileId) {
    savedProfiles.value = savedProfiles.value.filter((p) => p.id !== profileId)
    persistProfiles()
  }

  function logoutStudent() {
    student.value = null
    localStorage.removeItem(STUDENT_KEY)
  }

  async function loginAdmin(email, password) {
    const cleanEmail = email.trim().toLowerCase()
    const cleanPassword = password.trim()

    if (!cleanEmail || !cleanPassword) {
      throw new Error('Email dan kata sandi wajib diisi.')
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword
      })
      if (error) throw new Error(error.message || 'Email atau password salah.')
      adminUser.value = { email: data.user.email, mode: 'supabase' }
      return adminUser.value
    }

    if (
      cleanEmail === DEFAULT_LOCAL_ADMIN_EMAIL.toLowerCase() &&
      cleanPassword === DEFAULT_LOCAL_ADMIN_PASSWORD
    ) {
      adminUser.value = { email: cleanEmail, mode: 'local' }
      localStorage.setItem(ADMIN_LOCAL_KEY, JSON.stringify(adminUser.value))
      return adminUser.value
    }

    throw new Error('Email atau kata sandi Admin tidak sesuai.')
  }

  async function logoutAdmin() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
    adminUser.value = null
    localStorage.removeItem(ADMIN_LOCAL_KEY)
  }

  return {
    student,
    savedProfiles,
    adminUser,
    authReady,
    isStudentLoggedIn,
    isAdminLoggedIn,
    initAuth,
    setStudentSession,
    loginWithSimpleProfile,
    removeSavedProfile,
    logoutStudent,
    loginAdmin,
    logoutAdmin
  }
})
