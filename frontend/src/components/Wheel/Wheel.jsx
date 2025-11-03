import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * 转盘组件 - 使用Canvas绘制扇形,支持旋转动画
 *
 * @param {Array} prizes - 奖品列表 [{id, name, probability, iconPath}]
 * @param {boolean} isSpinning - 是否正在旋转
 * @param {number} targetPrizeId - 目标奖品ID(用于旋转到指定位置)
 * @param {Function} onSpinComplete - 旋转完成回调
 */
const Wheel = ({ prizes = [], isSpinning = false, targetPrizeId = null, onSpinComplete }) => {
  const canvasRef = useRef(null);
  const [currentRotation, setCurrentRotation] = useState(0);
  const [canvasSize, setCanvasSize] = useState(400);

  // 颜色列表 - 用于扇形背景
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];

  /**
   * 响应式Canvas尺寸调整
   * 根据屏幕宽度动态调整转盘大小:
   * - 移动端(< 640px): 320px 或屏幕宽度-80px
   * - 平板(640-1024px): 360px
   * - PC(> 1024px): 400px
   */
  useEffect(() => {
    const updateCanvasSize = () => {
      const width = window.innerWidth;
      if (width < 640) {
        // 移动端
        setCanvasSize(Math.min(width - 80, 320));
      } else if (width < 1024) {
        // 平板
        setCanvasSize(360);
      } else {
        // PC
        setCanvasSize(400);
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, []);

  /**
   * 绘制转盘扇形和文字
   * 使用Canvas 2D API绘制彩色扇形转盘:
   * 1. 根据奖品概率计算每个扇形的角度
   * 2. 循环使用8种预设颜色
   * 3. 动态调整字体大小适配小扇形
   * 4. 文本过长时自动截断
   */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prizes.length === 0) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvasSize / 2;
    const centerY = canvasSize / 2;
    const radius = Math.min(centerX, centerY) - 10;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let startAngle = -Math.PI / 2; // 从12点钟方向开始

    prizes.forEach((prize, index) => {
      // 根据概率计算扇形角度
      const angle = (prize.probability / 100) * 2 * Math.PI;
      const endAngle = startAngle + angle;

      // 绘制扇形
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      // 填充颜色
      ctx.fillStyle = colors[index % colors.length];
      ctx.fill();

      // 绘制边框
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 绘制文字 - 动态调整字体大小、文本和方向
      const textAngle = startAngle + angle / 2;
      const angleDegrees = (angle * 180) / Math.PI; // 转换为角度

      // 根据扇形角度动态计算字体大小
      let fontSize = 16;
      if (angleDegrees < 20) {
        fontSize = 10; // 非常小的扇形
      } else if (angleDegrees < 30) {
        fontSize = 12; // 较小的扇形
      } else if (angleDegrees < 45) {
        fontSize = 14; // 中等扇形
      }

      // 对于极小的扇形(< 15度)，使用切向显示（沿着圆弧）
      // 对于正常扇形，使用径向显示（从圆心向外）
      const isVerySmall = angleDegrees < 15;

      let textX, textY;
      if (isVerySmall) {
        // 极小扇形：文字靠外侧显示
        textX = centerX + (radius * 0.85) * Math.cos(textAngle);
        textY = centerY + (radius * 0.85) * Math.sin(textAngle);
      } else {
        // 正常扇形：文字在中间位置
        textX = centerX + (radius * 0.7) * Math.cos(textAngle);
        textY = centerY + (radius * 0.7) * Math.sin(textAngle);
      }

      ctx.save();
      ctx.translate(textX, textY);

      // 切换文字旋转方向
      if (isVerySmall) {
        // 极小扇形：沿着圆弧切线方向（水平于圆弧）
        ctx.rotate(textAngle);
      } else {
        // 正常扇形：沿着径向（垂直于圆弧）
        ctx.rotate(textAngle + Math.PI / 2);
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `bold ${fontSize}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // 计算文本宽度，如果太长则截断
      let displayText = prize.name;
      const maxWidth = isVerySmall ? radius * 0.25 : radius * 0.35; // 极小扇形更严格的宽度限制
      let textWidth = ctx.measureText(displayText).width;

      if (textWidth > maxWidth) {
        // 文本太长，需要截断
        while (textWidth > maxWidth && displayText.length > 1) {
          displayText = displayText.slice(0, -1);
          textWidth = ctx.measureText(displayText + '...').width;
        }
        displayText = displayText + '...';
      }

      ctx.fillText(displayText, 0, 0);
      ctx.restore();

      startAngle = endAngle;
    });

    // 绘制中心圆
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 3;
    ctx.stroke();
  }, [prizes, canvasSize]);

  /**
   * 处理旋转动画 - 精确指针对齐算法
   *
   * 核心逻辑:
   * 1. 计算目标奖品在转盘上的初始角度位置
   * 2. 考虑转盘当前已旋转的角度
   * 3. 计算需要额外旋转的角度来对准12点钟方向的指针
   * 4. 添加3-5圈的完整旋转增强视觉效果
   * 5. 使用Framer Motion的cubic-bezier缓动实现平滑动画
   *
   * 关键修复: 只在isSpinning从false变为true时才计算新的旋转
   * 避免在动画完成时setRotation触发useEffect导致重复计算
   */
  useEffect(() => {
    if (!isSpinning || targetPrizeId === null) {
      return;
    }

    // 计算目标奖品在转盘上的角度位置
    let accumulatedAngle = 0;
    let prizeAngle = 0;
    let targetPrizeIndex = -1;

    for (let i = 0; i < prizes.length; i++) {
      const prize = prizes[i];
      const angle = (prize.probability / 100) * 360;

      if (prize.id === targetPrizeId) {
        // 奖品中心角度 = 已累积角度 + 当前扇形角度的一半
        prizeAngle = accumulatedAngle + angle / 2;
        targetPrizeIndex = i;
        break;
      }

      accumulatedAngle += angle;
    }

    // 转盘从-90度(12点钟)开始绘制，所以实际角度需要减去90度
    // 转换为0-360度范围
    const actualPrizeAngle = (prizeAngle - 90 + 360) % 360;

    // 指针在12点钟方向，对应270度（或-90度）
    const pointerAngle = 270;

    // 关键：考虑转盘当前已经旋转的角度！
    // 奖品当前的实际位置 = 初始位置 + 已旋转角度
    const currentPrizePosition = (actualPrizeAngle + currentRotation) % 360;

    // 计算需要再旋转多少度，才能让奖品对准指针
    let adjustAngle = pointerAngle - currentPrizePosition;
    if (adjustAngle < 0) adjustAngle += 360; // 确保为正数

    const minRotations = 3; // 最少旋转3圈
    const randomExtra = Math.random() * 2; // 随机增加0-2圈
    const totalRotations = minRotations + randomExtra;

    // 最终旋转角度 = 完整圈数 + 需要调整的角度
    // 注意: adjustAngle已经包含了最后一圈的部分角度，所以totalRotations要取整
    const finalRotation = 360 * Math.floor(totalRotations) + adjustAngle;

    // 新的目标旋转角度 = 当前角度 + 需要旋转的角度
    const newRotation = currentRotation + finalRotation;

    setCurrentRotation(newRotation);
  }, [isSpinning, targetPrizeId, prizes]);

  return (
    <div className="relative flex items-center justify-center pt-20">
      {/* 优化版指针 - 在转盘上方外侧 */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 z-10 flex flex-col items-center">
        {/* 装饰圆环 */}
        <div className="relative w-10 h-10 mb-1">
          {/* 外圈金色光环 */}
          <div className="absolute inset-0 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full animate-pulse"
               style={{ boxShadow: '0 0 20px rgba(251, 191, 36, 0.5)' }} />
          {/* 内圈白色 */}
          <div className="absolute inset-1 bg-white rounded-full" />
          {/* 中心红色宝石 */}
          <div className="absolute inset-2 bg-gradient-to-br from-red-500 to-red-700 rounded-full"
               style={{ boxShadow: '0 2px 8px rgba(239, 68, 68, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.3)' }} />
        </div>

        {/* 指针主体 - 指向下方 */}
        <div className="relative">
          {/* 主指针 - 倒三角形 */}
          <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-t-[45px] border-t-red-600"
               style={{
                 filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2)) drop-shadow(0 0 8px rgba(220, 38, 38, 0.3))'
               }} />
          {/* 高光效果 */}
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1 h-6 bg-gradient-to-b from-white to-transparent opacity-40 rounded-full" />
        </div>
      </div>

      {/* 转盘容器 - 添加外围发光效果 */}
      <div className={`rounded-full ${isSpinning ? 'ring-4 ring-yellow-400 ring-opacity-60 shadow-2xl shadow-yellow-400' : ''} transition-all duration-300`}>
        {/* 转盘 */}
        <motion.div
          animate={{ rotate: currentRotation }}
          transition={{
            duration: isSpinning ? 4 : 0,
            ease: [0.25, 0.1, 0.25, 1], // 自定义cubic-bezier: 先加速，然后匀速，最后减速
            type: 'tween'
          }}
          onAnimationComplete={() => {
            if (isSpinning) {
              // 规范化角度到 0-360 范围，避免角度值无限增大
              setCurrentRotation(prev => prev % 360);
              onSpinComplete?.();
            }
          }}
        >
          <canvas
            ref={canvasRef}
            width={canvasSize}
            height={canvasSize}
            className="drop-shadow-2xl rounded-full"
          />
        </motion.div>
      </div>
    </div>
  );
};

export default Wheel;
