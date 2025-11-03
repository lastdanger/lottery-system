# 数据模型设计: 员工线上抽奖系统

**项目**: 员工线上抽奖活动
**创建日期**: 2025-10-31
**数据库**: SQLite 3.45.x

---

## 概述

本系统使用SQLite作为轻量级数据库,存储奖品配置信息。
图标文件存储在本地文件系统,数据库仅保存文件路径。

---

## 实体关系图

```
┌─────────────┐
│   Prize     │  奖品实体(核心表)
│             │
│ - id        │  主键
│ - name      │  奖品名称
│ - iconPath  │  图标路径
│ - probability│ 中奖概率
│ - isActive  │  是否启用
│ - createdAt │  创建时间
│ - updatedAt │  更新时间
└─────────────┘
```

**说明**: 系统设计为单表架构,无实体间关系。
抽奖结果不持久化(根据假设:短期活动,无需历史记录)。

---

## 实体详细定义

### 1. Prize (奖品)

**用途**: 存储所有可抽奖的奖品配置信息

**字段定义**:

| 字段名 | 类型 | 约束 | 说明 | 示例值 |
|-------|------|------|------|--------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | 奖品唯一标识 | `1` |
| `name` | TEXT | NOT NULL | 奖品名称,显示在转盘和结果窗口 | `"一等奖"` |
| `iconPath` | TEXT | NULLABLE | 图标文件路径(相对路径),可选 | `"/uploads/prize-1.png"` |
| `probability` | REAL | NOT NULL, CHECK (probability >= 0 AND probability <= 100) | 中奖概率(百分比,0-100) | `10.5` |
| `displayOrder` | INTEGER | NOT NULL, DEFAULT 0 | 转盘上的显示顺序(从0开始) | `0` |
| `isActive` | BOOLEAN | NOT NULL, DEFAULT 1 | 是否启用(0=禁用,1=启用) | `1` |
| `createdAt` | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 | `"2025-10-31 10:30:00"` |
| `updatedAt` | DATETIME | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 最后更新时间 | `"2025-10-31 11:45:00"` |

**索引**:
- 主键索引: `id` (自动创建)
- 查询优化索引: `isActive` (用于快速筛选启用的奖品)

**约束**:
1. **概率约束**: `probability` 必须在 0-100 范围内
2. **业务约束**(应用层实现): 所有启用奖品的概率之和必须等于100%

**验证规则**:

```typescript
// 应用层验证规则
interface PrizeValidation {
  name: {
    required: true,
    minLength: 1,
    maxLength: 50,
    pattern: /^[\u4e00-\u9fa5a-zA-Z0-9\s]+$/ // 仅允许中英文、数字、空格
  },
  iconPath: {
    required: false,
    maxSize: 2 * 1024 * 1024, // 2MB
    allowedFormats: ['image/png', 'image/jpeg', 'image/webp']
  },
  probability: {
    required: true,
    min: 0.01,
    max: 100,
    precision: 2 // 保留2位小数
  },
  displayOrder: {
    required: true,
    min: 0
  }
}

// 全局验证规则
const validateTotalProbability = (prizes: Prize[]): boolean => {
  const activePrizes = prizes.filter(p => p.isActive);
  const total = activePrizes.reduce((sum, p) => sum + p.probability, 0);
  return Math.abs(total - 100) < 0.01; // 容差0.01%,避免浮点数误差
};
```

---

## 数据库表结构 (SQLite DDL)

```sql
-- 奖品表
CREATE TABLE prizes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    iconPath TEXT,
    probability REAL NOT NULL CHECK (probability >= 0 AND probability <= 100),
    displayOrder INTEGER NOT NULL DEFAULT 0,
    isActive BOOLEAN NOT NULL DEFAULT 1,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_prizes_isActive ON prizes(isActive);

-- 触发器: 自动更新updatedAt字段
CREATE TRIGGER update_prizes_timestamp
AFTER UPDATE ON prizes
FOR EACH ROW
BEGIN
    UPDATE prizes SET updatedAt = CURRENT_TIMESTAMP WHERE id = OLD.id;
END;

-- 初始化测试数据(可选)
INSERT INTO prizes (name, iconPath, probability, displayOrder) VALUES
    ('一等奖', '/uploads/first-prize.png', 5, 0),
    ('二等奖', '/uploads/second-prize.png', 10, 1),
    ('三等奖', '/uploads/third-prize.png', 15, 2),
    ('饮品券', '/uploads/drink-coupon.png', 30, 3),
    ('再来一次', '/uploads/try-again.png', 40, 4);
```

