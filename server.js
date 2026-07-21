const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const app = express();
app.use(cors({ origin: "*" }));

app.use(express.json());

mongoose.connect('mongodb://david:Test1234@10.127.85.216:27017/ComercioTech?authSource=admin')
  .then(() => console.log(' Conectado a MongoDB en la VM'))
  .catch(err => console.error(' Error de conexión a MongoDB:', err));

const db = mongoose.connection;

db.on('error', (err) => {
  console.error('Error de conexión a MongoDB:', err);
});

db.once('open', () => {
  console.log('Conectado a MongoDB en la VM');
});


const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  nombre: String,
  direccionDespacho: {
    calle: String,
    ciudad: String,
    pais: String,
  },
  telefono: String,
  fechaRegistro: { type: Date, default: Date.now },
  roles: [{ type: String, enum: ['user', 'admin'] }],
});

const productSchema = new mongoose.Schema({
  nombre: String,
  descripcion: String,
  precio: Number,
  stock: Number,
  categoria: String,
  fechaCreacion: { type: Date, default: Date.now },
});

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{ productId: mongoose.Schema.Types.ObjectId, cantidad: Number, precioUnitario: Number }],
  fechaCreacion: { type: Date, default: Date.now },
  ultimaActualizacion: { type: Date, default: Date.now },
});

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{ productId: mongoose.Schema.Types.ObjectId, cantidad: Number, precioUnitario: Number }],
  estado: { type: String, default: 'pendiente' },
  direccionEnvio: String,
  fechaOrden: { type: Date, default: Date.now },
  fechaActualizacion: { type: Date, default: Date.now },
  metodoPago: String,
});

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);
const Cart = mongoose.model('Cart', cartSchema);
const Order = mongoose.model('Order', orderSchema);

const sendJson = (res, data, status = 200) => res.status(status).json(data);
const errorResponse = (res, message, status = 500) => sendJson(res, { message }, status);

// GET todos los usuarios
app.get('/api/users', async (_req, res) => {
  try {
    const users = await User.find().lean();
    sendJson(res, users);
  } catch {
    errorResponse(res, 'Error al obtener usuarios');
  }
});

// POST registro de usuario
app.post('/api/users', async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);
    const user = await User.create({ ...req.body, password: hashedPassword });
    sendJson(res, user, 201);
  } catch (error) {
    errorResponse(res, error.message || 'Error al crear usuario');
  }
});

// POST login
app.post('/api/login', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return errorResponse(res, 'Usuario no encontrado', 404);

    const valid = await bcrypt.compare(req.body.password, user.password);
    if (!valid) return errorResponse(res, 'Credenciales inválidas', 401);

    sendJson(res, { user });
  } catch (error) {
    errorResponse(res, error.message || 'Error en login');
  }
});

// PUT actualizar usuario
app.put('/api/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    sendJson(res, user);
  } catch (error) {
    errorResponse(res, 'Error al actualizar usuario');
  }
});

// DELETE eliminar usuario
app.delete('/api/users/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    sendJson(res, { success: true });
  } catch {
    errorResponse(res, 'Error al eliminar usuario');
  }
});

app.get('/api/products', async (_req, res) => {
  try {
    const products = await Product.find().lean();
    sendJson(res, products);
  } catch {
    errorResponse(res, 'Error al obtener productos');
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    sendJson(res, product, 201);
  } catch (error) {
    errorResponse(res, error.message || 'Error al crear producto');
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    sendJson(res, product);
  } catch {
    errorResponse(res, 'Error al actualizar producto');
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    sendJson(res, { success: true });
  } catch {
    errorResponse(res, 'Error al eliminar producto');
  }
});

app.get('/api/carts', async (_req, res) => {
  try {
    const carts = await Cart.find().populate('items.productId').lean();
    sendJson(res, carts);
  } catch {
    errorResponse(res, 'Error al obtener carritos');
  }
});

app.post('/api/carts', async (req, res) => {
  try {
    const cart = await Cart.create(req.body);
    sendJson(res, cart, 201);
  } catch (error) {
    errorResponse(res, error.message || 'Error al crear carrito');
  }
});

app.put('/api/carts/:id', async (req, res) => {
  try {
    const cart = await Cart.findByIdAndUpdate(req.params.id, req.body, { new: true });
    sendJson(res, cart);
  } catch {
    errorResponse(res, 'Error al actualizar carrito');
  }
});

app.delete('/api/carts/:id', async (req, res) => {
  try {
    await Cart.findByIdAndDelete(req.params.id);
    sendJson(res, { success: true });
  } catch {
    errorResponse(res, 'Error al eliminar carrito');
  }
});


app.get('/api/orders', async (req, res) => {
  try {
    const filter = req.query.userId ? { userId: req.query.userId } : {};
    const orders = await Order.find(filter).populate('items.productId').lean();
    sendJson(res, orders);
  } catch {
    errorResponse(res, 'Error al obtener pedidos');
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const order = await Order.create(req.body);
    sendJson(res, order, 201);
  } catch (error) {
    errorResponse(res, error.message || 'Error al crear pedido');
  }
});

app.put('/api/orders/:id', async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
    sendJson(res, order);
  } catch {
    errorResponse(res, 'Error al actualizar pedido');
  }
});

app.delete('/api/orders/:id', async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    sendJson(res, { success: true });
  } catch {
    errorResponse(res, 'Error al eliminar pedido');
  }
});


const port = process.env.PORT || 4000;
app.listen(port, '0.0.0.0', () => console.log(`Servidor corriendo en el puerto ${port}`));

