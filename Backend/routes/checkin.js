const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleGuard');
const {
  checkIn,
  getCheckInStatus
} = require('../controllers/checkinController');

// Staff and organizer can check in
router.post('/', auth, authorize('staff', 'organizer', 'admin'), checkIn);
router.get('/status/:ticketId', auth, authorize('staff', 'organizer', 'admin'), getCheckInStatus);

module.exports = router;
