/** 单据类型 */
export type DocumentType = 'quotation' | 'settlement'

/** 初审状态 */
export type PreliminaryReviewStatus = '未初审' | '已初审'

/** 用户角色 */
export type UserRole = 'applicant' | 'finance'

/** 企业通讯录联系人 */
export interface Contact {
  id: string
  name: string
  department: string
  title: string
  phone?: string
}

/** 项目信息 */
export interface Project {
  id: string
  projectNo: string
  projectName: string
  customerName: string
  /** 客户签署合同对应的我司主体（默认带出） */
  contractEntity: string
  /** 该项目可选的我司主体列表 */
  availableEntities: string[]
}

/** 报价/结算单据 */
export interface FinanceDocument {
  id: string
  docNo: string
  title: string
  docDate: string
  status: string
  creator: string
  projectNo: string
  projectName: string
  product?: string
  pd: string
  currentHandler?: string
  currentApprover?: string
  auditTime?: string
  preliminaryReviewTime?: string
  preliminaryReviewStatus: PreliminaryReviewStatus
  totalAmount: number
  sealedAmount: number
  docType: DocumentType
  settlementType?: string
  isSystemGenerated?: boolean
  requiresFinancialAudit?: boolean
  projectStatus?: string
}

/** 盖章申请关联的单据行 */
export interface SealLinkedDocument {
  docId: string
  docNo: string
  docType: DocumentType
  projectNo: string
  title: string
  totalAmount: number
  sealedAmount: number
  availableAmount: number
  sealAmount: number
  preliminaryReviewStatus: PreliminaryReviewStatus
  amountMismatchReason?: string
}

/** 盖章申请状态 */
export type SealApplicationStatus =
  | '草稿'
  | '审批中'
  | '已驳回'
  | '已通过'
  | '已盖章'

/** 申请类型（报价/结算） */
export type SealApplicationType = '报价' | '结算'

/** @deprecated 使用 SealApplicationType */
export type SealFileType = SealApplicationType

/** 印章类型 */
export type SealType = '公章' | '合同章' | '财务章'

/** AI 审批建议风险等级 */
export type AiRiskLevel = 'pass' | 'warning' | 'block'

/** AI 审批建议项 */
export interface AiSuggestionItem {
  level: AiRiskLevel
  title: string
  detail: string
}

/** AI 审批建议 */
export interface AiApprovalSuggestion {
  summary: string
  recommendation: '建议通过' | '建议补充后通过' | '建议驳回'
  riskLevel: AiRiskLevel
  items: AiSuggestionItem[]
  generatedAt: string
}

/** 审批操作记录 */
export interface ApprovalRecord {
  id: string
  operator: string
  role: UserRole
  action: '提交' | '撤回' | '重新提交' | '通过' | '驳回'
  remark?: string
  time: string
}

/** 盖章申请 */
export interface SealApplication {
  id: string
  approvalNo: string
  submitTime: string
  department: string
  applicant: string
  documentBackground: string
  documentName: string
  applicationType: SealApplicationType
  /** @deprecated 使用 applicationType */
  fileType?: SealApplicationType
  projectNo: string
  /** 关联的项目编号（支持多个） */
  projectNos: string[]
  projectName: string
  linkedDocuments: SealLinkedDocument[]
  ourEntityName: string
  amount: number
  sealType: SealType
  sealRequirement: string
  specialSealRequirement: string
  copies: number
  attachments: string[]
  delegatedTasks: string
  /** 代办人 */
  agent?: Contact
  /** 财务给申请人的反馈提醒 */
  feedback?: string
  status: SealApplicationStatus
  amountMismatchReason?: string
  currentHandler?: string
  reviewer?: string
  sealer?: string
  aiSuggestion?: AiApprovalSuggestion
  approvalRecords: ApprovalRecord[]
  /** 是否已锁定盖章金额 */
  amountsLocked: boolean
}

/** 列表筛选参数 */
export interface SealApplicationQuery {
  approvalNo?: string
  projectNo?: string
  documentBackground?: string
  applicant?: string
  status?: SealApplicationStatus | ''
  applicationType?: SealApplicationType | ''
  submitTimeFrom?: string
  submitTimeTo?: string
}

export interface QuotationQuery {
  projectNo?: string
  projectName?: string
  creator?: string
  docNo?: string
  pd?: string
  status?: string
  currentApprover?: string
  auditTimeFrom?: string
  auditTimeTo?: string
}

export interface SettlementQuery {
  projectNo?: string
  projectName?: string
  creator?: string
  docNo?: string
  pd?: string
  status?: string
  currentHandler?: string
  preliminaryReviewTimeFrom?: string
  preliminaryReviewTimeTo?: string
  settlementType?: string
  isSystemGenerated?: string
  requiresFinancialAudit?: string
}
