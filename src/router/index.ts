import AuthPage from '@/components/auth/AuthPage.vue'
import ChatPage from '@/components/chat/ChatPage.vue'
import MainLayout from '@/components/main/MainLayout.vue'
import ProductPage from '@/components/product/ProductPage.vue'
import SettingsPage from '@/components/settings/SettingsPage.vue'
import { useCounterStore } from '@/stores/counter'
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    component: AuthPage,
  },
  {
    path: '/home',
    component: MainLayout,
    children: [
      { path: 'products', component: ProductPage },
      { path: 'chat', component: ChatPage },
      { path: 'settings', component: SettingsPage },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router

router.beforeEach((to, _, next) => {
  const store = useCounterStore()

  if (!store.accessToken && to.path.startsWith('/home')) {
    next('/login')
    return
  }

  if (store.accessToken && to.path === '/login') {
    next('/home/products')
    return
  }

  next()
})