---

## 状态转换

### Prize实体状态

```
┌─────────┐
│  新建   │ (isActive = 1, probability = 0)
└────┬────┘
     │
     │ 管理员设置概率
     ▼
┌─────────┐
│  已配置  │ (isActive = 1, probability > 0)
└────┬────┘
     │
     │ 管理员禁用
     ▼
┌─────────┐
│  已禁用  │ (isActive = 0)
└────┬────┘
     │
     │ 管理员重新启用
     ▼
┌─────────┐
│  已配置  │ (isActive = 1, probability > 0)
└────┬────┘
     │
     │ 管理员删除
     ▼
┌─────────┐
│  已删除  │ (物理删除,从数据库移除)
└─────────┘
```

**状态说明**:
- **新建**: 刚创建的奖品,概率可能为0,不参与抽奖
- **已配置**: 概率>0且isActive=1,正常参与抽奖
- **已禁用**: isActive=0,不参与抽奖但保留数据
- **已删除**: 物理删除,数据永久移除

---

## 数据示例

### 典型数据集

```json
[
  {
    "id": 1,
    "name": "一等奖",
    "iconPath": "/uploads/first-prize.png",
    "probability": 5.0,
    "displayOrder": 0,
    "isActive": true,
    "createdAt": "2025-10-31T10:00:00Z",
    "updatedAt": "2025-10-31T10:00:00Z"
  },
  {
    "id": 2,
    "name": "二等奖",
    "iconPath": "/uploads/second-prize.png",
    "probability": 10.0,
    "displayOrder": 1,
    "isActive": true,
    "createdAt": "2025-10-31T10:05:00Z",
    "updatedAt": "2025-10-31T10:05:00Z"
  },
  {
    "id": 3,
    "name": "三等奖",
    "iconPath": "/uploads/third-prize.png",
    "probability": 15.0,
    "displayOrder": 2,
    "isActive": true,
    "createdAt": "2025-10-31T10:10:00Z",
    "updatedAt": "2025-10-31T10:10:00Z"
  },
  {
    "id": 4,
    "name": "饮品券",
    "iconPath": "/uploads/drink-coupon.png",
    "probability": 30.0,
    "displayOrder": 3,
    "isActive": true,
    "createdAt": "2025-10-31T10:15:00Z",
    "updatedAt": "2025-10-31T10:15:00Z"
  },
  {
    "id": 5,
    "name": "再来一次",
    "iconPath": "/uploads/try-again.png",
    "probability": 40.0,
    "displayOrder": 4,
    "isActive": true,
    "createdAt": "2025-10-31T10:20:00Z",
    "updatedAt": "2025-10-31T10:20:00Z"
  }
]
```

**验证**: 总概率 = 5 + 10 + 15 + 30 + 40 = 100% ✅

---

## 文件系统组织

### 图标文件存储

```
backend/
└── uploads/              # 图标文件目录
    ├── first-prize.png   # 一等奖图标
    ├── second-prize.png  # 二等奖图标
    ├── third-prize.png   # 三等奖图标
    ├── drink-coupon.png  # 饮品券图标
    └── try-again.png     # 再来一次图标
```

**文件命名规则**:
- 格式: `{prize-id}-{timestamp}.{ext}`
- 示例: `1-1698750000000.png`
- 优点: 避免文件名冲突,便于追溯上传时间

**文件管理策略**:
1. **上传**: 使用Multer中间件,限制文件大小<2MB,自动重命名
2. **删除**: 删除奖品时,同步删除对应的图标文件(使用fs.unlink)
3. **替换**: 编辑奖品上传新图标时,删除旧图标,上传新图标

---

## 数据迁移策略

### 初始化数据库

```bash
# 运行迁移脚本
node backend/src/migrations/001-create-prizes-table.js
```

### 迁移脚本示例

