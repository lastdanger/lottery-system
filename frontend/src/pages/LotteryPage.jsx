import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Wheel from '../components/Wheel/Wheel';
import ResultModal from '../components/ResultModal/ResultModal';
import { getPrizes, drawLottery } from '../services/api';

/**
 * 抽奖页面 - 主页面,集成转盘和结果弹窗
 *
 * 功能:
 * - 展示可交互的抽奖转盘
 * - 调用后端API执行抽奖
 * - 显示中奖结果弹窗
 * - 响应式设计适配移动端/平板/PC
 * - 错误处理和空状态展示
 *
 * 状态管理:
 * @state {Array} prizes - 启用的奖品列表
 * @state {boolean} isSpinning - 转盘是否正在旋转
 * @state {Object} currentPrize - 当前中奖的奖品对象
 * @state {number} targetPrizeId - 目标奖品ID(传递给转盘组件)
 * @state {boolean} showResult - 是否显示结果弹窗
 * @state {boolean} loading - 页面加载状态
 * @state {string} error - 错误信息
 */
const LotteryPage = () => {
  const [prizes, setPrizes] = useState([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentPrize, setCurrentPrize] = useState(null);
  const [targetPrizeId, setTargetPrizeId] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 页面加载时获取奖品列表
  useEffect(() => {
    fetchPrizes();
  }, []);

  /**
   * 获取奖品列表(仅启用的奖品)
   * 在页面首次加载时调用,获取所有isActive=1的奖品
   *
   * @async
   * @throws {Error} 网络错误或API错误
   */
  const fetchPrizes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getPrizes(true); // activeOnly = true
      setPrizes(data);
    } catch (err) {
      console.error('获取奖品列表失败:', err);
      setError(err.message || '获取奖品列表失败');
    } finally {
      setLoading(false);
    }
  };

  /**
   * 处理"开始抽奖"按钮点击
   * 调用后端抽奖API,获取中奖结果并触发转盘旋转动画
   *
   * 流程:
   * 1. 防止重复点击(如果正在旋转则直接返回)
   * 2. 调用drawLottery API执行后端加权随机算法
   * 3. 将中奖奖品ID传递给Wheel组件触发旋转
   * 4. 错误时重置isSpinning状态并显示错误信息
   *
   * @async
   */
  const handleStartDraw = async () => {
    if (isSpinning) return;

    try {
      setIsSpinning(true);
      setError(null);

      // 调用抽奖API
      const result = await drawLottery();

      // 设置目标奖品,触发转盘旋转
      setCurrentPrize(result);
      setTargetPrizeId(result.prizeId);
    } catch (err) {
      console.error('抽奖失败:', err);
      setError(err.message || '抽奖失败,请重试');
      setIsSpinning(false);
    }
  };

  /**
   * 转盘旋转完成回调
   * 由Wheel组件的onAnimationComplete事件触发
   * 重置旋转状态并显示结果弹窗
   */
  const handleSpinComplete = () => {
    setIsSpinning(false);
    setShowResult(true);
  };

  /**
   * 关闭结果弹窗
   * 清空当前中奖信息,允许用户再次抽奖
   */
  const handleCloseResult = () => {
    setShowResult(false);
    setCurrentPrize(null);
    setTargetPrizeId(null);
  };

  // 加载中状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="text-white text-2xl font-bold">加载中...</div>
      </div>
    );
  }

  // 错误状态
  if (error && prizes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 shadow-2xl">
          <p className="text-red-600 text-xl font-semibold mb-4">❌ {error}</p>
          <button
            onClick={fetchPrizes}
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-400 via-pink-500 to-red-500 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8">
      {/* 管理后台按钮 - 右上角固定 */}
      <Link
        to="/admin"
        className="fixed top-3 right-3 sm:top-6 sm:right-6 px-3 py-2 sm:px-6 sm:py-3 text-sm sm:text-base bg-white text-purple-600 rounded-lg font-semibold shadow-lg hover:bg-purple-50 hover:scale-105 transition-all duration-300 z-50"
      >
        <span className="hidden sm:inline">⚙️ 管理后台</span>
        <span className="sm:hidden">⚙️</span>
      </Link>

      {/* 主容器 - 限制最大宽度 */}
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
        {/* 标题 */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6 md:mb-8 drop-shadow-lg text-center px-4">
          🎰 幸运大转盘
        </h1>

        {/* 转盘容器 */}
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-8 w-full">
        {prizes.length > 0 ? (
          <Wheel
            prizes={prizes}
            isSpinning={isSpinning}
            targetPrizeId={targetPrizeId}
            onSpinComplete={handleSpinComplete}
          />
        ) : (
          <div className="w-full max-w-[400px] mx-auto h-[300px] sm:h-[400px] flex flex-col items-center justify-center text-gray-500 space-y-4">
            <svg className="w-24 h-24 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <div className="text-center">
              <p className="text-lg sm:text-xl font-semibold text-gray-700 mb-2">活动暂未开始</p>
              <p className="text-sm sm:text-base text-gray-500">管理员正在配置奖品，请稍候...</p>
            </div>
          </div>
        )}
      </div>

        {/* 开始抽奖按钮 */}
        <button
          onClick={handleStartDraw}
          disabled={isSpinning || prizes.length === 0}
          className={`
            px-8 sm:px-10 md:px-12 py-3 sm:py-4 rounded-full text-white text-lg sm:text-xl md:text-2xl font-bold
            shadow-2xl transform transition-all duration-300 w-auto
            ${isSpinning || prizes.length === 0
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 hover:scale-110 active:scale-95'
            }
          `}
        >
          {isSpinning ? '抽奖中...' : '开始抽奖'}
        </button>

        {/* 错误提示 */}
        {error && (
          <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded-lg text-sm sm:text-base text-center w-full">
            {error}
          </div>
        )}
      </div>

      {/* 结果弹窗 */}
      <ResultModal
        isOpen={showResult}
        prize={currentPrize}
        onClose={handleCloseResult}
      />
    </div>
  );
};

export default LotteryPage;
