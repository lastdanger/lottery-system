const cors = require('cors');

// CORS配置
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? 'http://intranet.company.com' // 生产环境域名
    : 'http://localhost:5173', // 开发环境Vite默认端口
  credentials: true,
  optionsSuccessStatus: 200
};

module.exports = cors(corsOptions);
