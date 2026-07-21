const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Importar rutas
const userRoutes = require('./routes/Users');
const productRoutes = require('./routes/Products');
const cartRoutes = require('./routes/Carts');
const orderRoutes = require('./routes/Orders');
const sessionRoutes = require('./routes/Sessions');
const recoverRoutes = require('./routes/recover');
const resetRoutes = require('./routes/reset');

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a MongoDB
mongoose.connect('mongodb://david:Test1234@10.127.85.216:27017/ComercioTech?authSource=admin')
  .then(() => console.log('Conectado a MongoDB en la VM'))
  .catch(err => console.error('Error de conexión a MongoDB:', err));

const db = mongoose.connection;

db.on('error', (err) => {
  console.error('Error de conexión a MongoDB:', err);
});

db.once('open', () => {
  console.log('Conexión establecida con MongoDB en la VM');
});

// Rutas
app.use('/api', userRoutes);
app.use('/api', productRoutes);
app.use('/api', cartRoutes);
app.use('/api', orderRoutes);
app.use('/api', sessionRoutes);
app.use('/api', recoverRoutes);
app.use('/api', resetRoutes);

const port = process.env.PORT || 4000;
app.listen(port, '0.0.0.0', () => console.log(`Servidor corriendo en el puerto ${port}`));
