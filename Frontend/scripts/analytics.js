const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleGuard');
const {
  getEventAnalytics,
  getCheckInCounts,
  exportCSV,
  getPlatformOverview
} = require('../controllers/analyticsController');

// Platform overview (Admin only)
router.get('/platform/overview', auth, authorize('admin'), getPlatformOverview);

// Event analytics (Organizer/Admin)
router.get('/:eventId', auth, authorize('organizer', 'admin'), getEventAnalytics);
router.get('/:eventId/checkins', auth, authorize('organizer', 'admin'), getCheckInCounts);
router.get('/:eventId/export', auth, authorize('organizer', 'admin'), exportCSV);

module.exports = router;
