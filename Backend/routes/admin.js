const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleGuard');
const {
  listUsers,
  changeUserRole,
  changeUserStatus,
  listAllEvents,
  getPlatformStats,
  deleteUser
} = require('../controllers/adminController');

// All admin routes require admin role
router.use(auth, authorize('admin'));

router.get('/users', listUsers);
router.put('/users/:id/role', changeUserRole);
router.put('/users/:id/status', changeUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/events', listAllEvents);
router.get('/stats', getPlatformStats);

module.exports = router;
