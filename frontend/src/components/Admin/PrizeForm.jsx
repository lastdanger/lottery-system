import { useState, useEffect } from 'react';
import ImageUpload from './ImageUpload';

/**
 * 奖品表单组件 - 用于添加和编辑奖品
 * @param {Object} prize - 编辑时传入的奖品对象(null表示新增)
 * @param {Function} onSubmit - 提交回调 (prizeData) => Promise<void>
 * @param {Function} onCancel - 取消回调
 */
const PrizeForm = ({ prize, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    iconPath: '',
    probability: '',
    displayOrder: 0,
    isActive: true
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // 编辑模式：填充表单数据
  useEffect(() => {
    if (prize) {
      setFormData({
        name: prize.name || '',
        iconPath: prize.iconPath || '',
        probability: prize.probability?.toString() || '',
        displayOrder: prize.displayOrder || 0,
        isActive: prize.isActive !== undefined ? prize.isActive : true
      });
    }
  }, [prize]);

  // 表单验证
  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = '奖品名称不能为空';
    } else if (formData.name.length > 50) {
      newErrors.name = '奖品名称不能超过50个字符';
    }

    if (!formData.iconPath) {
      newErrors.iconPath = '请上传奖品图标';
    }

    const prob = parseFloat(formData.probability);
    if (!formData.probability) {
      newErrors.probability = '概率不能为空';
    } else if (isNaN(prob)) {
      newErrors.probability = '概率必须是数字';
    } else if (prob < 0.01 || prob > 100) {
      newErrors.probability = '概率必须在 0.01-100 之间';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 处理提交
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        ...formData,
        probability: parseFloat(formData.probability)
      });

      // 成功后重置表单(仅新增模式)
      if (!prize) {
        setFormData({
          name: '',
          iconPath: '',
          probability: '',
          displayOrder: 0,
          isActive: true
        });
      }
    } catch (error) {
      console.error('提交失败:', error);
      setErrors({ submit: error.message || '提交失败，请重试' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md space-y-4">
      <h3 className="text-xl font-bold text-gray-800 mb-4">
        {prize ? '编辑奖品' : '添加新奖品'}
      </h3>

      {/* 奖品名称 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          奖品名称 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2
            ${errors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
          `}
          placeholder="例如：一等奖"
        />
        {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
      </div>

      {/* 奖品图标 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          奖品图标 <span className="text-red-500">*</span>
        </label>
        <ImageUpload
          value={formData.iconPath}
          onChange={(filePath) => setFormData({ ...formData, iconPath: filePath })}
        />
        {errors.iconPath && <p className="text-sm text-red-600 mt-1">{errors.iconPath}</p>}
      </div>

      {/* 中奖概率 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          中奖概率 (%) <span className="text-red-500">*</span>
        </label>
        <input
          type="number"
          step="0.01"
          min="0.01"
          max="100"
          value={formData.probability}
          onChange={(e) => setFormData({ ...formData, probability: e.target.value })}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2
            ${errors.probability ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'}
          `}
          placeholder="例如：5"
        />
        {errors.probability && <p className="text-sm text-red-600 mt-1">{errors.probability}</p>}
        <p className="text-xs text-gray-500 mt-1">输入0.01-100之间的数字</p>
      </div>

      {/* 显示顺序 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          显示顺序
        </label>
        <input
          type="number"
          min="0"
          value={formData.displayOrder}
          onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="0"
        />
        <p className="text-xs text-gray-500 mt-1">数字越小越靠前</p>
      </div>

      {/* 是否启用 */}
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isActive"
          checked={formData.isActive}
          onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
        />
        <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
          启用此奖品
        </label>
      </div>

      {/* 提交错误 */}
      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {errors.submit}
        </div>
      )}

      {/* 按钮组 */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors
            ${submitting
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-500 text-white hover:bg-blue-600'
            }
          `}
        >
          {submitting ? '提交中...' : prize ? '保存更改' : '添加奖品'}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
        )}
      </div>
    </form>
  );
};

export default PrizeForm;
