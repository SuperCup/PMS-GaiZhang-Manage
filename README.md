# PMS 盖章申请管理模块

精明购 PMS 盖章申请管理前端模块，支持业务人员提交盖章申请、关联报价/结算单、部分盖章金额控制及审批流程跟踪。

## 功能特性

- **盖章申请提交**：完整表单字段（文件背景、文件名称、项目编号、关联单据、金额、印章类型等）
- **单据勾选**：从系统中选择已初审的报价单/结算单
- **部分盖章**：支持编辑本次盖章金额，不超过可盖章余额
- **已盖章记录**：累计已盖章金额，下次选择同一单据时自动校验
- **金额不一致校验**：盖章金额与系统金额不一致时，必须填写原因
- **列表筛选**：按审批编号、项目、状态、时间等多维度查询
- **报价/结算单列表**：参考 PMS 原有页面风格

## 技术栈

- Vue 3 + TypeScript
- Vite 6
- Element Plus
- Pinia
- Vue Router

## 快速开始

### Windows（推荐：一键脚本）

项目已内置 **便携版 Node.js**（位于 `.tools/node`），无需单独安装 Node，开箱即用。

**首次配置（只需一次）：**

在 PowerShell 中执行：

```powershell
cd D:\Project\PMS-GaiZhang-Manage
.\scripts\setup.ps1
```

或双击 `scripts\setup.bat`

**启动项目：**

```powershell
.\scripts\dev.ps1
```

或双击 `scripts\dev.bat`

浏览器访问 http://localhost:5173

---

### Windows（手动 / 已安装 Node.js）

若系统已全局安装 Node.js，也可直接进入 frontend 目录：

```powershell
cd D:\Project\PMS-GaiZhang-Manage\frontend
npm install
npm run dev
```

验证 Node 环境：

```powershell
node --version
npm --version
```

### macOS / Linux

```bash
cd frontend
npm install
npm run dev
```

## 目录结构

```
frontend/src/
├── components/
│   ├── layout/MainLayout.vue      # PMS 主布局（顶栏+侧栏）
│   └── seal/DocumentSelector.vue  # 报价/结算单选择弹窗
├── views/
│   ├── seal/                      # 盖章申请（列表/新建/详情）
│   ├── quotation/                 # 报价单据列表
│   └── settlement/                # 结算单据列表
├── stores/                        # Pinia 状态管理
├── mock/                          # Mock 数据
├── types/                         # TypeScript 类型定义
└── utils/                         # 工具函数（金额大写等）
```

## 核心业务规则

1. 仅「已初审」状态的报价/结算单可被勾选
2. 未初审单据显示「未初审」提示，不可选择
3. 本次盖章金额 ≤ 可盖章金额（系统金额 - 已盖章金额）
4. 盖章金额总和 ≠ 系统单据金额总和时，「金额不一致原因」必填
5. 提交成功后自动累加对应单据的已盖章金额

## Mock 数据说明

- 项目 SG-240274 下有 3 条报价单，其中 BQ-26018304 为「未初审」
- 结算单 BS-26000101 总额 100 万，已盖章 20 万，可再盖 80 万（演示部分结算场景）
