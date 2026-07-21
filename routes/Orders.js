const express = require('express');
const Order = require('../models/Order');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('../middleware/auth');

router.get('/orders', async (req, res) => {
  const filter = req.query.userId ? { userId: req.query.userId } : {};
  const orders = await Order.find(filter).populate('items.productId');
  res.json(orders);
});

router.post('/orders', auth, async (req, res) => {
  try {
    const { userId, items, metodoPago } = req.body;

    // 1. Actualizar stock en MongoDB
    for (const item of items) {
      await Product.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: -item.cantidad } }, // resta stock
        { new: true }
      );
    }

    // 2. Crear pedido
    const order = new Order({ userId, items, metodoPago });
    await order.save();

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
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
