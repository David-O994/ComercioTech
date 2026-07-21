const express = require('express');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const router = express.Router();

// Generar token y enviar email
router.post('/recover', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExp = Date.now() + 3600000; // 1 hora
    await user.save();

    // Configurar transporte de correo (ejemplo con Gmail)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: 'tuemail@gmail.com', pass: 'tucontraseña' }
    });

    await transporter.sendMail({
      to: user.email,
      subject: 'Recuperación de contraseña',
      text: `Usa este token para resetear tu contraseña: ${resetToken}`
    });

    res.json({ message: 'Correo de recuperación enviado' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
