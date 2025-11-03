# 快速入门: 员工线上抽奖系统

**项目**: 员工线上抽奖活动
**技术栈**: React + Vite (前端) | Node.js + Express (后端) | SQLite (数据库)
**预计开发时间**: 8个工作日 (1名全栈工程师)

---

## 前置条件

开始开发前,确保你的环境已安装:

- **Node.js**: 20.11 LTS 或更高版本
- **npm**: 10.x 或更高版本
- **Git**: 用于版本管理
- **代码编辑器**: 推荐VS Code

验证安装:

```bash
node --version  # 应该显示 v20.11.x 或更高
npm --version   # 应该显示 10.x 或更高
git --version   # 应该显示 2.x 或更高
```

---

## 第一步: 克隆项目并初始化

```bash
# 克隆项目(如果还没有仓库,请跳过此步)
git clone <repo-url>
cd lottery_system

# 检出feature分支
git checkout 001-lottery-wheel
```

---

## 第二步: 初始化后端项目

### 2.1 创建后端项目结构

```bash
# 创建后端目录
mkdir -p backend/src/{models,services,api,utils,migrations}
mkdir -p backend/tests/{unit,integration}
mkdir -p backend/uploads

# 初始化npm项目
cd backend
npm init -y
```

### 2.2 安装后端依赖

```bash
# 核心依赖
npm install express@4.19.x sqlite3@5.1.x multer@1.4.x cors@2.8.x

# 开发依赖
npm install --save-dev nodemon@3.1.x jest@29.7.x supertest@6.3.x

# TypeScript支持(推荐)
npm install --save-dev typescript@5.4.x @types/node@20.x @types/express@4.x @types/multer@1.x
npx tsc --init
```

### 2.3 配置package.json

编辑 `backend/package.json`,添加scripts:

```json
{
  "scripts": {
    "dev": "nodemon src/index.js",
    "start": "node src/index.js",
    "test": "jest",
    "migrate": "node src/migrations/001-create-prizes-table.js"
  }
}
```

### 2.4 创建数据库迁移脚本

创建文件 `backend/src/migrations/001-create-prizes-table.js`:

```javascript
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./lottery.db');

db.serialize(() => {
  // 创建prizes表
  db.run(`
    CREATE TABLE IF NOT EXISTS prizes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      iconPath TEXT,
      probability REAL NOT NULL CHECK (probability >= 0 AND probability <= 100),
      displayOrder INTEGER NOT NULL DEFAULT 0,
      isActive BOOLEAN NOT NULL DEFAULT 1,
      createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建索引
  db.run('CREATE INDEX IF NOT EXISTS idx_prizes_isActive ON prizes(isActive)');

  // 创建触发器
  db.run(`
    CREATE TRIGGER IF NOT EXISTS update_prizes_timestamp
    AFTER UPDATE ON prizes
    FOR EACH ROW
    BEGIN
      UPDATE prizes SET updatedAt = CURRENT_TIMESTAMP WHERE id = OLD.id;
    END
  `);

  // 插入测试数据
  db.run(`
    INSERT INTO prizes (name, iconPath, probability, displayOrder) VALUES
    ('一等奖', '/uploads/first-prize.png', 5, 0),
    ('二等奖', '/uploads/second-prize.png', 10, 1),
    ('三等奖', '/uploads/third-prize.png', 15, 2),
    ('饮品券', '/uploads/drink-coupon.png', 30, 3),
    ('再来一次', '/uploads/try-again.png', 40, 4)
  `);

  console.log('✅ 数据库初始化完成');
});

db.close();
```

运行迁移:

```bash
npm run migrate
```

### 2.5 创建后端入口文件

创建文件 `backend/src/index.js`:

```javascript
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const db = new sqlite3.Database('./lottery.db');

// 中间件
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// 文件上传配置
const upload = multer({
  dest: 'uploads/',
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('仅支持PNG、JPEG、WebP格式'));
    }
  }
});

