import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'student-home',
      component: () => import('@/views/StudentHomeView.vue')
    },
    {
      path: '/battle/:id',
      name: 'monster-battle',
      component: () => import('@/views/MonsterBattleView.vue')
    },
    {
      path: '/exam/:id',
      name: 'exam-runner',
      component: () => import('@/views/ExamRunnerView.vue')
    },
    {
      path: '/result/:attemptId',
      name: 'exam-result',
      component: () => import('@/views/ExamResultView.vue')
    },
    {
      path: '/history',
      name: 'student-history',
      component: () => import('@/views/HistoryView.vue')
    },
    {
      path: '/shop',
      name: 'avatar-shop',
      component: () => import('@/views/AvatarShopView.vue')
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('@/views/AdminLoginView.vue')
    },
    {
      path: '/admin',
      name: 'admin-dashboard',
      meta: { requiresAdmin: true },
      component: () => import('@/views/AdminDashboardView.vue')
    },
    {
      path: '/admin/taxonomy',
      name: 'admin-taxonomy',
      meta: { requiresAdmin: true },
      component: () => import('@/views/AdminTaxonomyView.vue')
    },
    {
      path: '/admin/exams',
      name: 'admin-exams',
      meta: { requiresAdmin: true },
      component: () => import('@/views/AdminExamsView.vue')
    },
    {
      path: '/admin/exams/:id/questions',
      name: 'admin-questions',
      meta: { requiresAdmin: true },
      component: () => import('@/views/AdminQuestionsView.vue')
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!auth.authReady) {
    await auth.initAuth()
  }

  if (to.meta.requiresAdmin && !auth.isAdminLoggedIn) {
    return { name: 'admin-login', query: { redirect: to.fullPath } }
  }

  if (to.name === 'admin-login' && auth.isAdminLoggedIn) {
    return { name: 'admin-dashboard' }
  }

  return true
})

export default router
