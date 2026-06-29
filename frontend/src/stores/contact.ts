import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Contact } from '@/types'
import { mockContacts } from '@/mock/projects'

export const useContactStore = defineStore('contact', () => {
  const contacts = ref<Contact[]>([...mockContacts])

  function searchContacts(keyword: string): Contact[] {
    if (!keyword?.trim()) return contacts.value
    const kw = keyword.trim().toLowerCase()
    return contacts.value.filter(
      (c) =>
        c.name.toLowerCase().includes(kw) ||
        c.department.toLowerCase().includes(kw) ||
        c.title.toLowerCase().includes(kw)
    )
  }

  function getContactById(id: string): Contact | undefined {
    return contacts.value.find((c) => c.id === id)
  }

  return { contacts, searchContacts, getContactById }
})