// API路由
// TODO: 实现抽奖、奖品管理、文件上传等路由(参考contracts/openapi.yaml)

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 后端服务运行在 http://localhost:${PORT}`);
});
```

启动后端:

```bash
npm run dev
```

---

## 第三步: 初始化前端项目

### 3.1 创建前端项目

```bash
# 回到项目根目录
cd ..

# 使用Vite创建React项目
npm create vite@latest frontend -- --template react
cd frontend
```

### 3.2 安装前端依赖

```bash
# 核心依赖
npm install framer-motion@11.x tailwindcss@3.4.x axios@1.6.x

# 初始化Tailwind CSS
npx tailwindcss init -p
```

### 3.3 配置Tailwind CSS

编辑 `frontend/tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

编辑 `frontend/src/index.css`,添加Tailwind指令:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 3.4 配置开发环境变量

创建文件 `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 3.5 创建API服务

创建文件 `frontend/src/services/api.js`:

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL
});

// 抽奖API
export const draw = () => api.post('/draw');

// 奖品管理API
export const getPrizes = (isActive) =>
  api.get('/prizes', { params: { isActive } });

export const createPrize = (data) =>
  api.post('/prizes', data);

export const updatePrize = (id, data) =>
  api.put(`/prizes/${id}`, data);

export const deletePrize = (id) =>
  api.delete(`/prizes/${id}`);

// 文件上传API
export const uploadIcon = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
```

### 3.6 启动前端开发服务器

```bash
npm run dev
```

前端服务默认运行在 `http://localhost:5173`

---

## 第四步: 开发核心功能

### 4.1 后端: 实现抽奖逻辑

创建文件 `backend/src/services/lotteryService.js`:

```javascript
class LotteryService {
  constructor(db) {
    this.db = db;
  }

  // 执行抽奖
  draw() {
    return new Promise((resolve, reject) => {
      // 1. 查询所有启用的奖品
      this.db.all('SELECT * FROM prizes WHERE isActive = 1', (err, prizes) => {
        if (err) return reject(err);
        if (prizes.length === 0) {
          return reject(new Error('无可用奖品'));
        }

        // 2. 生成随机数(0-100)
        const random = Math.random() * 100;

        // 3. 根据累积概率确定中奖奖品
        let cumulative = 0;
        let winner = null;

        for (const prize of prizes) {
          cumulative += prize.probability;
          if (random < cumulative) {
            winner = prize;
            break;
          }
        }

        // 4. 返回中奖结果
        resolve({
          prizeId: winner.id,
          prizeName: winner.name,
          iconPath: winner.iconPath,
          timestamp: new Date().toISOString()
        });
      });
    });
  }
}

module.exports = LotteryService;
```

在 `backend/src/index.js` 中添加路由:

```javascript
const LotteryService = require('./services/lotteryService');
const lotteryService = new LotteryService(db);

// 抽奖路由
app.post('/api/draw', async (req, res) => {
  try {
    const result = await lotteryService.draw();
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: '抽奖失败', message: error.message });
  }
});
```

### 4.2 前端: 创建转盘组件

创建文件 `frontend/src/components/Wheel.jsx`:

```jsx
import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function Wheel({ prizes, onDrawComplete }) {
  const canvasRef = useRef(null);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  // 绘制转盘
  useEffect(() => {
    if (!prizes.length) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制扇形
    let startAngle = 0;
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];

    prizes.forEach((prize, index) => {
      const sliceAngle = (prize.probability / 100) * 2 * Math.PI;

      // 绘制扇形
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.fillStyle = colors[index % colors.length];
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 绘制文字
      const textAngle = startAngle + sliceAngle / 2;
      const textX = centerX + Math.cos(textAngle) * (radius * 0.7);
      const textY = centerY + Math.sin(textAngle) * (radius * 0.7);
      ctx.fillStyle = '#fff';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(prize.name, textX, textY);

      startAngle += sliceAngle;
    });
  }, [prizes]);

  // 开始抽奖
  const handleSpin = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    const randomRotation = 720 + Math.random() * 360; // 至少旋转2圈
    setRotation(rotation + randomRotation);

    // 2.5秒后结束
    setTimeout(() => {
      setIsSpinning(false);
      onDrawComplete();
    }, 2500);
  };

  return (
    <div className="flex flex-col items-center gap-8">
      <motion.div
        animate={{ rotate: rotation }}
        transition={{ duration: 2.5, ease: "easeOut" }}
      >
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="max-w-full h-auto"
        />
      </motion.div>

      <button
        onClick={handleSpin}
        disabled={isSpinning}
        className="px-8 py-4 bg-blue-500 text-white rounded-lg text-xl font-bold
                   hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSpinning ? '抽奖中...' : '开始抽奖'}
      </button>
    </div>
  );
}
```

