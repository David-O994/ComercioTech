const express = require('express');
const Product = require('../models/Product');
const router = express.Router();
const auth = require('../middleware/auth');

router.get('/products', async (_req, res) => {
  const products = await Product.find();
  res.json(products);
});

router.post('/products', async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save(); 
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.put('/products/:id/stock', async (req, res) => {
  try {
    const { cantidad } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });

    product.stock = Math.max(0, product.stock - cantidad);
    await product.save(); 

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.delete('/products/:id', auth, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});


router.put('/:id/stock', async (req, res) => {
  try {
    const { cantidad } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });

    product.stock = Math.max(0, product.stock - cantidad);
    await product.save();

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;
