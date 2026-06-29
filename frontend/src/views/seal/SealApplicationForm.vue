<template>
  <MainLayout>
    <div class="page-container">
      <div class="page-header">
        <h2 class="page-title">{{ isEdit ? '编辑盖章申请' : '新建盖章申请' }}</h2>
        <el-button @click="$router.back()">返回</el-button>
      </div>

      <div class="form-card">
        <el-form
          class="single-column-form"
          ref="formRef"
          :model="form"
          :rules="rules"
          label-width="140px"
          label-position="left"
        >
          <el-form-item label="所在部门">
            <el-input v-model="form.department" disabled />
          </el-form-item>

          <el-form-item label="申请人">
            <el-input v-model="form.applicant" disabled />
          </el-form-item>

          <el-form-item label="文件背景" prop="documentBackground">
            <el-input
              v-model="form.documentBackground"
              type="textarea"
              :rows="3"
              placeholder="请描述文件背景及盖章原因"
            />
          </el-form-item>

          <el-form-item label="文件名称" prop="documentName">
            <el-input v-model="form.documentName" placeholder="请输入文件名称" />
          </el-form-item>

          <el-form-item label="申请类型" prop="applicationType">
            <el-select v-model="form.applicationType" placeholder="请选择" style="width: 100%">
              <el-option label="报价" value="报价" />
              <el-option label="结算" value="结算" />
            </el-select>
          </el-form-item>

          <el-form-item label="项目" prop="projectNos">
            <el-select
              v-model="form.projectNos"
              multiple
              collapse-tags
              collapse-tags-tooltip
              filterable
              remote
              reserve-keyword
              placeholder="输入项目编号或名称搜索"
              :remote-method="searchProjects"
              :loading="projectLoading"
              style="width: 100%"
              @change="onProjectChange"
            >
              <el-option
                v-for="p in projectOptions"
                :key="p.id"
                :label="`${p.projectNo} - ${p.projectName}`"
                :value="p.projectNo"
              />
            </el-select>
          </el-form-item>

          <el-form-item label="我方单位名称" prop="ourEntityName">
            <el-select
              v-model="form.ourEntityName"
              placeholder="根据项目自动带出，可重选"
              style="width: 100%"
            >
              <el-option
                v-for="entity in entityOptions"
                :key="entity"
                :label="entity"
                :value="entity"
              />
            </el-select>
            <div v-if="selectedProjects.length" class="field-tip">
              默认主体：{{ defaultContractEntity }}；
              已选项目：{{ selectedProjects.map((p) => p.projectName).join('、') }}
            </div>
          </el-form-item>

          <el-form-item label="代办人">
            <div class="agent-field">
              <el-input
                :model-value="form.agent?.name || ''"
                placeholder="从企业通讯录选择"
                readonly
              />
              <el-button @click="showContactSelector = true">选择</el-button>
              <el-button v-if="form.agent" link type="danger" @click="form.agent = undefined">
                清除
              </el-button>
            </div>
            <div v-if="form.agent" class="field-tip">
              {{ form.agent.department }} · {{ form.agent.title }}
            </div>
          </el-form-item>

          <el-form-item label="对应报价/结算单" prop="linkedDocuments" required>
            <div class="linked-docs-section">
              <el-button
                type="primary"
                plain
                :icon="Plus"
                :disabled="!form.projectNos.length"
                @click="showSelector = true"
              >
                从系统选择单据
              </el-button>
              <span v-if="!form.projectNos.length" class="warning-text">请先选择项目</span>
              <span v-else-if="form.linkedDocuments.length" class="doc-count">
                已选 {{ form.linkedDocuments.length }} 条
              </span>
            </div>

            <el-table
              v-if="form.linkedDocuments.length"
              :data="form.linkedDocuments"
              border
              size="small"
              style="margin-top: 12px"
            >
              <el-table-column prop="docNo" label="单据编号" width="130" />
              <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
              <el-table-column label="类型" width="70">
                <template #default="{ row }">
                  {{ row.docType === 'quotation' ? '报价' : '结算' }}
                </template>
              </el-table-column>
              <el-table-column label="初审" width="80">
                <template #default="{ row }">
                  <el-tag
                    :type="row.preliminaryReviewStatus === '已初审' ? 'success' : 'warning'"
                    size="small"
                  >
                    {{ row.preliminaryReviewStatus }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column label="系统金额" width="110" align="right">
                <template #default="{ row }">{{ formatAmount(row.totalAmount) }}</template>
              </el-table-column>
              <el-table-column label="已盖章" width="100" align="right">
                <template #default="{ row }">{{ formatAmount(row.sealedAmount) }}</template>
              </el-table-column>
              <el-table-column label="可盖章" width="100" align="right">
                <template #default="{ row }">{{ formatAmount(row.availableAmount) }}</template>
              </el-table-column>
              <el-table-column label="本次盖章金额" width="150">
                <template #default="{ row, $index }">
                  <el-input-number
                    v-model="row.sealAmount"
                    :min="0.01"
                    :max="row.availableAmount"
                    :precision="2"
                    :step="1000"
                    size="small"
                    controls-position="right"
                    style="width: 130px"
                    @change="onSealAmountChange($index)"
                  />
                </template>
              </el-table-column>
              <el-table-column label="操作" width="70" fixed="right">
                <template #default="{ $index }">
                  <el-button type="danger" link size="small" @click="removeDoc($index)">移除</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>

          <el-form-item label="金额">
            <div>
              <span class="amount-value">{{ formatAmount(totalSealAmount) }} 元</span>
              <div class="amount-chinese">{{ amountToChinese(totalSealAmount) }}</div>
            </div>
          </el-form-item>

          <el-form-item
            v-if="showMismatchReason"
            label="金额不一致原因"
            prop="amountMismatchReason"
          >
            <el-alert type="warning" :closable="false" show-icon style="margin-bottom: 8px">
              本次盖章金额（{{ formatAmount(totalSealAmount) }}）与系统单据总金额（{{ formatAmount(systemTotalAmount) }}）不一致，请说明原因。
            </el-alert>
            <el-input
              v-model="form.amountMismatchReason"
              type="textarea"
              :rows="2"
              placeholder="如：部分结算，客户本次仅结算80万"
            />
          </el-form-item>

          <el-form-item label="印章类型" prop="sealType">
            <el-select v-model="form.sealType" style="width: 100%">
              <el-option label="公章" value="公章" />
              <el-option label="合同章" value="合同章" />
              <el-option label="财务章" value="财务章" />
            </el-select>
          </el-form-item>

          <el-form-item label="文件份数" prop="copies">
            <el-input-number v-model="form.copies" :min="1" :max="99" />
          </el-form-item>

          <el-form-item label="用章需求" prop="sealRequirement">
            <el-input v-model="form.sealRequirement" placeholder="如：签字页盖章及骑缝章" />
          </el-form-item>

          <el-form-item label="用章特殊要求">
            <el-input v-model="form.specialSealRequirement" placeholder='无特殊要求可填"无"' />
          </el-form-item>

          <el-form-item label="附件">
            <el-upload
              action="#"
              :auto-upload="false"
              :on-change="handleFileChange"
              :file-list="fileList"
            >
              <el-button :icon="Upload">上传附件</el-button>
            </el-upload>
            <div v-if="form.attachments.length" class="attachment-list">
              <el-tag
                v-for="(file, i) in form.attachments"
                :key="i"
                closable
                style="margin-right: 8px; margin-top: 4px"
                @close="form.attachments.splice(i, 1)"
              >
                {{ file }}
              </el-tag>
            </div>
          </el-form-item>

          <el-form-item label="代办事宜">
            <el-input v-model="form.delegatedTasks" placeholder="无" />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" :loading="submitting" @click="handleSubmit">
              {{ isEdit ? '重新提交' : '提交申请' }}
            </el-button>
            <el-button @click="$router.back()">取消</el-button>
          </el-form-item>
        </el-form>
      </div>

      <DocumentSelector
        v-model="showSelector"
        :project-nos="form.projectNos"
        :exclude-ids="form.linkedDocuments.map((d) => d.docId)"
        @confirm="onDocsSelected"
      />
      <ContactSelector v-model="showContactSelector" @confirm="onAgentSelected" />
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules, type UploadFile } from 'element-plus'
import { Plus, Upload } from '@element-plus/icons-vue'
import MainLayout from '@/components/layout/MainLayout.vue'
import DocumentSelector from '@/components/seal/DocumentSelector.vue'
import ContactSelector from '@/components/seal/ContactSelector.vue'
import { useSealStore } from '@/stores'
import { useProjectStore } from '@/stores/project'
import { useUserStore } from '@/stores/user'
import type {
  Contact,
  FinanceDocument,
  Project,
  SealApplicationType,
  SealLinkedDocument,
  SealType,
} from '@/types'
import { amountToChinese, formatAmount, hasAmountMismatch } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const sealStore = useSealStore()
const projectStore = useProjectStore()
const userStore = useUserStore()

