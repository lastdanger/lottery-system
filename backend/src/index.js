require('dotenv').config();
const express = require('express');
const path = require('path');
const corsMiddleware = require('./middleware/cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件配置
app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务 - 提供上传的图片
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API路由
app.use('/api/lottery', require('./api/lotteryRoutes'));
app.use('/api/prizes', require('./api/prizeRoutes'));
app.use('/api/upload', require('./api/uploadRoutes'));

// 健康检查接口
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 错误处理中间件(必须放在最后)
app.use(errorHandler);

// 启动服务器
app.listen(PORT, () => {
  console.log(`✅ 后端服务已启动: http://localhost:${PORT}`);
  console.log(`📁 上传目录: ${path.join(__dirname, '../uploads')}`);
  console.log(`🗄️  数据库: ${process.env.DATABASE_PATH || 'lottery.db'}`);
});

module.exports = app;
