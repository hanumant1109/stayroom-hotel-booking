const jwt = require('jsonwebtoken');

/**
 * Verifies Bearer JWT token and attaches decoded payload to req.user.
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is missing.'
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'stayroom_satara_dev_secret_change_me';
    req.user = jwt.verify(token, secret);
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.'
    });
  }
}

module.exports = { authenticateToken };
