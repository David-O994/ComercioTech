const mongoose = require('mongoose');

const direccionSchema = new mongoose.Schema({
  calle: String,
  ciudad: String,
  pais: String
});

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // luego se encripta con bcrypt
  nombre: String,
  direccionDespacho: direccionSchema,
  telefono: String,
  fechaRegistro: { type: Date, default: Date.now },
  roles: { type: [String], default: ['user'] }
});

module.exports = mongoose.model('User', userSchema);
