# Tasks: 员工线上抽奖活动

**Input**: 设计文档来自 `/specs/001-lottery-wheel/`
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/openapi.yaml

**Tests**: 本项目未明确要求测试,因此测试任务为可选。如需添加测试,请参考tasks-template.md中的测试示例。

**Organization**: 任务按用户故事分组,支持独立实施和测试每个故事。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行运行(不同文件,无依赖)
- **[Story]**: 任务所属用户故事(如US1, US2, US3, US4)
- 描述中包含精确文件路径

## Path Conventions

- **Web应用**: `backend/src/`, `frontend/src/`
- 路径基于plan.md中定义的项目结构

---

## Phase 1: Setup (共享基础设施)

**目的**: 项目初始化和基本结构搭建

- [x] T001 创建项目根目录结构(backend/, frontend/, docs/)
- [x] T002 [P] 初始化后端Node.js项目(backend/package.json, tsconfig.json)
- [x] T003 [P] 初始化前端Vite+React项目(frontend/package.json, vite.config.js)
- [x] T004 [P] 安装后端依赖(express, sqlite3, multer, cors)
- [x] T005 [P] 安装前端依赖(react, framer-motion, tailwindcss, axios)
- [x] T006 [P] 配置Tailwind CSS(frontend/tailwind.config.js, frontend/src/index.css)
- [x] T007 创建后端目录结构(backend/src/models/, backend/src/services/, backend/src/api/, backend/src/utils/)
- [x] T008 创建前端目录结构(frontend/src/components/, frontend/src/pages/, frontend/src/services/, frontend/src/utils/)
- [x] T009 [P] 配置环境变量(backend/.env, frontend/.env)
- [x] T010 [P] 创建.gitignore文件(排除node_modules, .env, uploads, *.db)

---

## Phase 2: Foundational (阻塞性前置任务)

**目的**: 所有用户故事依赖的核心基础设施

**⚠️ 关键**: 此阶段必须完成后才能开始任何用户故事工作

- [x] T011 创建SQLite数据库迁移脚本(backend/src/migrations/001-create-prizes-table.js)
- [x] T012 运行数据库迁移,创建prizes表和索引
- [x] T013 插入测试数据(5个初始奖品: 一等奖5%, 二等奖10%, 三等奖15%, 饮品券30%, 再来一次40%)
- [x] T014 创建数据库连接模块(backend/src/utils/db.js)
- [x] T015 [P] 创建Prize数据模型(backend/src/models/Prize.js,包含字段验证规则)
- [x] T016 [P] 配置CORS中间件(backend/src/middleware/cors.js)
- [x] T017 [P] 配置文件上传中间件(backend/src/middleware/upload.js,使用Multer,限制2MB)
- [x] T018 [P] 创建错误处理中间件(backend/src/middleware/errorHandler.js)
- [x] T019 创建后端入口文件(backend/src/index.js,启动Express服务器)
- [x] T020 [P] 创建前端API服务模块(frontend/src/services/api.js,配置axios baseURL)

**Checkpoint**: 基础设施就绪 - 用户故事实施可以并行开始

---

## Phase 3: User Story 1 - 基础抽奖流程 (优先级: P1) 🎯 MVP

**Goal**: 实现核心抽奖体验 - 显示转盘、点击抽奖、查看结果

**Independent Test**: 访问抽奖页面 → 点击"开始抽奖" → 转盘旋转2-3秒 → 弹窗显示中奖结果 → 关闭弹窗

### 后端实现 (User Story 1)

- [x] T021 [P] [US1] 实现抽奖服务(backend/src/services/lotteryService.js,实现加权随机算法)
- [x] T022 [P] [US1] 实现获取奖品列表服务(backend/src/services/prizeService.js,查询isActive=true的奖品)
- [x] T023 [US1] 创建抽奖API路由(backend/src/api/lotteryRoutes.js, POST /api/draw)
- [x] T024 [US1] 创建奖品查询API路由(backend/src/api/prizeRoutes.js, GET /api/prizes?isActive=true)
- [x] T025 [US1] 在backend/src/index.js中注册抽奖和奖品路由

### 前端实现 (User Story 1)