```javascript
// backend/src/migrations/001-create-prizes-table.js
const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./lottery.db');

db.serialize(() => {
  // 创建表
  db.run(`CREATE TABLE IF NOT EXISTS prizes (...)`);

  // 创建索引
  db.run(`CREATE INDEX IF NOT EXISTS idx_prizes_isActive ...`);

  // 创建触发器
  db.run(`CREATE TRIGGER IF NOT EXISTS update_prizes_timestamp ...`);

  console.log('✅ 数据库初始化完成');
});

db.close();
```

---

## 性能优化

### 查询优化

1. **查询活跃奖品** (抽奖时使用):
   ```sql
   SELECT id, name, iconPath, probability, displayOrder
   FROM prizes
   WHERE isActive = 1
   ORDER BY displayOrder ASC;
   ```
   - 使用索引 `idx_prizes_isActive` 加速查询
   - 预期查询时间: <1ms

2. **管理后台列表** (管理员使用):
   ```sql
   SELECT * FROM prizes ORDER BY displayOrder ASC;
   ```
   - 全表扫描,但数据量小(<100条),性能无问题
   - 预期查询时间: <5ms

### 缓存策略

由于数据量小且读多写少,建议在应用层缓存奖品列表:

```javascript
// 内存缓存(简单实现)
let prizeCache = null;
let cacheTimestamp = null;
const CACHE_TTL = 60000; // 60秒

async function getPrizes() {
  const now = Date.now();
  if (prizeCache && (now - cacheTimestamp < CACHE_TTL)) {
    return prizeCache; // 返回缓存
  }

  // 查询数据库并更新缓存
  prizeCache = await db.all('SELECT * FROM prizes WHERE isActive = 1');
  cacheTimestamp = now;
  return prizeCache;
}
```

**优势**:
- 减少数据库查询,提升响应速度
- 100并发用户场景下,数据库压力大幅降低

---

## 数据完整性保障

### 应用层验证

1. **创建/更新奖品前验证**:
   - 检查概率之和是否等于100%
   - 检查奖品名称是否重复
   - 检查图标文件格式和大小

2. **删除奖品前验证**:
   - 如果是最后一个奖品,拒绝删除
   - 删除后重新计算总概率,不足100%时警告管理员

### 数据库约束

1. **CHECK约束**: 确保probability在0-100范围内
2. **NOT NULL约束**: 确保必填字段不为空
3. **触发器**: 自动更新`updatedAt`字段

---

## 备份与恢复

### 备份策略

```bash
# 每日自动备份SQLite数据库
cp lottery.db backups/lottery-$(date +%Y%m%d).db

# 备份图标文件
tar -czf backups/uploads-$(date +%Y%m%d).tar.gz uploads/
```

### 恢复策略

```bash
# 恢复数据库
cp backups/lottery-20251031.db lottery.db

# 恢复图标文件
tar -xzf backups/uploads-20251031.tar.gz
```

---

## 安全考虑

1. **SQL注入防护**: 使用参数化查询(prepared statements)
   ```javascript
   // 安全示例
   db.run('INSERT INTO prizes (name, probability) VALUES (?, ?)', [name, probability]);
   ```

2. **文件上传安全**:
   - 验证文件类型(仅允许image/png, image/jpeg, image/webp)
   - 限制文件大小<2MB
   - 重命名文件,避免路径遍历攻击

3. **数据库文件权限**:
   - SQLite文件权限设置为`chmod 600` (仅所有者可读写)

---

## 附录: TypeScript类型定义

```typescript
// backend/src/types/Prize.ts
export interface Prize {
  id: number;
  name: string;
  iconPath: string | null;
  probability: number;
  displayOrder: number;
  isActive: boolean;
  createdAt: string; // ISO 8601格式
  updatedAt: string; // ISO 8601格式
}

export interface CreatePrizeDTO {
  name: string;
  iconPath?: string;
  probability: number;
  displayOrder?: number;
}

export interface UpdatePrizeDTO {
  name?: string;
  iconPath?: string;
  probability?: number;
  displayOrder?: number;
  isActive?: boolean;
}

export interface DrawResult {
  prizeId: number;
  prizeName: string;
  iconPath: string | null;
  timestamp: string;
}
```

---

**文档版本**: 1.0
**最后更新**: 2025-10-31
