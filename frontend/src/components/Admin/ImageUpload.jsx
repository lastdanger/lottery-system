import { useState } from 'react';
import { uploadIcon } from '../../services/api';

/**
 * 图片上传组件
 * @param {string} value - 当前图片路径
 * @param {Function} onChange - 上传成功后的回调 (filePath) => void
 */
const ImageUpload = ({ value, onChange }) => {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(value);
  const [error, setError] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      setError('请上传图片文件');
      return;
    }

    // 验证文件大小 (2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('文件大小不能超过 2MB');
      return;
    }

    setError(null);
    setUploading(true);

    try {
      // 本地预览
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result);
      reader.readAsDataURL(file);

      // 上传到服务器
      const result = await uploadIcon(file);
      onChange(result.filePath);
    } catch (err) {
      console.error('上传失败:', err);
      setError(err.message || '上传失败，请重试');
      setPreview(value); // 恢复原始值
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      {/* 预览区域 */}
      <div className="flex items-center gap-4">
        {preview && (
          <div className="w-24 h-24 border-2 border-gray-300 rounded-lg overflow-hidden bg-gray-50">
            <img
              src={preview.startsWith('/') ? `http://localhost:3000${preview}` : preview}
              alt="预览"
              className="w-full h-full object-contain"
            />
          </div>
        )}

        {/* 上传按钮 */}
        <label className="cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={uploading}
            className="hidden"
          />
          <span className={`
            inline-block px-4 py-2 rounded-lg font-medium transition-colors
            ${uploading
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-500 text-white hover:bg-blue-600'
            }
          `}>
            {uploading ? '上传中...' : preview ? '更换图片' : '选择图片'}
          </span>
        </label>
      </div>

      {/* 错误提示 */}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {/* 提示文字 */}
      <p className="text-xs text-gray-500">
        支持 JPG、PNG、GIF、WebP 格式，文件大小不超过 2MB
      </p>
    </div>
  );
};

export default ImageUpload;