watchEffect(() => {
  userStore.setRole('applicant')
})

const editId = computed(() => route.params.id as string | undefined)
const isEdit = computed(() => !!editId.value && route.name === 'SealEdit')

const formRef = ref<FormInstance>()
const submitting = ref(false)
const showSelector = ref(false)
const showContactSelector = ref(false)
const fileList = ref<UploadFile[]>([])
const projectLoading = ref(false)
const projectOptions = ref<Project[]>([])
const entityOptions = ref<string[]>([])

const form = ref({
  department: userStore.department,
  applicant: userStore.userName,
  documentBackground: '',
  documentName: '',
  applicationType: '报价' as SealApplicationType,
  projectNos: [] as string[],
  projectName: '',
  linkedDocuments: [] as SealLinkedDocument[],
  ourEntityName: '',
  sealType: '公章' as SealType,
  sealRequirement: '签字页盖章及骑缝章',
  specialSealRequirement: '无',
  copies: 1,
  attachments: [] as string[],
  delegatedTasks: '无',
  amountMismatchReason: '',
  agent: undefined as Contact | undefined,
})

const selectedProjects = computed(() =>
  form.value.projectNos
    .map((projectNo) => projectStore.getProjectByNo(projectNo))
    .filter((project): project is Project => Boolean(project))
)

