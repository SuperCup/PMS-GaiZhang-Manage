import type { SealApplication, AiApprovalSuggestion, AiSuggestionItem } from '@/types'
import { hasAmountMismatch } from '@/utils/format'
import dayjs from 'dayjs'

/** 基于规则生成 AI 审批建议（演示用，后续可对接大模型） */
export function generateAiApprovalSuggestion(app: SealApplication): AiApprovalSuggestion {
  const items: AiSuggestionItem[] = []

  if (!app.attachments || app.attachments.length === 0) {
    items.push({
      level: 'block',
      title: '缺少盖章附件',
      detail: '未上传待盖章文件附件，建议申请人补充资料后重新提交。',
    })
  }

  if (hasAmountMismatch(app.linkedDocuments)) {
    if (!app.amountMismatchReason?.trim()) {
      items.push({
        level: 'block',
        title: '金额不一致且未说明原因',
        detail: `本次盖章金额与系统单据总额不一致，但未填写原因说明。`,
      })
    } else {
      items.push({
        level: 'warning',
        title: '存在部分盖章',
        detail: `申请人已说明原因：「${app.amountMismatchReason}」。请核实是否为合理部分结算。`,
      })
    }
  }

  const unreviewed = app.linkedDocuments.filter((d) => d.preliminaryReviewStatus !== '已初审')
  if (unreviewed.length > 0) {
    items.push({
      level: 'block',
      title: '关联单据未初审',
      detail: `单据 ${unreviewed.map((d) => d.docNo).join('、')} 尚未完成初审，不符合盖章条件。`,
    })
  }

  if (!app.documentBackground?.trim() || app.documentBackground.length < 10) {
    items.push({
      level: 'warning',
      title: '文件背景描述不充分',
      detail: '文件背景说明过于简短，建议确认盖章用途是否清晰。',
    })
  }

  const appType = app.applicationType || app.fileType
  if (appType === '结算' && app.linkedDocuments.some((d) => d.docType === 'quotation')) {
    items.push({
      level: 'warning',
      title: '申请类型与关联单据不匹配',
      detail: '申请类型为「结算」，但关联了报价单，请确认是否正确。',
    })
  }

  if (appType === '报价' && app.linkedDocuments.every((d) => d.docType === 'settlement')) {
    items.push({
      level: 'warning',
      title: '申请类型与关联单据不匹配',
      detail: '申请类型为「报价」，但仅关联了结算单，请确认是否正确。',
    })
  }

  const hasBlock = items.some((i) => i.level === 'block')
  const hasWarning = items.some((i) => i.level === 'warning')

  let recommendation: AiApprovalSuggestion['recommendation']
  let riskLevel: AiApprovalSuggestion['riskLevel']
  let summary: string

  if (hasBlock) {
    recommendation = '建议驳回'
    riskLevel = 'block'
    summary = '检测到阻断项，建议驳回或等待申请人补充资料后重新提交。'
  } else if (hasWarning) {
    recommendation = '建议补充后通过'
    riskLevel = 'warning'
    summary = '存在需关注事项，建议财务人工复核后酌情通过。'
  } else {
    recommendation = '建议通过'
    riskLevel = 'pass'
    summary = '各项校验通过，金额与单据匹配，建议快速通过。'
  }

  if (items.length === 0) {
    items.push({
      level: 'pass',
      title: '校验通过',
      detail: '附件齐全、单据已初审、金额逻辑一致。',
    })
  }

  return {
    summary,
    recommendation,
    riskLevel,
    items,
    generatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  }
}
