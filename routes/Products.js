const express = require('express');
const Product = require('../models/Product');
const router = express.Router();
const auth = require('../middleware/auth');

router.get('/products', async (_req, res) => {
  const products = await Product.find();
  res.json(products);
});

router.post('/products', auth, async (req, res) => {
  const product = await Product.create(req.body);
  res.json(product);
});

router.put('/products/:id', auth, async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(product);
});

router.delete('/products/:id', auth, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

module.exports = router;
