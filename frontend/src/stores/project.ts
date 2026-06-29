import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Project } from '@/types'
import { mockProjects } from '@/mock/projects'

export const useProjectStore = defineStore('project', () => {
  const projects = ref<Project[]>([...mockProjects])

  function searchProjects(keyword: string): Project[] {
    if (!keyword?.trim()) return projects.value
    const kw = keyword.trim().toLowerCase()
    return projects.value.filter(
      (p) =>
        p.projectNo.toLowerCase().includes(kw) ||
        p.projectName.toLowerCase().includes(kw) ||
        p.customerName.toLowerCase().includes(kw)
    )
  }

  function getProjectByNo(projectNo: string): Project | undefined {
    return projects.value.find((p) => p.projectNo === projectNo)
  }

  return { projects, searchProjects, getProjectByNo }
})
