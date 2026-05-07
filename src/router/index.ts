import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/api/request'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/RegisterView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('@/layouts/MainLayout.vue'),
      redirect: '/conversations',
      children: [
        {
          path: 'conversations',
          name: 'Conversations',
          component: () => import('@/views/conversations/ChatView.vue'),
        },
        {
          path: 'tickets',
          name: 'Tickets',
          component: () => import('@/views/tickets/TicketList.vue'),
        },
        {
          path: 'tickets/:id',
          name: 'TicketDetail',
          component: () => import('@/views/tickets/TicketDetail.vue'),
        },
        {
          path: 'knowledge/docs',
          name: 'KnowledgeDocs',
          component: () => import('@/views/knowledge/DocList.vue'),
        },
        {
          path: 'knowledge/docs/new',
          name: 'KnowledgeDocNew',
          component: () => import('@/views/knowledge/DocForm.vue'),
        },
        {
          path: 'knowledge/docs/:id/edit',
          name: 'KnowledgeDocEdit',
          component: () => import('@/views/knowledge/DocForm.vue'),
        },
        {
          path: 'knowledge/docs/:id',
          name: 'KnowledgeDocDetail',
          component: () => import('@/views/knowledge/DocDetail.vue'),
        },
        {
          path: 'knowledge/drafts',
          name: 'KnowledgeDrafts',
          component: () => import('@/views/knowledge/DraftList.vue'),
        },
        {
          path: 'knowledge/drafts/:id',
          name: 'KnowledgeDraftDetail',
          component: () => import('@/views/knowledge/DraftDetail.vue'),
        },
        {
          path: 'notifications',
          name: 'Notifications',
          component: () => import('@/views/notifications/NotificationList.vue'),
        },
        {
          path: 'audit/agent-runs',
          name: 'AgentRuns',
          component: () => import('@/views/audit/AuditLogList.vue'),
        },
        {
          path: 'profile',
          name: 'Profile',
          component: () => import('@/views/profile/ProfileView.vue'),
        },
        {
          path: 'admin/health',
          name: 'AdminHealth',
          component: () => import('@/views/admin/AdminDashboard.vue'),
        },
      ],
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const token = getToken()
  if (to.meta.public) {
    if (token && (to.path === '/login' || to.path === '/register')) {
      next('/')
    } else {
      next()
    }
  } else {
    if (!token) {
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else {
      next()
    }
  }
})

export default router