- [x] T026 [P] [US1] 创建转盘组件(frontend/src/components/Wheel/Wheel.jsx,使用Canvas绘制扇形)
- [x] T027 [P] [US1] 实现转盘绘制逻辑(在Wheel.jsx中,根据奖品概率计算扇形角度和颜色)
- [x] T028 [P] [US1] 实现转盘旋转动画(使用Framer Motion,duration=2.5秒,easeOut缓动)
- [x] T029 [P] [US1] 创建结果弹窗组件(frontend/src/components/ResultModal/ResultModal.jsx)
- [x] T030 [P] [US1] 实现结果弹窗样式(显示奖品名称、图标、关闭按钮)
- [x] T031 [US1] 创建抽奖页面(frontend/src/pages/LotteryPage.jsx)
- [x] T032 [US1] 在LotteryPage中集成Wheel和ResultModal组件
- [x] T033 [US1] 实现"开始抽奖"按钮点击逻辑(调用POST /api/draw)
- [x] T034 [US1] 实现抽奖结果展示(弹窗显示prizeName和iconPath)
- [x] T035 [US1] 添加抽奖中按钮禁用逻辑(isSpinning=true时禁用按钮)
- [x] T036 [US1] 在frontend/src/App.jsx中配置路由(/ → LotteryPage)

**Checkpoint**: 此时用户故事1完全可用,可独立测试和演示

---

## Phase 4: User Story 4 - 管理后台配置奖品 (优先级: P1)

**Goal**: 实现管理后台CRUD功能 - 添加、编辑、删除奖品,实时生效

**Independent Test**: 访问管理后台 → 添加新奖品 → 保存 → 刷新抽奖页面验证新奖品出现

### 后端实现 (User Story 4)

- [ ] T037 [P] [US4] 实现创建奖品服务(backend/src/services/prizeService.js中添加createPrize方法)
- [ ] T038 [P] [US4] 实现更新奖品服务(backend/src/services/prizeService.js中添加updatePrize方法)
- [ ] T039 [P] [US4] 实现删除奖品服务(backend/src/services/prizeService.js中添加deletePrize方法,同步删除图标文件)
- [ ] T040 [US4] 实现概率验证逻辑(backend/src/utils/validator.js,确保总概率=100%)
- [ ] T041 [US4] 创建奖品管理API路由(backend/src/api/prizeRoutes.js,添加POST/PUT/DELETE端点)
- [ ] T042 [US4] 创建文件上传API路由(backend/src/api/uploadRoutes.js, POST /api/upload)
- [ ] T043 [US4] 实现文件上传处理(backend/src/services/uploadService.js,验证格式和大小,重命名文件)
- [ ] T044 [US4] 在backend/src/index.js中注册上传和管理路由

### 前端实现 (User Story 4)

- [ ] T045 [P] [US4] 创建奖品列表组件(frontend/src/components/Admin/PrizeList.jsx,显示表格)
- [ ] T046 [P] [US4] 创建奖品表单组件(frontend/src/components/Admin/PrizeForm.jsx,名称/图标/概率输入)
- [ ] T047 [P] [US4] 实现图标上传功能(frontend/src/components/Admin/ImageUpload.jsx,预览和上传)
- [ ] T048 [US4] 创建管理后台页面(frontend/src/pages/AdminPage.jsx)
- [ ] T049 [US4] 在AdminPage中集成PrizeList和PrizeForm组件
- [ ] T050 [US4] 实现添加奖品逻辑(调用POST /api/prizes)
- [ ] T051 [US4] 实现编辑奖品逻辑(调用PUT /api/prizes/:id)
- [ ] T052 [US4] 实现删除奖品逻辑(调用DELETE /api/prizes/:id,弹窗确认)
- [ ] T053 [US4] 实现概率验证提示(前端计算总概率,不等于100%时显示错误)
- [ ] T054 [US4] 在frontend/src/App.jsx中添加管理后台路由(/admin → AdminPage)

**Checkpoint**: 此时用户故事1和4均可用,管理后台可配置奖品,前端立即生效

---

## Phase 5: User Story 2 - 重复抽奖 (优先级: P2)

**Goal**: 支持连续多次抽奖,关闭结果窗口后可再次抽奖

**Independent Test**: 完成一次抽奖 → 关闭结果窗口 → 再次点击"开始抽奖" → 确认可正常抽奖

### 实现 (User Story 2)

- [ ] T055 [US2] 在frontend/src/pages/LotteryPage.jsx中添加结果窗口关闭处理
- [ ] T056 [US2] 实现关闭后重置状态(setResult(null), setIsSpinning(false))
- [ ] T057 [US2] 测试连续抽奖3次,确认无卡顿或错误

