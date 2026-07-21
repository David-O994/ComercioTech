const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Session = require('../models/Session');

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



module.exports = router;
