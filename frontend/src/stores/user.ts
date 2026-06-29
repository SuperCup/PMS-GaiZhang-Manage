import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { UserRole } from '@/types'

export const useUserStore = defineStore('user', () => {
  const role = ref<UserRole>('applicant')
  const userName = ref('赵露明')
  const department = ref('一组')

  const financeUserName = ref('王芳')

  function setRole(r: UserRole) {
    role.value = r
  }

  const isFinance = () => role.value === 'finance'
  const isApplicant = () => role.value === 'applicant'
  const currentDisplayName = () =>
    role.value === 'finance' ? financeUserName.value : userName.value

  return {
    role,
    userName,
    department,
    financeUserName,
    setRole,
    isFinance,
    isApplicant,
    currentDisplayName,
  }
})
