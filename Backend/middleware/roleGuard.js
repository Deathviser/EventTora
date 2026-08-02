/**
 * Role-based access control middleware factory.
 * Usage: authorize('admin', 'organizer')
 */
const normalizeRole = (role) => {
  if (role === 'attendee') return 'user';
  return role;
};

const authorize = (...roles) => {
  const allowedRoles = roles.map(normalizeRole);
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const userRole = normalizeRole(req.user.role);
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        error: `Access denied. Required role(s): ${allowedRoles.join(', ')}. Your role: ${userRole}.`
      });
    }

    req.user.role = userRole;
    next();
  };
};

module.exports = authorize;
module.exports.normalizeRole = normalizeRole;
