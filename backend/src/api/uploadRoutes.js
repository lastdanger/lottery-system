const express = require('express');
const router = express.Router();
const uploadMiddleware = require('../middleware/upload');
const uploadService = require('../services/uploadService');

/**
 * POST /api/upload
 * 上传奖品图标
 *
 * 请求: multipart/form-data
 * - icon: 图片文件(最大2MB, 支持JPG/PNG/GIF/WebP)
 *
 * 响应示例:
 * {
 *   "filePath": "/uploads/prize-icon-1234567890-1234.png"
 * }
 */
router.post('/', uploadMiddleware.single('icon'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '请上传图片文件' });
    }

    const result = await uploadService.handleUpload(req.file);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
