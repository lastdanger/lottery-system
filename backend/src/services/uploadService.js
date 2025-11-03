const path = require('path');
const fs = require('fs').promises;

/**
 * 文件上传服务 - 处理文件验证和保存
 */
class UploadService {
  constructor() {
    this.uploadDir = process.env.UPLOAD_DIR || './uploads';
    this.maxFileSize = 2 * 1024 * 1024; // 2MB
    this.allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  }

  /**
   * 验证文件格式和大小
   * @param {Object} file - multer文件对象
   * @returns {{isValid: boolean, error?: string}}
   */
  validateFile(file) {
    if (!file) {
      return { isValid: false, error: '没有上传文件' };
    }

    // 验证文件大小
    if (file.size > this.maxFileSize) {
      return {
        isValid: false,
        error: `文件大小超过限制(最大${this.maxFileSize / 1024 / 1024}MB)`
      };
    }

    // 验证文件类型
    if (!this.allowedMimeTypes.includes(file.mimetype)) {
      return {
        isValid: false,
        error: '不支持的文件格式,仅支持: JPG, PNG, GIF, WebP'
      };
    }

    return { isValid: true };
  }

  /**
   * 生成唯一的文件名
   * @param {string} originalName - 原始文件名
   * @returns {string} 新文件名
   */
  generateUniqueFileName(originalName) {
    const ext = path.extname(originalName);
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    return `prize-icon-${timestamp}-${random}${ext}`;
  }

  /**
   * 处理文件上传
   * @param {Object} file - multer文件对象
   * @returns {Promise<{filePath: string}>}
   */
  async handleUpload(file) {
    // 验证文件
    const validation = this.validateFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    // 生成新文件名
    const newFileName = this.generateUniqueFileName(file.originalname);
    const filePath = `/uploads/${newFileName}`;

    // multer已经保存了文件,我们只需要返回路径
    // 文件路径在 file.path 中
    return { filePath };
  }

  /**
   * 删除文件
   * @param {string} filePath - 文件路径(如 /uploads/icon.png)
   * @returns {Promise<void>}
   */
  async deleteFile(filePath) {
    if (!filePath || !filePath.startsWith('/uploads/')) {
      return; // 不是上传的文件,跳过删除
    }

    const fullPath = path.join(this.uploadDir, path.basename(filePath));

    try {
      await fs.unlink(fullPath);
    } catch (error) {
      // 文件不存在或已被删除,忽略错误
      console.warn(`删除文件失败: ${fullPath}`, error.message);
    }
  }
}

module.exports = new UploadService();
