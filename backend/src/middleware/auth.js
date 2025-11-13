/**
 * Authentication middleware
 */

/**
 * Require authentication
 */
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'ログインが必要です'
    });
  }
  next();
}

/**
 * Optional authentication (attach user if logged in)
 */
function optionalAuth(req, res, next) {
  // Just pass through, user data available in req.session if logged in
  next();
}

module.exports = {
  requireAuth,
  optionalAuth
};
