// Prize数据模型和验证规则

class Prize {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.iconPath = data.iconPath;
    this.probability = data.probability;
    this.displayOrder = data.displayOrder || 0;
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  // 验证规则
  static validate(data) {
    const errors = [];

    // 验证名称
    if (!data.name || data.name.trim().length === 0) {
      errors.push('奖品名称不能为空');
    } else if (data.name.length > 50) {
      errors.push('奖品名称不能超过50个字符');
    }

    // 验证概率
    if (data.probability === undefined || data.probability === null) {
      errors.push('概率不能为空');
    } else if (typeof data.probability !== 'number') {
      errors.push('概率必须是数字');
    } else if (data.probability < 0.01 || data.probability > 100) {
      errors.push('概率必须在0.01-100之间');
    }

    // 验证displayOrder
    if (data.displayOrder !== undefined && data.displayOrder < 0) {
      errors.push('显示顺序不能为负数');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // 验证所有奖品的概率之和
  static validateTotalProbability(prizes) {
    const total = prizes
      .filter(p => p.isActive)
      .reduce((sum, p) => sum + p.probability, 0);

    const diff = Math.abs(total - 100);

    if (diff > 0.01) {
      return {
        isValid: false,
        error: `所有奖品概率之和为${total.toFixed(2)}%,必须等于100%`
      };
    }

    return { isValid: true };
  }
}

module.exports = Prize;
