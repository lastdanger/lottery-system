const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../lottery.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  console.log('📦 开始数据库迁移...');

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
  `, (err) => {
    if (err) {
      console.error('❌ 创建prizes表失败:', err.message);
      return;
    }
    console.log('✅ prizes表创建成功');
  });

  // 创建索引
  db.run(`
    CREATE INDEX IF NOT EXISTS idx_prizes_isActive ON prizes(isActive)
  `, (err) => {
    if (err) {
      console.error('❌ 创建索引失败:', err.message);
      return;
    }
    console.log('✅ 索引创建成功');
  });

  // 创建触发器: 自动更新updatedAt字段
  db.run(`
    CREATE TRIGGER IF NOT EXISTS update_prizes_timestamp
    AFTER UPDATE ON prizes
    FOR EACH ROW
    BEGIN
      UPDATE prizes SET updatedAt = CURRENT_TIMESTAMP WHERE id = OLD.id;
    END
  `, (err) => {
    if (err) {
      console.error('❌ 创建触发器失败:', err.message);
      return;
    }
    console.log('✅ 触发器创建成功');
  });

  // 插入测试数据
  const insertStmt = db.prepare(`
    INSERT INTO prizes (name, iconPath, probability, displayOrder) VALUES (?, ?, ?, ?)
  `);

  const testData = [
    ['一等奖', '/uploads/first-prize.png', 5, 0],
    ['二等奖', '/uploads/second-prize.png', 10, 1],
    ['三等奖', '/uploads/third-prize.png', 15, 2],
    ['饮品券', '/uploads/drink-coupon.png', 30, 3],
    ['再来一次', '/uploads/try-again.png', 40, 4]
  ];

  testData.forEach((data) => {
    insertStmt.run(data, (err) => {
      if (err) {
        console.error(`❌ 插入数据失败 (${data[0]}):`, err.message);
      }
    });
  });

  insertStmt.finalize(() => {
    console.log('✅ 测试数据插入成功');
  });
});

db.close((err) => {
  if (err) {
    console.error('❌ 关闭数据库失败:', err.message);
    return;
  }
  console.log('🎉 数据库迁移完成!');
});