const defaultContractEntity = computed(() => selectedProjects.value[0]?.contractEntity || '')

const totalSealAmount = computed(() =>
  form.value.linkedDocuments.reduce((sum, d) => sum + (d.sealAmount || 0), 0)
)

const systemTotalAmount = computed(() =>
  form.value.linkedDocuments.reduce((sum, d) => sum + d.totalAmount, 0)
)

const showMismatchReason = computed(() => hasAmountMismatch(form.value.linkedDocuments))

const rules = computed<FormRules>(() => ({
  documentBackground: [{ required: true, message: '请填写文件背景', trigger: 'blur' }],
  documentName: [{ required: true, message: '请填写文件名称', trigger: 'blur' }],
  applicationType: [{ required: true, message: '请选择申请类型', trigger: 'change' }],
  projectNos: [
    {
      validator: (_rule, value: string[], callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少选择一个项目'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
  ourEntityName: [{ required: true, message: '请选择我方单位', trigger: 'change' }],
  linkedDocuments: [
    {
      validator: (_rule, value, callback) => {
        if (!value || value.length === 0) {
          callback(new Error('请至少选择一条报价/结算单'))
        } else if (value.some((d: SealLinkedDocument) => d.preliminaryReviewStatus !== '已初审')) {
          callback(new Error('存在未初审的单据，不可提交'))
        } else {
          callback()
        }
      },
      trigger: 'change',
    },
  ],
  sealType: [{ required: true, message: '请选择印章类型', trigger: 'change' }],
  sealRequirement: [{ required: true, message: '请填写用章需求', trigger: 'blur' }],
  amountMismatchReason: showMismatchReason.value
    ? [{ required: true, message: '盖章金额与系统金额不一致，请说明原因', trigger: 'blur' }]
    : [],
}))

watch(showMismatchReason, () => formRef.value?.clearValidate('amountMismatchReason'))

onMounted(() => {
  projectOptions.value = projectStore.projects
  if (isEdit.value && editId.value) {
    loadForEdit(editId.value)
  }
})

function loadForEdit(id: string) {
  const app = sealStore.getApplicationById(id)
  if (!app || app.status !== '草稿') {
    ElMessage.error('该申请不可编辑')
    router.replace('/seal/list')
    return
  }
  form.value = {
    department: app.department,
    applicant: app.applicant,
    documentBackground: app.documentBackground,
    documentName: app.documentName,
    applicationType: app.applicationType || app.fileType!,
    projectNos: app.projectNos?.length ? [...app.projectNos] : [app.projectNo],
    projectName: app.projectName,
    linkedDocuments: sealStore.rebuildLinkedDocumentsForEdit([...app.linkedDocuments]),
    ourEntityName: app.ourEntityName,
    sealType: app.sealType,
    sealRequirement: app.sealRequirement,
    specialSealRequirement: app.specialSealRequirement,
    copies: app.copies,
    attachments: [...app.attachments],
    delegatedTasks: app.delegatedTasks,
    amountMismatchReason: app.amountMismatchReason || '',
    agent: app.agent,
  }
  for (const projectNo of form.value.projectNos) {
    const project = projectStore.getProjectByNo(projectNo)
    if (project && !projectOptions.value.find((p) => p.projectNo === project.projectNo)) {
      projectOptions.value.unshift(project)
    }
  }
  updateProjectDerivedFields(false)
}

function searchProjects(keyword: string) {
  projectLoading.value = true
  setTimeout(() => {
    projectOptions.value = projectStore.searchProjects(keyword)
    projectLoading.value = false
  }, 200)
}

function updateProjectDerivedFields(resetDocuments = true) {
  const projects = selectedProjects.value
  form.value.projectName = projects.map((p) => p.projectName).join('、')

  const entitySet = new Set<string>()
  for (const project of projects) {
    project.availableEntities.forEach((entity) => entitySet.add(entity))
  }
  entityOptions.value = [...entitySet]

  if (projects.length > 0) {
    const preferred = projects[0].contractEntity
    if (!form.value.ourEntityName || !entityOptions.value.includes(form.value.ourEntityName)) {
      form.value.ourEntityName = preferred
    }
  } else {
    form.value.ourEntityName = ''
    entityOptions.value = []
  }

  if (resetDocuments) {
    form.value.linkedDocuments = form.value.linkedDocuments.filter((doc) =>
      form.value.projectNos.includes(doc.projectNo)
    )
  }
}

function onProjectChange() {
  updateProjectDerivedFields(true)
}

function onAgentSelected(contact: Contact) {
  form.value.agent = contact
}

function onDocsSelected(docs: FinanceDocument[]) {
  for (const doc of docs) {
    if (form.value.linkedDocuments.some((d) => d.docId === doc.id)) continue
    form.value.linkedDocuments.push(sealStore.buildLinkedDocument(doc))
  }
}

function removeDoc(index: number) {
  form.value.linkedDocuments.splice(index, 1)
}

function onSealAmountChange(index: number) {
  const doc = form.value.linkedDocuments[index]
  if (doc.sealAmount > doc.availableAmount) {
    doc.sealAmount = doc.availableAmount
    ElMessage.warning(`本次盖章金额不可超过可盖章金额 ${formatAmount(doc.availableAmount)}`)
  }
}

function handleFileChange(file: UploadFile) {
  if (file.name && !form.value.attachments.includes(file.name)) {
    form.value.attachments.push(file.name)
  }
}

function buildPayload() {
  return {
    department: form.value.department,
    applicant: form.value.applicant,
    documentBackground: form.value.documentBackground,
    documentName: form.value.documentName,
    applicationType: form.value.applicationType,
    fileType: form.value.applicationType,
    projectNo: form.value.projectNos[0] || '',
    projectNos: [...form.value.projectNos],
    projectName: form.value.projectName,
    linkedDocuments: [...form.value.linkedDocuments],
    ourEntityName: form.value.ourEntityName,
    amount: totalSealAmount.value,
    sealType: form.value.sealType,
    sealRequirement: form.value.sealRequirement,
    specialSealRequirement: form.value.specialSealRequirement,
    copies: form.value.copies,
    attachments: form.value.attachments,
    delegatedTasks: form.value.delegatedTasks,
    agent: form.value.agent,
    amountMismatchReason: showMismatchReason.value ? form.value.amountMismatchReason : undefined,
    reviewer: '王芳',
    sealer: '张盖章',
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  for (const doc of form.value.linkedDocuments) {
    if (doc.sealAmount <= 0 || doc.sealAmount > doc.availableAmount) {
      ElMessage.error(`单据 ${doc.docNo} 的盖章金额无效`)
      return
    }
  }

  submitting.value = true
  try {
    const payload = buildPayload()
    if (isEdit.value && editId.value) {
      const app = sealStore.updateAndResubmit(editId.value, payload, userStore.userName)
      if (!app) {
        ElMessage.error('重新提交失败')
        return
      }
      ElMessage.success('已重新提交，进入审批流程')
      router.push(`/seal/detail/${app.id}`)
    } else {
      const app = sealStore.createApplication(payload, userStore.userName)
      ElMessage.success('盖章申请提交成功')
      router.push(`/seal/detail/${app.id}`)
    }
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.form-card {
  background: #fff;
  padding: 24px 32px;
  border-radius: 4px;
  border: 1px solid #e8e8e8;
}

.single-column-form {
  max-width: 960px;
}

.linked-docs-section {
  display: flex;
  align-items: center;
  gap: 12px;
}

.doc-count { color: #666; font-size: 13px; }
.amount-value { font-size: 18px; font-weight: 600; color: #333; }
.field-tip { font-size: 12px; color: #999; margin-top: 4px; }
.agent-field { display: flex; gap: 8px; width: 100%; }
.agent-field .el-input { flex: 1; }
</style>
