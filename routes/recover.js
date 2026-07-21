const express = require('express');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/User');

const router = express.Router();

// Generar token y enviar email de prueba con Ethereal
router.post('/recover', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExp = Date.now() + 3600000; // 1 hora
    await user.save();

    // Crear cuenta de prueba en Ethereal
    let testAccount = await nodemailer.createTestAccount();

    // Configurar transporte con Ethereal
    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    // Enviar correo de prueba
    let info = await transporter.sendMail({
      from: '"ComercioTech" <no-reply@comerciotech.com>',
      to: user.email,
      subject: 'Recuperación de contraseña',
      text: `Usa este token para resetear tu contraseña: ${resetToken}`,
    });

    // En Ethereal no se envía correo real, se genera un link de vista previa
    res.json({ 
      message: 'Correo de recuperación simulado',
      previewUrl: nodemailer.getTestMessageUrl(info) 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

