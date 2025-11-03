/**
 * 奖品列表组件 - 显示所有奖品的表格
 * @param {Array} prizes - 奖品列表
 * @param {Function} onEdit - 编辑奖品回调 (prize) => void
 * @param {Function} onDelete - 删除奖品回调 (prizeId) => Promise<void>
 * @param {number} totalProbability - 总概率
 */
const PrizeList = ({ prizes, onEdit, onDelete, totalProbability }) => {
  const handleDelete = async (prize) => {
    if (!window.confirm(`确定要删除奖品 "${prize.name}" 吗？`)) {
      return;
    }

    try {
      await onDelete(prize.id);
    } catch (error) {
      alert(`删除失败: ${error.message}`);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {/* 标题和概率总和 */}
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h3 className="text-xl font-bold text-gray-800">奖品列表</h3>
        <div className={`text-sm font-medium px-3 py-1 rounded-full
          ${Math.abs(totalProbability - 100) < 0.01
            ? 'bg-green-100 text-green-700'
            : 'bg-red-100 text-red-700'
          }
        `}>
          总概率: {totalProbability.toFixed(2)}%
          {Math.abs(totalProbability - 100) >= 0.01 && ' (需等于100%)'}
        </div>
      </div>

      {/* 表格 */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                图标
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                名称
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                概率
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                显示顺序
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {prizes.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                  暂无奖品，请添加新奖品
                </td>
              </tr>
            ) : (
              prizes.map((prize) => (
                <tr key={prize.id} className="hover:bg-gray-50">
                  {/* 图标 */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                      <img
                        src={`http://localhost:3000${prize.iconPath}`}
                        alt={prize.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </td>

                  {/* 名称 */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{prize.name}</div>
                  </td>

                  {/* 概率 */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{prize.probability}%</div>
                  </td>

                  {/* 显示顺序 */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{prize.displayOrder}</div>
                  </td>

                  {/* 状态 */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full
                      ${prize.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                      }
                    `}>
                      {prize.isActive ? '启用' : '禁用'}
                    </span>
                  </td>

                  {/* 操作按钮 */}
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => onEdit(prize)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      编辑
                    </button>
                    <button
                      onClick={() => handleDelete(prize)}
                      className="text-red-600 hover:text-red-900"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PrizeList;
