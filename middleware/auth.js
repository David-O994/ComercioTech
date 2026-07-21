const jwt = require('jsonwebtoken');
const Session = require('../models/Session');

module.exports = async (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'Token requerido' });

  try {
    const decoded = jwt.verify(token, 'clave_secreta');
    const session = await Session.findOne({ token, estado: 'activa' });
    if (!session) return res.status(401).json({ message: 'Sesión inválida o cerrada' });

    req.userId = decoded.id;
    next();
  } catch {
    res.status(401).json({ message: 'Token inválido' });
  }
};
