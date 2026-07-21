const mongoose = require('mongoose');

const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    cantidad: Number,
    precioUnitario: Number
  }],
  fechaCreacion: { type: Date, default: Date.now },
  ultimaActualizacion: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Cart', cartSchema);
