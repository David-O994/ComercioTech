const express = require('express');
const Cart = require('../models/Cart');
const router = express.Router();

router.get('/carts', async (_req, res) => {
  const carts = await Cart.find().populate('items.productId');
  res.json(carts);
});

router.post('/carts', async (req, res) => {
  const cart = await Cart.create(req.body);
  res.json(cart);
});

router.put('/carts/:id', async (req, res) => {
  const cart = await Cart.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(cart);
});

router.delete('/carts/:id', async (req, res) => {
  await Cart.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
