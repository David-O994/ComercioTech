const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    cantidad: Number,
    precioUnitario: Number
  }],
  estado: { type: String, default: 'pendiente' },
  direccionEnvio: String,
  fechaOrden: { type: Date, default: Date.now },
  fechaActualizacion: { type: Date, default: Date.now },
  metodoPago: String
});

module.exports = mongoose.model('Order', orderSchema);
