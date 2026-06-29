/** 截断文本，超出部分用省略号 */
export function truncateText(text: string, maxLen = 20): string {
  if (!text) return ''
  if (text.length <= maxLen) return text
  return text.slice(0, maxLen) + '…'
}

/** 是否被截断 */
export function isTruncated(text: string, maxLen = 20): boolean {
  return !!text && text.length > maxLen
}

/** 去重后用顿号连接 */
export function joinWithPause(items: string[]): string {
  return [...new Set(items.filter(Boolean))].join('、')
}

/** 从盖章申请提取项目编号列表 */
export function getApplicationProjectNos(
  projectNo: string,
  projectNos: string[] | undefined,
  linkedProjectNos: string[]
): string[] {
  const all = [...(projectNos || []), projectNo, ...linkedProjectNos]
  return [...new Set(all.filter(Boolean))]
}

/** 从关联单据提取报价/结算单编号 */
export function getApplicationDocNos(
  linkedDocuments: { docNo: string }[]
): string[] {
  return linkedDocuments.map((d) => d.docNo)
}
