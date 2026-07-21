const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

mongoose.connect('mongodb://david:Test1234@10.127.85.216:27017/ComercioTech?authSource=admin')
  .then(() => console.log(' Conectado a MongoDB para seed'))
  .catch(err => console.error(' Error de conexión:', err));

const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  nombre: String,
  roles: [String],
});

const productSchema = new mongoose.Schema({
  nombre: String,
  descripcion: String,
  precio: Number,
  stock: Number,
  categoria: String,
});

const cartSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  items: [{ productId: mongoose.Schema.Types.ObjectId, cantidad: Number, precioUnitario: Number }],
});

const orderSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  items: [{ productId: mongoose.Schema.Types.ObjectId, cantidad: Number, precioUnitario: Number }],
  estado: String,
});

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);
const Cart = mongoose.model('Cart', cartSchema);
const Order = mongoose.model('Order', orderSchema);

async function seed() {
  await mongoose.connection.dropDatabase();

  // Crear usuarios
  const passwordHash = await bcrypt.hash('123456', 10);
  const user1 = await User.create({ email: 'juan@example.com', password: passwordHash, nombre: 'Juan', roles: ['user'] });
  const user2 = await User.create({ email: 'admin@example.com', password: passwordHash, nombre: 'Admin', roles: ['admin'] });

  // Crear productos
  const prod1 = await Product.create({ nombre: 'Laptop', descripcion: 'Laptop gamer', precio: 1200, stock: 10, categoria: 'Electrónica' });
  const prod2 = await Product.create({ nombre: 'Mouse', descripcion: 'Mouse inalámbrico', precio: 25, stock: 50, categoria: 'Accesorios' });
  const prod3 = await Product.create({ nombre: 'Silla', descripcion: 'Silla ergonómica', precio: 200, stock: 5, categoria: 'Muebles' });

  // Crear carrito
  const cart = await Cart.create({
    userId: user1._id,
    items: [
      { productId: prod1._id, cantidad: 1, precioUnitario: prod1.precio },
      { productId: prod2._id, cantidad: 2, precioUnitario: prod2.precio },
    ],
  });

  // Crear pedido
  const order = await Order.create({
    userId: user1._id,
    items: [
      { productId: prod1._id, cantidad: 1, precioUnitario: prod1.precio },
      { productId: prod3._id, cantidad: 1, precioUnitario: prod3.precio },
    ],
    estado: 'pendiente',
  });

  console.log('✅ Seed completado');
  mongoose.connection.close();
}

seed();

