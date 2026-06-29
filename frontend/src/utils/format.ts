/** 数字金额转中文大写 */
export function amountToChinese(amount: number): string {
  if (isNaN(amount) || amount === 0) return '零元整'

  const digits = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
  const units = ['', '拾', '佰', '仟']
  const bigUnits = ['', '万', '亿']

  const isNegative = amount < 0
  let num = Math.abs(amount)
  const intPart = Math.floor(num)
  const decPart = Math.round((num - intPart) * 100)

  function convertInteger(n: number): string {
    if (n === 0) return ''
    let result = ''
    const str = n.toString()
    const len = str.length
    let zeroFlag = false

    for (let i = 0; i < len; i++) {
      const digit = parseInt(str[i])
      const pos = len - i - 1
      const unitIndex = pos % 4
      const bigUnitIndex = Math.floor(pos / 4)

      if (digit === 0) {
        zeroFlag = true
        if (unitIndex === 0 && bigUnitIndex > 0) {
          result += bigUnits[bigUnitIndex]
        }
      } else {
        if (zeroFlag) {
          result += '零'
          zeroFlag = false
        }
        result += digits[digit] + units[unitIndex]
        if (unitIndex === 0 && bigUnitIndex > 0) {
          result += bigUnits[bigUnitIndex]
        }
      }
    }
    return result
  }

  let result = ''
  if (isNegative) result += '负'
  result += convertInteger(intPart) + '元'

  if (decPart === 0) {
    result += '整'
  } else {
    const jiao = Math.floor(decPart / 10)
    const fen = decPart % 10
    if (jiao > 0) result += digits[jiao] + '角'
    if (fen > 0) result += digits[fen] + '分'
  }

  return result
}

/** 格式化金额 */
export function formatAmount(amount: number): string {
  return amount.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/** 生成审批编号 */
export function generateApprovalNo(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  const seq = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `${y}${m}${d}${seq}`
}

/** 计算可盖章金额 */
export function getAvailableAmount(totalAmount: number, sealedAmount: number): number {
  return Math.max(0, totalAmount - sealedAmount)
}

/** 判断金额是否不一致（本次盖章金额之和 vs 单据系统金额之和） */
export function hasAmountMismatch(
  linkedDocs: { totalAmount: number; sealAmount: number }[]
): boolean {
  const systemTotal = linkedDocs.reduce((sum, d) => sum + d.totalAmount, 0)
  const sealTotal = linkedDocs.reduce((sum, d) => sum + d.sealAmount, 0)
  return Math.abs(systemTotal - sealTotal) > 0.01
}
