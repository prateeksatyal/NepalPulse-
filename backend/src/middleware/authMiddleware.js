const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');

function protect(req, res, next) {
  const cookieToken = req.cookies && req.cookies.token;
  const authHeader = req.headers.authorization || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const token = cookieToken || bearerToken;

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Forbidden: insufficient role permissions.' });
    }
    return next();
  };
}

module.exports = {
  protect,
  authorize,
  authenticateToken: protect
};
