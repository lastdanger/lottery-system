import { motion, AnimatePresence } from 'framer-motion';

/**
 * 结果弹窗组件 - 显示抽奖结果
 *
 * @param {boolean} isOpen - 是否显示弹窗
 * @param {Object} prize - 中奖奖品 {prizeName, iconPath}
 * @param {Function} onClose - 关闭回调
 */
const ResultModal = ({ isOpen, prize, onClose }) => {
  if (!prize) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 遮罩层 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={onClose}
          />

          {/* 弹窗内容 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.5, y: -50 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl shadow-2xl p-8 w-[90%] max-w-md"
          >
            {/* 标题 */}
            <h2 className="text-3xl font-bold text-center mb-6 text-gray-800">
              🎉 恭喜中奖!
            </h2>

            {/* 奖品图标 */}
            <div className="flex justify-center mb-6">
              <div className="w-32 h-32 bg-gradient-to-br from-yellow-200 to-yellow-400 rounded-full flex items-center justify-center shadow-lg">
                {prize.iconPath ? (
                  <img
                    src={prize.iconPath}
                    alt={prize.prizeName}
                    className="w-20 h-20 object-contain"
                  />
                ) : (
                  <span className="text-6xl">🎁</span>
                )}
              </div>
            </div>

            {/* 奖品名称 */}
            <p className="text-2xl font-semibold text-center mb-8 text-gray-700">
              {prize.prizeName}
            </p>

            {/* 关闭按钮 */}
            <button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 rounded-lg font-semibold text-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              确定
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ResultModal;
