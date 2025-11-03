# 员工线上抽奖系统

## 项目概述

这是一个基于React + Node.js开发的员工线上抽奖活动系统,支持抽奖转盘、概率配置和管理后台。

### 技术栈

- **前端**: React 18.3.1, Vite 5.x, Tailwind CSS, Framer Motion
- **后端**: Node.js 20.x, Express 4.19.x, SQLite 3.45.x
- **开发工具**: npm 10.x

---

## 快速启动

### 1. 环境要求

- Node.js >= 20.11 LTS
- npm >= 10.x

### 2. 启动后端服务

```bash
cd backend
npm install
node src/index.js
```

后端服务将在 **http://localhost:3000** 启动

### 3. 启动前端服务

打开新终端窗口:

```bash
cd frontend
npm install
npm run dev
```

前端页面将在 **http://localhost:5173** 启动

---

## 功能特性

### ✅ 已完成功能

#### 🎯 核心抽奖功能 (Phase 1-3)
- **Canvas转盘**: 彩色扇形转盘，根据奖品概率动态计算角度
- **精确指针对齐**: 转盘停止位置精确指向中奖奖品
- **华丽动画**: 4秒加速-匀速-减速动画，cubic-bezier缓动
- **增强视觉**: 发光指针、转盘光环、呼吸动画
- **结果弹窗**: 显示中奖奖品名称和图标
- **防重复点击**: 抽奖进行中按钮自动禁用

#### 🛠️ 管理后台 (Phase 4)
- **奖品CRUD**: 创建、编辑、删除奖品
- **表格内编辑**: 直接在表格中修改奖品信息
- **图片上传**: 支持JPG、PNG、GIF、WebP，最大2MB
- **概率验证**: 自动检查总概率是否等于100%
- **实时预览**: 修改后立即生效

#### 📱 响应式设计 (Phase 7)
- **移动端优化**: 转盘自适应屏幕尺寸(320px-400px)
- **平板适配**: 专门优化的平板布局
- **PC端体验**: 完整功能展示
- **自适应按钮**: 根据屏幕大小调整文字和图标

#### 🛡️ 错误处理 (Phase 8)
- **无奖品提示**: 友好的空状态UI
- **删除警告**: 删除最后一个奖品时特殊警告
- **全局错误拦截**: 统一的API错误处理
- **网络错误提示**: 清晰的网络异常说明

#### 后端API
- `POST /api/lottery/draw` - 执行抽奖(加权随机算法)
- `GET /api/prizes?active=true` - 获取奖品列表
- `POST /api/prizes` - 创建奖品
- `PUT /api/prizes/:id` - 更新奖品
- `DELETE /api/prizes/:id` - 删除奖品
- `POST /api/upload` - 上传图片

#### 初始数据
系统已预置5个测试奖品:
- 一等奖 (6%)
- 二等奖 (10%)
- 三等奖 (15%)
- 饮品券 (25%)
- 再来一次 (40%)

---

## API文档

### 1. 执行抽奖

**请求**:
```http
POST /api/lottery/draw
```

**响应**:
```json
{
  "prizeId": 3,
  "prizeName": "三等奖",
  "iconPath": "/uploads/third-prize.png"
}
```

### 2. 获取奖品列表

**请求**:
```http
GET /api/prizes?active=true
```

**响应**:
```json
[
  {
    "id": 1,
    "name": "一等奖",
    "iconPath": "/uploads/first-prize.png",
    "probability": 5,
    "displayOrder": 0,
    "isActive": 1,
    "createdAt": "2025-11-03 02:15:15",
    "updatedAt": "2025-11-03 02:15:15"
  }
]
```

---

## 项目结构

