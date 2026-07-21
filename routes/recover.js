const express = require('express');
const crypto = require('crypto');
const User = require('../models/User');

const router = express.Router();

// Generar token y simular envío
router.post('/recover', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetToken = resetToken;
    user.resetTokenExp = Date.now() + 3600000; // 1 hora
    await user.save();

    // Simulación: mostrar token en consola
    console.log(`Token de recuperación para ${user.email}: ${resetToken}`);

    // Devolver token en la respuesta (solo para pruebas)
    res.json({ 
      message: 'Token de recuperación generado',
      token: resetToken
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

