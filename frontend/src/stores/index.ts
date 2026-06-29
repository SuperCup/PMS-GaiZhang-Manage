import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  FinanceDocument,
  SealApplication,
  SealApplicationQuery,
  SealLinkedDocument,
  QuotationQuery,
  SettlementQuery,
} from '@/types'
import { mockQuotations, mockSettlements, mockSealApplications } from '@/mock/data'
import { generateApprovalNo, getAvailableAmount } from '@/utils/format'
import { generateAiApprovalSuggestion } from '@/utils/aiApproval'
import dayjs from 'dayjs'

export const useFinanceStore = defineStore('finance', () => {
  const quotations = ref<FinanceDocument[]>([...mockQuotations])
  const settlements = ref<FinanceDocument[]>([...mockSettlements])

  function getDocumentById(id: string): FinanceDocument | undefined {
    return (
      quotations.value.find((q) => q.id === id) ||
      settlements.value.find((s) => s.id === id)
    )
  }

  function getDocumentByNo(docNo: string): FinanceDocument | undefined {
    return (
      quotations.value.find((q) => q.docNo === docNo) ||
      settlements.value.find((s) => s.docNo === docNo)
    )
  }

  function getSelectableDocuments(projectNos?: string[]): FinanceDocument[] {
    const all = [...quotations.value, ...settlements.value]
    return all.filter((doc) => {
      if (doc.preliminaryReviewStatus !== '已初审') return false
      if (projectNos?.length && !projectNos.includes(doc.projectNo)) return false
      return getAvailableAmount(doc.totalAmount, doc.sealedAmount) > 0
    })
  }

  function filterQuotations(query: QuotationQuery): FinanceDocument[] {
    return quotations.value.filter((q) => {
      if (query.projectNo && !q.projectNo.includes(query.projectNo)) return false
      if (query.projectName && !q.projectName.includes(query.projectName)) return false
      if (query.creator && !q.creator.includes(query.creator)) return false
      if (query.docNo && !q.docNo.includes(query.docNo)) return false
      if (query.pd && !q.pd.includes(query.pd)) return false
      if (query.status && q.status !== query.status) return false
      if (query.currentApprover && q.currentApprover && !q.currentApprover.includes(query.currentApprover)) return false
      if (query.auditTimeFrom && q.auditTime && q.auditTime < query.auditTimeFrom) return false
      if (query.auditTimeTo && q.auditTime && q.auditTime > query.auditTimeTo) return false
      return true
    })
  }

  function filterSettlements(query: SettlementQuery): FinanceDocument[] {
    return settlements.value.filter((s) => {
      if (query.projectNo && !s.projectNo.includes(query.projectNo)) return false
      if (query.projectName && !s.projectName.includes(query.projectName)) return false
      if (query.creator && !s.creator.includes(query.creator)) return false
      if (query.docNo && !s.docNo.includes(query.docNo)) return false
      if (query.pd && !s.pd.includes(query.pd)) return false
      if (query.status && s.status !== query.status) return false
      if (query.currentHandler && s.currentHandler && !s.currentHandler.includes(query.currentHandler)) return false
      if (query.settlementType && s.settlementType !== query.settlementType) return false
      if (query.isSystemGenerated && String(s.isSystemGenerated) !== query.isSystemGenerated) return false
      if (query.requiresFinancialAudit && String(s.requiresFinancialAudit) !== query.requiresFinancialAudit) return false
      if (query.preliminaryReviewTimeFrom && s.preliminaryReviewTime && s.preliminaryReviewTime < query.preliminaryReviewTimeFrom) return false
      if (query.preliminaryReviewTimeTo && s.preliminaryReviewTime && s.preliminaryReviewTime > query.preliminaryReviewTimeTo) return false
      return true
    })
  }

  function addSealedAmount(docId: string, amount: number) {
    const q = quotations.value.find((d) => d.id === docId)
    if (q) {
      q.sealedAmount += amount
      return
    }
    const s = settlements.value.find((d) => d.id === docId)
    if (s) {
      s.sealedAmount += amount
    }
  }

  function releaseSealedAmount(docId: string, amount: number) {
    const q = quotations.value.find((d) => d.id === docId)
    if (q) {
      q.sealedAmount = Math.max(0, q.sealedAmount - amount)
      return
    }
    const s = settlements.value.find((d) => d.id === docId)
    if (s) {
      s.sealedAmount = Math.max(0, s.sealedAmount - amount)
    }
  }

  return {
    quotations,
    settlements,
    getDocumentById,
    getDocumentByNo,
    getSelectableDocuments,
    filterQuotations,
    filterSettlements,
    addSealedAmount,
    releaseSealedAmount,
  }
})

