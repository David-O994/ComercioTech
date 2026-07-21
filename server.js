const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Importar rutas
const userRoutes = require('./routes/users');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/carts');
const orderRoutes = require('./routes/orders');
const sessionRoutes = require('./routes/sessions');
const app = express();
app.use(cors());
app.use(express.json());

// Conexión a MongoDB
mongoose.connect('mongodb://localhost:27017/comerciotech', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Rutas
app.use('/api', userRoutes);
app.use('/api', productRoutes);
app.use('/api', cartRoutes);
app.use('/api', orderRoutes);
app.use('/api', sessionRoutes);
const port = process.env.PORT || 4000;
app.listen(port, '0.0.0.0', () => console.log(`Servidor corriendo en el puerto ${port}`));