**Checkpoint**: 用户故事1和2均可用,支持连续抽奖

---

## Phase 6: User Story 3 - 转盘视觉反馈优化 (优先级: P3)

**Goal**: 优化转盘动画,实现加速-匀速-减速效果,停止位置对齐奖品中心

**Independent Test**: 点击抽奖 → 观察转盘动画有明显的加速/匀速/减速阶段 → 停止位置精准对齐

### 实现 (User Story 3)

- [ ] T058 [US3] 优化frontend/src/components/Wheel/Wheel.jsx中的旋转动画
- [ ] T059 [US3] 使用Framer Motion的spring缓动函数实现自然减速
- [ ] T060 [US3] 添加指针或高亮显示,明确指向中奖奖品
- [ ] T061 [US3] 调整动画时长和缓动参数,确保加速-匀速-减速效果明显

**Checkpoint**: 所有用户故事完成,转盘动画流畅自然

---

## Phase 7: 响应式设计与跨平台适配

**目的**: 确保移动端和PC端体验一致

- [ ] T062 [P] 在frontend/src/components/Wheel/Wheel.jsx中添加响应式Canvas尺寸(根据window.innerWidth调整)
- [ ] T063 [P] 在frontend/src/pages/LotteryPage.jsx中添加Tailwind响应式类(sm:, md:, lg:)
- [ ] T064 [P] 在frontend/src/pages/AdminPage.jsx中添加移动端布局优化
- [ ] T065 测试移动端访问(使用Chrome DevTools模拟手机),确认转盘自动缩放

---

## Phase 8: 边界情况与错误处理

**目的**: 处理异常场景,提升用户体验

- [ ] T066 [P] 在frontend/src/pages/LotteryPage.jsx中添加无奖品时的友好提示("活动暂未开始")
- [ ] T067 [P] 在frontend/src/components/Wheel/Wheel.jsx中禁止转动期间重复点击
- [ ] T068 [P] 在frontend/src/pages/AdminPage.jsx中添加删除最后一个奖品的警告
- [ ] T069 [P] 在backend/src/api/uploadRoutes.js中添加文件大小和格式验证错误提示
- [ ] T070 [P] 在backend/src/services/prizeService.js中添加概率之和验证(保存时检查)
- [ ] T071 在frontend/src/services/api.js中添加全局错误处理(axios interceptors)

---

## Phase 9: Polish & Cross-Cutting Concerns

**目的**: 跨用户故事的改进和优化

- [ ] T072 [P] 添加loading状态(抽奖页面和管理后台)
- [ ] T073 [P] 优化转盘颜色和字体,确保可读性
- [ ] T074 [P] 添加过渡动画(页面切换、弹窗显示)
- [ ] T075 [P] 代码重构和清理(移除console.log,统一命名规范)
- [ ] T076 [P] 添加注释和JSDoc文档
- [ ] T077 创建README.md(项目说明、安装步骤、运行方法)
- [ ] T078 验证quickstart.md中的步骤可正常运行

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖 - 立即开始
- **Foundational (Phase 2)**: 依赖Setup完成 - 阻塞所有用户故事
- **User Stories (Phase 3-6)**: 全部依赖Foundational完成
  - US1和US4可并行(如有2名工程师)
  - US2依赖US1完成
  - US3可独立于US2,但通常在US1/US2后优化
- **响应式设计 (Phase 7)**: 依赖US1完成
- **边界情况 (Phase 8)**: 依赖相关用户故事完成
- **Polish (Phase 9)**: 依赖所有用户故事完成

### User Story Dependencies

- **User Story 1 (P1)**: 依赖Foundational - 无其他故事依赖
- **User Story 4 (P1)**: 依赖Foundational - 无其他故事依赖
- **User Story 2 (P2)**: 依赖US1 - 基于抽奖流程添加重复功能
- **User Story 3 (P3)**: 依赖US1 - 优化转盘动画

### Within Each User Story

- 后端: 服务 → 路由 → 注册
- 前端: 组件 → 页面 → 路由
- 同一层级的任务标记[P]可并行

---

## Parallel Execution Examples

### Foundational Phase (Phase 2)

同时运行以下任务(不同文件):

```bash
# 并行任务组
Task T015: 创建Prize数据模型 (backend/src/models/Prize.js)
Task T016: 配置CORS中间件 (backend/src/middleware/cors.js)
Task T017: 配置文件上传中间件 (backend/src/middleware/upload.js)
Task T018: 创建错误处理中间件 (backend/src/middleware/errorHandler.js)
Task T020: 创建前端API服务模块 (frontend/src/services/api.js)
```

