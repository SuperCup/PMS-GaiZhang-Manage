import type { Contact, Project } from '@/types'

/** 项目 mock 数据 */
export const mockProjects: Project[] = [
  {
    id: 'p1',
    projectNo: 'SG-240274',
    projectName: 'Friso Q2 4-6月报价盖章申请',
    customerName: 'Friso（美素佳儿）',
    contractEntity: '上海智识网络科技有限公司',
    availableEntities: [
      '上海智识网络科技有限公司',
      '广州精明购信息科技有限公司',
    ],
  },
  {
    id: 'p2',
    projectNo: 'SG-211645',
    projectName: '测试项目',
    customerName: '测试客户A',
    contractEntity: '广州精明购信息科技有限公司',
    availableEntities: [
      '广州精明购信息科技有限公司',
      '上海智识网络科技有限公司',
    ],
  },
  {
    id: 'p3',
    projectNo: 'test7',
    projectName: '测试项目7',
    customerName: '测试客户B',
    contractEntity: '上海智识网络科技有限公司',
    availableEntities: ['上海智识网络科技有限公司'],
  },
  {
    id: 'p4',
    projectNo: 'SG-212632',
    projectName: '微信支付电子券推广项目',
    customerName: '某快消品牌',
    contractEntity: '广州精明购信息科技有限公司',
    availableEntities: [
      '广州精明购信息科技有限公司',
      '上海智识网络科技有限公司',
    ],
  },
]

/** 企业通讯录 */
export const mockContacts: Contact[] = [
  { id: 'c1', name: '王芳', department: '财务部', title: '财务经理', phone: '138****1001' },
  { id: 'c2', name: '李明', department: '财务部', title: '财务专员', phone: '138****1002' },
  { id: 'c3', name: '张盖章', department: '行政部', title: '印章管理员', phone: '138****1003' },
  { id: 'c4', name: '陈思', department: '一组', title: '商务经理', phone: '138****2001' },
  { id: 'c5', name: '刘洋', department: '二组', title: '项目经理', phone: '138****2002' },
  { id: 'c6', name: '周婷', department: '一组', title: '商务助理', phone: '138****2003' },
  { id: 'c7', name: '黄伟', department: '项目管理部', title: 'PD', phone: '138****3001' },
]
