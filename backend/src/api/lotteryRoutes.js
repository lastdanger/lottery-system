const express = require('express');
const router = express.Router();
const lotteryService = require('../services/lotteryService');

/**
 * POST /api/lottery/draw
 * 执行抽奖
 *
 * 响应示例:
 * {
 *   "prizeId": 1,
 *   "prizeName": "一等奖",
 *   "iconPath": "/uploads/first-prize.png"
 * }
 */
router.post('/draw', async (req, res, next) => {
  try {
    const result = await lotteryService.draw();
    res.json(result);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
