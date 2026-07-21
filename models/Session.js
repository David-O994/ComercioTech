const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  token: String,
  fechaInicio: { type: Date, default: Date.now },
  fechaExpiracion: Date,
  estado: { type: String, default: 'activa' }
});

module.exports = mongoose.model('Session', sessionSchema);
