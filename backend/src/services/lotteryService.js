const { dbAll } = require('../utils/db');

/**
 * 抽奖服务 - 实现加权随机算法
 */
class LotteryService {
  /**
   * 执行抽奖,返回中奖奖品
   * @returns {Promise<{prizeId: number, prizeName: string, iconPath: string}>}
   */
  async draw() {
    // 1. 获取所有启用的奖品
    const prizes = await dbAll(
      'SELECT id, name, iconPath, probability FROM prizes WHERE isActive = 1'
    );

    if (!prizes || prizes.length === 0) {
      throw new Error('没有可用的奖品');
    }

    // 2. 验证总概率
    const totalProbability = prizes.reduce((sum, p) => sum + p.probability, 0);
    if (Math.abs(totalProbability - 100) > 0.01) {
      throw new Error(`奖品概率配置错误: 总和为${totalProbability.toFixed(2)}%,必须等于100%`);
    }

    // 3. 加权随机算法
    const random = Math.random() * 100; // 0-100之间的随机数
    let cumulativeProbability = 0;

    for (const prize of prizes) {
      cumulativeProbability += prize.probability;
      if (random <= cumulativeProbability) {
        return {
          prizeId: prize.id,
          prizeName: prize.name,
          iconPath: prize.iconPath
        };
      }
    }

    // 兜底:返回最后一个奖品(理论上不应该执行到这里)
    const lastPrize = prizes[prizes.length - 1];
    return {
      prizeId: lastPrize.id,
      prizeName: lastPrize.name,
      iconPath: lastPrize.iconPath
    };
  }
}

module.exports = new LotteryService();
