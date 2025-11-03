const { dbAll, dbGet, dbRun } = require('../utils/db');
const Prize = require('../models/Prize');

/**
 * 奖品服务 - 处理奖品的查询、创建、更新、删除
 */
class PrizeService {
  /**
   * 获取奖品列表
   * @param {boolean} activeOnly - 是否仅返回启用的奖品
   * @returns {Promise<Array<Prize>>}
   */
  async getPrizes(activeOnly = false) {
    let sql = 'SELECT * FROM prizes ORDER BY displayOrder ASC, id ASC';

    if (activeOnly) {
      sql = 'SELECT * FROM prizes WHERE isActive = 1 ORDER BY displayOrder ASC, id ASC';
    }

    const rows = await dbAll(sql);
    return rows.map(row => new Prize(row));
  }

  /**
   * 根据ID获取单个奖品
   * @param {number} id - 奖品ID
   * @returns {Promise<Prize|null>}
   */
  async getPrizeById(id) {
    const row = await dbGet('SELECT * FROM prizes WHERE id = ?', [id]);
    return row ? new Prize(row) : null;
  }

  /**
   * 创建新奖品
   * @param {Object} prizeData - 奖品数据
   * @returns {Promise<Prize>}
   */
  async createPrize(prizeData) {
    // 验证数据
    const validation = Prize.validate(prizeData);
    if (!validation.isValid) {
      throw new Error(validation.errors.join('; '));
    }

    // 插入数据库
    const result = await dbRun(
      `INSERT INTO prizes (name, iconPath, probability, displayOrder, isActive)
       VALUES (?, ?, ?, ?, ?)`,
      [
        prizeData.name,
        prizeData.iconPath,
        prizeData.probability,
        prizeData.displayOrder || 0,
        prizeData.isActive !== undefined ? prizeData.isActive : true
      ]
    );

    return await this.getPrizeById(result.id);
  }

  /**
   * 更新奖品信息
   * @param {number} id - 奖品ID
   * @param {Object} prizeData - 更新的数据
   * @returns {Promise<Prize>}
   */
  async updatePrize(id, prizeData) {
    // 检查奖品是否存在
    const existingPrize = await this.getPrizeById(id);
    if (!existingPrize) {
      throw new Error('奖品不存在');
    }

    // 验证更新数据
    const validation = Prize.validate({ ...existingPrize, ...prizeData });
    if (!validation.isValid) {
      throw new Error(validation.errors.join('; '));
    }

    // 更新数据库
    await dbRun(
      `UPDATE prizes
       SET name = ?, iconPath = ?, probability = ?, displayOrder = ?, isActive = ?
       WHERE id = ?`,
      [
        prizeData.name !== undefined ? prizeData.name : existingPrize.name,
        prizeData.iconPath !== undefined ? prizeData.iconPath : existingPrize.iconPath,
        prizeData.probability !== undefined ? prizeData.probability : existingPrize.probability,
        prizeData.displayOrder !== undefined ? prizeData.displayOrder : existingPrize.displayOrder,
        prizeData.isActive !== undefined ? prizeData.isActive : existingPrize.isActive,
        id
      ]
    );

    return await this.getPrizeById(id);
  }

  /**
   * 删除奖品
   * @param {number} id - 奖品ID
   * @returns {Promise<{success: boolean}>}
   */
  async deletePrize(id) {
    const prize = await this.getPrizeById(id);
    if (!prize) {
      throw new Error('奖品不存在');
    }

    await dbRun('DELETE FROM prizes WHERE id = ?', [id]);
    return { success: true };
  }

  /**
   * 验证所有启用奖品的概率总和是否为100%
   * @returns {Promise<{isValid: boolean, error?: string}>}
   */
  async validateTotalProbability() {
    const prizes = await this.getPrizes(true);
    return Prize.validateTotalProbability(prizes);
  }
}

module.exports = new PrizeService();
