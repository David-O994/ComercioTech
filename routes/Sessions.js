const express = require('express');
const Session = require('../models/Session');
const router = express.Router();

router.post('/logout', async (req, res) => {
  const token = req.headers['authorization'];
  const session = await Session.findOne({ token });
  if (!session) return res.status(404).json({ message: 'Sesión no encontrada' });
  session.estado = 'cerrada';
  await session.save();
  res.json({ success: true });
});

module.exports = router;
