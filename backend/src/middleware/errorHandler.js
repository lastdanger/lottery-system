// 全局错误处理中间件

const errorHandler = (err, req, res, next) => {
  console.error('❌ 错误:', err);

  // Multer文件上传错误
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      error: '文件过大',
      message: '文件大小超过2MB限制'
    });
  }

  if (err.message === '仅支持PNG、JPEG、WebP格式') {
    return res.status(400).json({
      error: '格式不支持',
      message: err.message
    });
  }

  // 数据库错误
  if (err.code === 'SQLITE_CONSTRAINT') {
    return res.status(400).json({
      error: '数据约束违反',
      message: '数据不符合约束条件'
    });
  }

  // 默认错误响应
  res.status(err.status || 500).json({
    error: err.name || '服务器错误',
    message: err.message || '发生未知错误'
  });
};

module.exports = errorHandler;
