import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '@/view/model/layout/index.vue'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/view/model/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: AdminLayout,
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/view/model/data-dashboard/index.vue'),
        meta: { title: '数据看板' }
      },
      {
        path: 'products',
        name: 'Products',
        component: () => import('@/view/model/commodity/index.vue'),
        meta: { title: '商品管理' }
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/view/model/order-list/index.vue'),
        meta: { title: '订单列表' }
      }
    ]
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/view/model/error/404.vue'),
    meta: { title: '页面不存在' }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.path === '/login' && token) {
    next('/dashboard')
  } else {
    next()
  }
})

export default router