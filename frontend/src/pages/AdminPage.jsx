import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getPrizes, createPrize, updatePrize, deletePrize } from '../services/api';
import EditablePrizeTable from '../components/Admin/EditablePrizeTable';

/**
 * 管理后台页面 - 奖品CRUD管理（可编辑表格）
 */
const AdminPage = () => {
  const [prizes, setPrizes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 计算总概率
  const totalProbability = prizes
    .filter(p => p.isActive)
    .reduce((sum, p) => sum + p.probability, 0);

  // 加载奖品列表
  const fetchPrizes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPrizes(false); // 获取所有奖品(包括禁用的)
      setPrizes(data);
    } catch (err) {
      console.error('获取奖品列表失败:', err);
      setError(err.message || '获取奖品列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrizes();
  }, []);

  // 保存编辑
  const handleSave = async (prizeId, prizeData) => {
    try {
      await updatePrize(prizeId, prizeData);
      await fetchPrizes(); // 重新加载列表
      // 不显示alert，直接静默保存
    } catch (error) {
      throw new Error(error.message || '保存失败');
    }
  };

  // 创建新奖品
  const handleCreate = async (prizeData) => {
    try {
      await createPrize(prizeData);
      await fetchPrizes(); // 重新加载列表
    } catch (error) {
      throw new Error(error.message || '创建失败');
    }
  };

  // 删除奖品
  const handleDelete = async (prizeId) => {
    try {
      await deletePrize(prizeId);
      await fetchPrizes(); // 重新加载列表
    } catch (error) {
      throw new Error(error.message || '删除失败');
    }
  };

  // 加载中状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-600 text-xl">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-4 sm:py-6 md:py-8 px-3 sm:px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        {/* 头部 */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">奖品管理后台</h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">直接在表格中编辑奖品信息</p>
          </div>
          <Link
            to="/"
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors text-sm sm:text-base whitespace-nowrap"
          >
            返回抽奖页面
          </Link>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-4 sm:mb-6 bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded-lg text-sm sm:text-base">
            {error}
          </div>
        )}

        {/* 概率警告 */}
        {Math.abs(totalProbability - 100) >= 0.01 && prizes.some(p => p.isActive) && (
          <div className="mb-4 sm:mb-6 bg-yellow-50 border border-yellow-200 text-yellow-800 px-3 sm:px-4 py-2 sm:py-3 rounded-lg text-sm sm:text-base">
            ⚠️ 所有启用奖品的概率总和必须等于 100%，当前为 {totalProbability.toFixed(2)}%
          </div>
        )}

        {/* 可编辑表格 */}
        <EditablePrizeTable
          prizes={prizes}
          onSave={handleSave}
          onCreate={handleCreate}
          onDelete={handleDelete}
          totalProbability={totalProbability}
        />

        {/* 使用提示 */}
        <div className="mt-4 sm:mt-6 bg-blue-50 border border-blue-200 text-blue-800 px-3 sm:px-4 py-2 sm:py-3 rounded-lg">
          <h4 className="font-semibold mb-2 text-sm sm:text-base">💡 使用提示：</h4>
          <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
            <li>点击"编辑"按钮可直接在表格中修改奖品信息</li>
            <li>点击"新增奖品"按钮在表格顶部添加新行</li>
            <li>点击图标可以上传/更换图片（支持 JPG、PNG、GIF、WebP，最大2MB）</li>
            <li>修改后点击"✓ 保存"提交更改，点击"✕ 取消"放弃更改</li>
            <li>所有启用的奖品概率总和必须等于 100%</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
