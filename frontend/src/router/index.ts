import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      redirect: '/seal/list',
    },
    {
      path: '/seal',
      children: [
        {
          path: 'list',
          name: 'SealList',
          component: () => import('@/views/seal/SealApplicationList.vue'),
          meta: { title: '盖章申请', mode: 'applicant' },
        },
        {
          path: 'finance-list',
          name: 'SealFinanceList',
          component: () => import('@/views/seal/SealApplicationList.vue'),
          meta: { title: '盖章申请', mode: 'finance' },
        },
        {
          path: 'create',
          name: 'SealCreate',
          component: () => import('@/views/seal/SealApplicationForm.vue'),
          meta: { title: '新建盖章申请', mode: 'applicant' },
        },
        {
          path: 'edit/:id',
          name: 'SealEdit',
          component: () => import('@/views/seal/SealApplicationForm.vue'),
          meta: { title: '编辑盖章申请', mode: 'applicant' },
        },
        {
          path: 'detail/:id',
          name: 'SealDetail',
          component: () => import('@/views/seal/SealApplicationDetail.vue'),
          meta: { title: '盖章申请详情' },
        },
      ],
    },
    {
      path: '/quotation',
      name: 'QuotationList',
      component: () => import('@/views/quotation/QuotationList.vue'),
      meta: { title: '报价单据' },
    },
    {
      path: '/settlement',
      name: 'SettlementList',
      component: () => import('@/views/settlement/SettlementList.vue'),
      meta: { title: '结算单据' },
    },
  ],
})

export default router