```
lottery_system/
├── backend/                 # 后端服务
│   ├── src/
│   │   ├── api/            # API路由
│   │   │   ├── lotteryRoutes.js
│   │   │   └── prizeRoutes.js
│   │   ├── services/       # 业务逻辑
│   │   │   ├── lotteryService.js  # 抽奖算法
│   │   │   └── prizeService.js    # 奖品管理
│   │   ├── models/         # 数据模型
│   │   │   └── Prize.js
│   │   ├── middleware/     # 中间件
│   │   │   ├── cors.js
│   │   │   ├── upload.js
│   │   │   └── errorHandler.js
│   │   ├── utils/          # 工具函数
│   │   │   └── db.js       # 数据库连接
│   │   ├── migrations/     # 数据库迁移
│   │   │   └── 001-create-prizes-table.js
│   │   └── index.js        # 后端入口
│   ├── lottery.db          # SQLite数据库
│   ├── uploads/            # 上传文件目录
│   ├── .env                # 环境变量
│   └── package.json
│
└── frontend/               # 前端应用
    ├── src/
    │   ├── components/     # React组件
    │   │   ├── Wheel/
    │   │   │   └── Wheel.jsx           # 转盘组件
    │   │   └── ResultModal/
    │   │       └── ResultModal.jsx     # 结果弹窗
    │   ├── pages/          # 页面
    │   │   └── LotteryPage.jsx         # 抽奖页面
    │   ├── services/       # API服务
    │   │   └── api.js                  # Axios封装
    │   ├── App.jsx         # 应用入口
    │   └── main.jsx
    ├── .env                # 环境变量
    ├── tailwind.config.js  # Tailwind配置
    ├── vite.config.js      # Vite配置
    └── package.json
```

---

## 环境变量

### backend/.env
```env
PORT=3000
DATABASE_PATH=./lottery.db
UPLOAD_DIR=./uploads
NODE_ENV=development
```

### frontend/.env
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## 开发说明

### 核心算法: 加权随机抽奖

位置: `backend/src/services/lotteryService.js`

```javascript
// 1. 获取所有启用奖品
// 2. 验证总概率 = 100%
// 3. 生成0-100随机数
// 4. 累加概率,命中区间即为中奖
```

### 转盘绘制逻辑

位置: `frontend/src/components/Wheel/Wheel.jsx`

- 使用Canvas 2D API绘制扇形
- 根据奖品probability计算每个扇形的角度
- 8种颜色循环使用
- 旋转动画由Framer Motion实现

---

## 测试步骤

### 1. 功能测试

1. 访问 http://localhost:5173
2. 查看转盘是否正确显示5个奖品
3. 点击"开始抽奖"按钮
4. 观察转盘旋转动画(约2.5秒)
5. 查看结果弹窗显示的中奖信息
6. 关闭弹窗,再次抽奖验证可重复使用

### 2. API测试

```bash
# 健康检查
curl http://localhost:3000/health

# 获取奖品列表
curl "http://localhost:3000/api/prizes?active=true"

# 执行抽奖
curl -X POST http://localhost:3000/api/lottery/draw
```

### 3. 概率验证

多次抽奖并统计结果,验证各奖品中奖概率是否符合预期:
- 一等奖: ~5%
- 二等奖: ~10%
- 三等奖: ~15%
- 饮品券: ~30%
- 再来一次: ~40%

---

## 可选增强功能

以下功能可根据需求添加:

### 🎵 音效系统
- 转盘旋转音效
- 中奖提示音
- 背景音乐

### ✨ 视觉特效
- 中奖粒子特效
- 转盘发光动画
- 页面过渡动画

### 📊 数据统计
- 抽奖历史记录
- 中奖统计图表
- 导出数据功能

### 🔐 安全增强
- 用户登录认证
- 抽奖次数限制
- 防刷奖机制

---

## 常见问题

### Q: 端口3000或5173被占用?
```bash
# 清理占用端口的进程
lsof -ti:3000 | xargs kill -9
lsof -ti:5173 | xargs kill -9
```

### Q: 数据库错误?
```bash
# 重新运行数据库迁移
cd backend
node src/migrations/001-create-prizes-table.js
```

### Q: 前端无法连接后端?
检查 `frontend/.env` 中的 `VITE_API_BASE_URL` 是否正确

---

## 许可证

本项目采用MIT许可证
