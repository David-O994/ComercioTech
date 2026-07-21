const express = require('express');
const Order = require('../models/Order');
const router = express.Router();

const auth = require('../middleware/auth');

router.get('/orders', async (req, res) => {
  const filter = req.query.userId ? { userId: req.query.userId } : {};
  const orders = await Order.find(filter).populate('items.productId');
  res.json(orders);
});

router.post('/orders', auth, async (req, res) => {
  const order = await Order.create(req.body);
  res.json(order);
});

router.put('/orders/:id', auth, async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(order);
});

router.delete('/orders/:id', auth, async (req, res) => {
  await Order.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
