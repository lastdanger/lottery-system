import { useState } from 'react';
import { uploadIcon } from '../../services/api';

/**
 * 可编辑的奖品表格组件 - 支持 inline editing
 * @param {Array} prizes - 奖品列表
 * @param {Function} onSave - 保存回调 (prizeData) => Promise<void>
 * @param {Function} onCreate - 创建回调 (prizeData) => Promise<void>
 * @param {Function} onDelete - 删除回调 (prizeId) => Promise<void>
 * @param {number} totalProbability - 总概率
 */
const EditablePrizeTable = ({ prizes, onSave, onCreate, onDelete, totalProbability }) => {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [uploading, setUploading] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [imageVersion, setImageVersion] = useState({}); // 用于强制刷新图片
  const [newPrize, setNewPrize] = useState({
    name: '',
    iconPath: '',
    probability: '',
    displayOrder: 0,
    isActive: true
  });

  // 开始编辑
  const handleStartEdit = (prize) => {
    setEditingId(prize.id);
    setEditData({ ...prize });
  };

  // 取消编辑
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditData({});
  };

  // 保存编辑
  const handleSaveEdit = async () => {
    try {
      await onSave(editingId, editData);
      setEditingId(null);
      setEditData({});
    } catch (error) {
      alert(`保存失败: ${error.message}`);
    }
  };

  // 删除奖品
  const handleDelete = async (prize) => {
    // 检查是否是最后一个奖品
    if (prizes.length === 1) {
      if (!window.confirm(`⚠️ 警告：这是最后一个奖品！\n\n删除后抽奖活动将无法进行，用户将看到"活动暂未开始"的提示。\n\n确定要删除吗？`)) {
        return;
      }
    } else {
      if (!window.confirm(`确定要删除奖品 "${prize.name}" 吗？`)) {
        return;
      }
    }

    try {
      await onDelete(prize.id);
    } catch (error) {
      alert(`删除失败: ${error.message}`);
    }
  };

  // 处理图片上传 (编辑模式)
  const handleImageUpload = async (e, prizeId) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('请上传图片文件');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('文件大小不能超过 2MB');
      return;
    }

    setUploading(true);
    try {
      const result = await uploadIcon(file);
      if (prizeId === 'new') {
        setNewPrize(prev => ({ ...prev, iconPath: result.filePath }));
      } else {
        setEditData(prev => ({ ...prev, iconPath: result.filePath }));
      }

      // 更新图片版本，强制刷新
      setImageVersion(prev => ({
        ...prev,
        [prizeId]: Date.now()
      }));

      // 上传成功提示
      const tempDiv = document.createElement('div');
      tempDiv.textContent = '✓ 图片上传成功！';
      tempDiv.style.cssText = 'position:fixed;top:20px;right:20px;background:#10b981;color:white;padding:12px 24px;border-radius:8px;box-shadow:0 4px 6px rgba(0,0,0,0.1);z-index:9999;font-weight:600;';
      document.body.appendChild(tempDiv);
      setTimeout(() => tempDiv.remove(), 2000);
    } catch (error) {
      alert(`上传失败: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  // 添加新奖品
  const handleAddNew = () => {
    setIsAddingNew(true);
    setNewPrize({
      name: '',
      iconPath: '',
      probability: '',
      displayOrder: prizes.length,
      isActive: true
    });
  };

  // 保存新奖品
  const handleSaveNew = async () => {
    if (!newPrize.name || !newPrize.iconPath || !newPrize.probability) {
      alert('请填写完整信息并上传图标');
      return;
    }

    try {
      await onCreate({
        ...newPrize,
        probability: parseFloat(newPrize.probability)
      });
      setIsAddingNew(false);
      setNewPrize({
        name: '',
        iconPath: '',
        probability: '',
        displayOrder: 0,
        isActive: true
      });
    } catch (error) {
      alert(`添加失败: ${error.message}`);
    }
  };

  // 取消添加
  const handleCancelNew = () => {
    setIsAddingNew(false);
    setNewPrize({
      name: '',
      iconPath: '',
      probability: '',
      displayOrder: 0,
      isActive: true
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* 标题和概率总和 */}
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-800">奖品列表</h3>
        <div className="flex items-center gap-4">
          <div className={`text-sm font-medium px-3 py-1 rounded-full
            ${Math.abs(totalProbability - 100) < 0.01
              ? 'bg-green-100 text-green-700'
              : 'bg-red-100 text-red-700'
            }
          `}>
            总概率: {totalProbability.toFixed(2)}%
            {Math.abs(totalProbability - 100) >= 0.01 && ' (需等于100%)'}
          </div>
          <button
            onClick={handleAddNew}
            disabled={isAddingNew}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 transition-colors"
          >
            ➕ 新增奖品
          </button>
        </div>
      </div>

      {/* 表格 */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                图标
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                名称
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                概率 (%)
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">
                显示顺序
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                状态
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-40">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {/* 新增行 */}
            {isAddingNew && (
              <tr className="bg-blue-50">
                {/* 图标 */}
                <td className="px-6 py-4">
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, 'new')}
                      disabled={uploading}
                      className="hidden"
                    />
                    {newPrize.iconPath ? (
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border-2 border-blue-500">
                        <img
                          src={`http://localhost:3000${newPrize.iconPath}${imageVersion['new'] ? `?v=${imageVersion['new']}` : ''}`}
                          alt="预览"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-gray-200 border-2 border-dashed border-gray-400 flex items-center justify-center text-gray-500 text-xs hover:bg-gray-300">
                        {uploading ? '...' : '选择'}
                      </div>
                    )}
                  </label>
                </td>

                {/* 名称 */}
                <td className="px-6 py-4">
                  <input
                    type="text"
                    value={newPrize.name}
                    onChange={(e) => setNewPrize(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="奖品名称"
                    className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </td>

                {/* 概率 */}
                <td className="px-6 py-4">
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="100"
                    value={newPrize.probability}
                    onChange={(e) => setNewPrize(prev => ({ ...prev, probability: e.target.value }))}
                    placeholder="5"
                    className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </td>

                {/* 显示顺序 */}
                <td className="px-6 py-4">
                  <input
                    type="number"
                    min="0"
                    value={newPrize.displayOrder}
                    onChange={(e) => setNewPrize(prev => ({ ...prev, displayOrder: parseInt(e.target.value) || 0 }))}
                    className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </td>

                {/* 状态 */}
                <td className="px-6 py-4">
                  <input
                    type="checkbox"
                    checked={newPrize.isActive}
                    onChange={(e) => setNewPrize(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  />
                </td>

                {/* 操作 */}
                <td className="px-6 py-4 text-right space-x-2">
                  <button
                    onClick={handleSaveNew}
                    className="text-green-600 hover:text-green-900 font-medium"
                  >
                    ✓ 保存
                  </button>
                  <button
                    onClick={handleCancelNew}
                    className="text-gray-600 hover:text-gray-900 font-medium"
                  >
                    ✕ 取消
                  </button>
                </td>
              </tr>
            )}

            {/* 奖品列表 */}
            {prizes.length === 0 && !isAddingNew ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                  暂无奖品，点击"新增奖品"添加
                </td>
              </tr>
            ) : (
              prizes.map((prize) => {
                const isEditing = editingId === prize.id;
                const data = isEditing ? editData : prize;

                return (
                  <tr key={prize.id} className={isEditing ? 'bg-yellow-50' : 'hover:bg-gray-50'}>
                    {/* 图标 */}
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <div className="flex flex-col gap-1">
                          <label className="cursor-pointer">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, prize.id)}
                              disabled={uploading}
                              className="hidden"
                            />
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border-2 border-yellow-500 relative group">
                              <img
                                src={`http://localhost:3000${data.iconPath}${imageVersion[prize.id] ? `?v=${imageVersion[prize.id]}` : ''}`}
                                alt={data.name}
                                className="w-full h-full object-contain"
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs transition-opacity">
                                {uploading ? '...' : '更换'}
                              </div>
                            </div>
                          </label>
                          <label className="cursor-pointer">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, prize.id)}
                              disabled={uploading}
                              className="hidden"
                            />
                            <span className="text-xs text-blue-600 hover:text-blue-800 hover:underline">
                              {uploading ? '上传中...' : '📷 更换'}
                            </span>
                          </label>
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                          <img
                            src={`http://localhost:3000${prize.iconPath}`}
                            alt={prize.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                    </td>

                    {/* 名称 */}
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input
                          type="text"
                          value={data.name}
                          onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <div className="text-sm font-medium text-gray-900">{prize.name}</div>
                      )}
                    </td>

                    {/* 概率 */}
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          max="100"
                          value={data.probability}
                          onChange={(e) => setEditData(prev => ({ ...prev, probability: parseFloat(e.target.value) }))}
                          className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <div className="text-sm text-gray-900">{prize.probability}%</div>
                      )}
                    </td>

                    {/* 显示顺序 */}
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input
                          type="number"
                          min="0"
                          value={data.displayOrder}
                          onChange={(e) => setEditData(prev => ({ ...prev, displayOrder: parseInt(e.target.value) || 0 }))}
                          className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <div className="text-sm text-gray-900">{prize.displayOrder}</div>
                      )}
                    </td>

                    {/* 状态 */}
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input
                          type="checkbox"
                          checked={data.isActive}
                          onChange={(e) => setEditData(prev => ({ ...prev, isActive: e.target.checked }))}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full
                          ${prize.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                          }
                        `}>
                          {prize.isActive ? '启用' : '禁用'}
                        </span>
                      )}
                    </td>

                    {/* 操作 */}
                    <td className="px-6 py-4 text-right space-x-2">
                      {isEditing ? (
                        <>
                          <button
                            onClick={handleSaveEdit}
                            className="text-green-600 hover:text-green-900 font-medium"
                          >
                            ✓ 保存
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="text-gray-600 hover:text-gray-900 font-medium"
                          >
                            ✕ 取消
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleStartEdit(prize)}
                            className="text-blue-600 hover:text-blue-900 font-medium"
                          >
                            编辑
                          </button>
                          <button
                            onClick={() => handleDelete(prize)}
                            className="text-red-600 hover:text-red-900 font-medium"
                          >
                            删除
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EditablePrizeTable;
