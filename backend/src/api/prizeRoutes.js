const express = require('express');
const router = express.Router();
const prizeService = require('../services/prizeService');

/**
 * GET /api/prizes
 * 获取奖品列表
 *
 * 查询参数:
 * - active: 'true' | 'false' - 是否仅返回启用的奖品
 *
 * 响应示例:
 * [
 *   {
 *     "id": 1,
 *     "name": "一等奖",
 *     "iconPath": "/uploads/first-prize.png",
 *     "probability": 5,
 *     "displayOrder": 0,
 *     "isActive": true,
 *     "createdAt": "2025-01-01T00:00:00.000Z",
 *     "updatedAt": "2025-01-01T00:00:00.000Z"
 *   }
 * ]
 */
router.get('/', async (req, res, next) => {
  try {
    const activeOnly = req.query.active === 'true';
    const prizes = await prizeService.getPrizes(activeOnly);
    res.json(prizes);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/prizes/:id
 * 获取单个奖品详情
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: '无效的奖品ID' });
    }

    const prize = await prizeService.getPrizeById(id);
    if (!prize) {
      return res.status(404).json({ error: '奖品不存在' });
    }

    res.json(prize);
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/prizes
 * 创建新奖品
 *
 * 请求体示例:
 * {
 *   "name": "特等奖",
 *   "iconPath": "/uploads/special-prize.png",
 *   "probability": 1.5,
 *   "displayOrder": 0,
 *   "isActive": true
 * }
 */
router.post('/', async (req, res, next) => {
  try {
    const prize = await prizeService.createPrize(req.body);
    res.status(201).json(prize);
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/prizes/:id
 * 更新奖品信息
 *
 * 请求体示例(部分更新):
 * {
 *   "probability": 10,
 *   "isActive": false
 * }
 */
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: '无效的奖品ID' });
    }

    const prize = await prizeService.updatePrize(id, req.body);
    res.json(prize);
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/prizes/:id
 * 删除奖品
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ error: '无效的奖品ID' });
    }

    const result = await prizeService.deletePrize(id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
