// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '@/view/model/layout/index.vue'

const routes = [
  {
    path: '/',
    component: AdminLayout,
    redirect: '/dashboard',
    children: [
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
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/view/model/data-dashboard/index.vue'),
        meta: { title: '数据看板' }
      }
    ]
  },
  // 404页面 - 修复类型问题
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/view/model/error/404.vue'),
    meta: { title: '页面不存在' }
  },
  // 匹配所有未定义的路由，重定向到404
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes: routes as any
})

export default router