### User Story 1 - 后端 (Phase 3)

```bash
# 并行任务组
Task T021: 实现抽奖服务 (backend/src/services/lotteryService.js)
Task T022: 实现获取奖品列表服务 (backend/src/services/prizeService.js)
```

### User Story 1 - 前端 (Phase 3)

```bash
# 并行任务组
Task T026: 创建转盘组件 (frontend/src/components/Wheel/Wheel.jsx)
Task T027: 实现转盘绘制逻辑 (在Wheel.jsx中)
Task T028: 实现转盘旋转动画 (使用Framer Motion)
Task T029: 创建结果弹窗组件 (frontend/src/components/ResultModal/ResultModal.jsx)
Task T030: 实现结果弹窗样式
```

### User Story 4 - 后端 (Phase 4)

```bash
# 并行任务组
Task T037: 实现创建奖品服务
Task T038: 实现更新奖品服务
Task T039: 实现删除奖品服务
```

### User Story 4 - 前端 (Phase 4)

```bash
# 并行任务组
Task T045: 创建奖品列表组件
Task T046: 创建奖品表单组件
Task T047: 实现图标上传功能
```

---

## Implementation Strategy

### MVP First (仅User Story 1 + 部分US4)

1. 完成Phase 1: Setup
2. 完成Phase 2: Foundational (关键 - 阻塞所有故事)
3. 完成Phase 3: User Story 1 (基础抽奖)
4. 完成Phase 4: User Story 4的查看功能(暂不实现编辑/删除)
5. **停止并验证**: 可以访问抽奖页面,使用预设奖品抽奖
6. 演示/部署MVP

### Incremental Delivery

1. 完成Setup + Foundational → 基础就绪
2. 添加User Story 1 → 独立测试 → 部署/演示 (MVP!)
3. 添加User Story 4 → 独立测试 → 部署/演示 (可配置奖品)
4. 添加User Story 2 → 独立测试 → 部署/演示 (支持重复抽奖)
5. 添加User Story 3 → 独立测试 → 部署/演示 (动画优化)
6. 每个故事独立增加价值,不会破坏已有功能

### Parallel Team Strategy

如有多名开发者:

1. 团队共同完成Setup + Foundational
2. Foundational完成后:
   - 开发者A: User Story 1 (前端+后端)
   - 开发者B: User Story 4 (前端+后端)
   - 开发者C: 响应式设计和边界情况
3. 各故事独立完成并集成

---

## Notes

- [P]任务 = 不同文件,无依赖,可并行
- [Story]标签追踪任务到具体用户故事
- 每个用户故事可独立完成和测试
- 在任何checkpoint停止以验证故事独立性
- 每完成一个任务或逻辑组提交代码
- 避免: 模糊任务、同文件冲突、破坏故事独立性的跨故事依赖

---

## Task Summary

**总任务数**: 78个任务

**按用户故事分布**:
- Setup: 10个任务
- Foundational: 10个任务
- User Story 1 (P1): 16个任务
- User Story 4 (P1): 18个任务
- User Story 2 (P2): 3个任务
- User Story 3 (P3): 4个任务
- 响应式设计: 4个任务
- 边界情况: 6个任务
- Polish: 7个任务

**并行机会**:
- Setup阶段: 8个可并行任务
- Foundational阶段: 5个可并行任务
- US1后端: 2个可并行任务
- US1前端: 5个可并行任务
- US4后端: 3个可并行任务
- US4前端: 3个可并行任务
- 边界情况: 5个可并行任务
- Polish: 6个可并行任务

**独立测试标准**:
- US1: 访问页面 → 点击抽奖 → 观察动画 → 查看结果
- US4: 管理后台 → 添加奖品 → 前端验证生效
- US2: 完成抽奖 → 关闭弹窗 → 再次抽奖成功
- US3: 观察动画有加速/匀速/减速阶段

**建议MVP范围**: Phase 1 + Phase 2 + Phase 3 (User Story 1)
- 预计开发时间: 3个工作日
- 交付价值: 员工可进行抽奖,使用预设的5个奖品

**完整交付**: 所有9个Phase
- 预计开发时间: 8个工作日
- 交付价值: 完整的抽奖系统,包含管理后台、重复抽奖、动画优化、响应式设计
