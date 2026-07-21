const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');
const auth = require('../middleware/auth');

const router = express.Router();

// Registro
router.post('/users', async (req, res) => {
  try {
    const { nombre, email, password, direccionDespacho, telefono } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      nombre,
      email,
      password: hashedPassword,
      direccionDespacho,
      telefono,
      roles: ['user']
    });
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Usuario no encontrado' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: 'Contraseña incorrecta' });

    const token = jwt.sign({ id: user._id }, 'clave_secreta', { expiresIn: '1h' });

    const session = new Session({
      userId: user._id,
      token,
      fechaExpiracion: new Date(Date.now() + 60*60*1000)
    });
    await session.save();

    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Actualizar perfil
router.put('/users/:id', auth, async (req, res) => {
  try {
    if (req.userId !== req.params.id) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Eliminar usuario
router.delete('/users/:id', auth, async (req, res) => {
  try {
    if (req.userId !== req.params.id) {
      return res.status(403).json({ message: 'No autorizado' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/users', auth, async (_req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
module.exports = router;
