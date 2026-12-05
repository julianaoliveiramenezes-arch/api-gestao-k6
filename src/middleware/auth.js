const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'chave-secreta-local-k6-performance';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h';

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Token ausente ou inválido',
      message: 'Envie o header Authorization: Bearer <token>',
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({
      error: 'Token ausente ou inválido',
      message: 'Token expirado ou malformado',
    });
  }
}

module.exports = {
  JWT_SECRET,
  JWT_EXPIRES_IN,
  authenticateToken,
};
