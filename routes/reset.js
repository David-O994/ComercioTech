const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();

// Resetear contraseña
router.post('/reset', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    // Buscar usuario con token válido y no expirado
    const user = await User.findOne({
      resetToken: token,
      resetTokenExp: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Token inválido o expirado' });
    }

    // Hashear nueva contraseña
    user.password = await bcrypt.hash(newPassword, 10);

    // Limpiar token de recuperación
    user.resetToken = undefined;
    user.resetTokenExp = undefined;

    await user.save();

    res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