### 4.3 前端: 创建抽奖页面

创建文件 `frontend/src/pages/LotteryPage.jsx`:

```jsx
import { useState, useEffect } from 'react';
import Wheel from '../components/Wheel';
import { getPrizes, draw } from '../services/api';

export default function LotteryPage() {
  const [prizes, setPrizes] = useState([]);
  const [result, setResult] = useState(null);

  // 加载奖品列表
  useEffect(() => {
    getPrizes(true).then(res => setPrizes(res.data));
  }, []);

  // 抽奖完成
  const handleDrawComplete = async () => {
    const res = await draw();
    setResult(res.data);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-2xl w-full">
        <h1 className="text-3xl font-bold text-center mb-8">员工抽奖活动</h1>

        <Wheel prizes={prizes} onDrawComplete={handleDrawComplete} />

        {/* 结果弹窗 */}
        {result && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-4">恭喜获得</h2>
              <p className="text-4xl font-bold text-blue-500 mb-4">{result.prizeName}</p>
              <button
                onClick={() => setResult(null)}
                className="w-full py-2 bg-gray-200 rounded hover:bg-gray-300"
              >
                关闭
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## 第五步: 测试

### 5.1 后端测试

创建文件 `backend/tests/unit/lotteryService.test.js`:

```javascript
const LotteryService = require('../../src/services/lotteryService');
const sqlite3 = require('sqlite3').verbose();

describe('LotteryService', () => {
  let db;
  let service;

  beforeAll(() => {
    db = new sqlite3.Database(':memory:');
    // 创建表和测试数据...
    service = new LotteryService(db);
  });

  test('should draw a prize', async () => {
    const result = await service.draw();
    expect(result).toHaveProperty('prizeId');
    expect(result).toHaveProperty('prizeName');
    expect(result).toHaveProperty('timestamp');
  });
});
```

运行测试:

```bash
cd backend
npm test
```

### 5.2 前端测试(可选)

```bash
cd frontend
npm install --save-dev vitest @testing-library/react
npm test
```

---

## 第六步: 部署

### 6.1 构建前端

```bash
cd frontend
npm run build
# 构建产物在 dist/ 目录
```

### 6.2 部署到内网服务器

```bash
# 方式1: 使用PM2
cd backend
npm install -g pm2
pm2 start src/index.js --name lottery-backend

# 方式2: 使用Docker
docker build -t lottery-system .
docker run -p 3000:3000 lottery-system
```

---

## 常见问题

### Q1: 数据库文件在哪里?

A: SQLite数据库文件 `lottery.db` 位于 `backend/` 目录下。

### Q2: 如何修改端口?

A: 编辑 `backend/.env` 文件,设置 `PORT=3001`。

### Q3: 前端如何连接后端?

A: 编辑 `frontend/.env` 文件,设置 `VITE_API_BASE_URL=http://your-server:3000/api`。

---

## 下一步

- 运行 `/speckit.tasks` 生成详细的任务列表
- 查看 [data-model.md](./data-model.md) 了解数据库设计
- 查看 [contracts/openapi.yaml](./contracts/openapi.yaml) 了解API规范

---

**预计开发时间**:
- Phase 1: 项目初始化和数据库 (1天)
- Phase 2: 后端API实现 (2天)
- Phase 3: 前端转盘和抽奖页面 (2天)
- Phase 4: 管理后台 (2天)
- Phase 5: 测试和部署 (1天)

**总计**: 8个工作日

---

**文档版本**: 1.0
**最后更新**: 2025-10-31