type ApplicationPayload = Omit<
  SealApplication,
  | 'id'
  | 'approvalNo'
  | 'submitTime'
  | 'status'
  | 'amountsLocked'
  | 'approvalRecords'
  | 'aiSuggestion'
  | 'projectNos'
> & { projectNos?: string[] }

export const useSealStore = defineStore('seal', () => {
  const applications = ref<SealApplication[]>(
    mockSealApplications.map((app) => {
      const normalized = {
        ...app,
        applicationType: app.applicationType || app.fileType!,
        projectNos: app.projectNos || [app.projectNo],
      }
      return {
        ...normalized,
        aiSuggestion: generateAiApprovalSuggestion(normalized),
      }
    })
  )

  function filterApplications(query: SealApplicationQuery): SealApplication[] {
    return applications.value.filter((app) => {
      if (query.approvalNo && !app.approvalNo.includes(query.approvalNo)) return false
      if (query.projectNo) {
        const nos = app.projectNos?.length ? app.projectNos : [app.projectNo]
        if (!nos.some((n) => n.includes(query.projectNo!))) return false
      }
      if (query.documentBackground && !app.documentBackground.includes(query.documentBackground)) return false
      if (query.applicant && !app.applicant.includes(query.applicant)) return false
      if (query.status && app.status !== query.status) return false
      const appType = app.applicationType || app.fileType
      if (query.applicationType && appType !== query.applicationType) return false
      if (query.submitTimeFrom && app.submitTime < query.submitTimeFrom) return false
      if (query.submitTimeTo && app.submitTime > query.submitTimeTo + ' 23:59') return false
      return true
    })
  }

  function getApplicationById(id: string): SealApplication | undefined {
    return applications.value.find((a) => a.id === id)
  }

  function lockAmounts(linkedDocuments: SealLinkedDocument[]) {
    const financeStore = useFinanceStore()
    for (const doc of linkedDocuments) {
      financeStore.addSealedAmount(doc.docId, doc.sealAmount)
    }
  }

  function releaseAmounts(linkedDocuments: SealLinkedDocument[]) {
    const financeStore = useFinanceStore()
    for (const doc of linkedDocuments) {
      financeStore.releaseSealedAmount(doc.docId, doc.sealAmount)
    }
  }

  function refreshAiSuggestion(app: SealApplication) {
    app.aiSuggestion = generateAiApprovalSuggestion(app)
  }

  function collectProjectNos(projectNo: string, linkedDocuments: SealLinkedDocument[]): string[] {
    return [...new Set([projectNo, ...linkedDocuments.map((d) => d.projectNo)].filter(Boolean))]
  }

  function normalizeApplicationPayload(
    data: ApplicationPayload
  ): ApplicationPayload & { projectNos: string[]; applicationType: SealApplication['applicationType'] } {
    const projectNos = collectProjectNos(data.projectNo, data.linkedDocuments)
    const applicationType = data.applicationType || data.fileType!
    return {
      ...data,
      applicationType,
      fileType: applicationType,
      projectNos,
      projectNo: projectNos[0] || data.projectNo,
    }
  }

  function createApplication(data: ApplicationPayload, operator: string): SealApplication {
    const normalized = normalizeApplicationPayload(data)
    const app: SealApplication = {
      ...normalized,
      id: `sa_${Date.now()}`,
      approvalNo: generateApprovalNo(),
      submitTime: dayjs().format('YYYY-MM-DD HH:mm'),
      status: '审批中',
      currentHandler: '财务复核',
      reviewer: '王芳',
      sealer: '张盖章',
      feedback: '',
      amountsLocked: true,
      approvalRecords: [
        {
          id: `rec_${Date.now()}`,
          operator,
          role: 'applicant',
          action: '提交',
          time: dayjs().format('YYYY-MM-DD HH:mm'),
        },
      ],
    }
    lockAmounts(app.linkedDocuments)
    refreshAiSuggestion(app)
    applications.value.unshift(app)
    return app
  }

  function updateAndResubmit(
    id: string,
    data: ApplicationPayload,
    operator: string
  ): SealApplication | undefined {
    const app = getApplicationById(id)
    if (!app || app.status !== '草稿') return undefined

    Object.assign(app, normalizeApplicationPayload(data), {
      submitTime: dayjs().format('YYYY-MM-DD HH:mm'),
      status: '审批中',
      currentHandler: '财务复核',
      reviewer: '王芳',
      feedback: '',
      amountsLocked: true,
    })
    lockAmounts(app.linkedDocuments)
    app.approvalRecords.push({
      id: `rec_${Date.now()}`,
      operator,
      role: 'applicant',
      action: '重新提交',
      time: dayjs().format('YYYY-MM-DD HH:mm'),
    })
    refreshAiSuggestion(app)
    return app
  }

  function withdrawApplication(id: string, operator: string): boolean {
    const app = getApplicationById(id)
    if (!app || app.status !== '审批中') return false
    if (app.amountsLocked) {
      releaseAmounts(app.linkedDocuments)
      app.amountsLocked = false
    }
    app.status = '草稿'
    app.currentHandler = undefined
    app.approvalRecords.push({
      id: `rec_${Date.now()}`,
      operator,
      role: 'applicant',
      action: '撤回',
      time: dayjs().format('YYYY-MM-DD HH:mm'),
    })
    return true
  }

  function approveApplication(id: string, operator: string, remark?: string): boolean {
    const app = getApplicationById(id)
    if (!app || app.status !== '审批中') return false
    app.status = '已通过'
    app.currentHandler = '财务盖章'
    app.feedback = ''
    app.approvalRecords.push({
      id: `rec_${Date.now()}`,
      operator,
      role: 'finance',
      action: '通过',
      remark,
      time: dayjs().format('YYYY-MM-DD HH:mm'),
    })
    return true
  }

  function rejectApplication(id: string, operator: string, remark?: string): boolean {
    const app = getApplicationById(id)
    if (!app || app.status !== '审批中') return false
    if (app.amountsLocked) {
      releaseAmounts(app.linkedDocuments)
      app.amountsLocked = false
    }
    app.status = '已驳回'
    app.currentHandler = undefined
    app.feedback = remark?.trim() || '请撤回申请并补全资料后重新提交。'
    app.approvalRecords.push({
      id: `rec_${Date.now()}`,
      operator,
      role: 'finance',
      action: '驳回',
      remark,
      time: dayjs().format('YYYY-MM-DD HH:mm'),
    })
    return true
  }

  function buildLinkedDocument(doc: FinanceDocument): SealLinkedDocument {
    const available = getAvailableAmount(doc.totalAmount, doc.sealedAmount)
    return {
      docId: doc.id,
      docNo: doc.docNo,
      docType: doc.docType,
      projectNo: doc.projectNo,
      title: doc.title,
      totalAmount: doc.totalAmount,
      sealedAmount: doc.sealedAmount,
      availableAmount: available,
      sealAmount: available,
      preliminaryReviewStatus: doc.preliminaryReviewStatus,
    }
  }

  function rebuildLinkedDocumentsForEdit(
    linkedDocuments: SealLinkedDocument[]
  ): SealLinkedDocument[] {
    const financeStore = useFinanceStore()
    return linkedDocuments.map((ld) => {
      const doc = financeStore.getDocumentById(ld.docId)
      if (!doc) return ld
      const available = getAvailableAmount(doc.totalAmount, doc.sealedAmount) + ld.sealAmount
      return {
        ...ld,
        sealedAmount: doc.sealedAmount,
        availableAmount: available,
        sealAmount: Math.min(ld.sealAmount, available),
        preliminaryReviewStatus: doc.preliminaryReviewStatus,
      }
    })
  }

  return {
    applications,
    filterApplications,
    getApplicationById,
    createApplication,
    updateAndResubmit,
    withdrawApplication,
    approveApplication,
    rejectApplication,
    buildLinkedDocument,
    rebuildLinkedDocumentsForEdit,
    refreshAiSuggestion,
  }
})
