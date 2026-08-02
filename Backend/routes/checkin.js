const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleGuard');
const {
  checkIn,
  getCheckInStatus
} = require('../controllers/checkinController');

// Version 1 allows organizers to run event check-in for their events.
router.post('/', auth, authorize('organizer', 'admin'), checkIn);
router.get('/status/:ticketId', auth, authorize('organizer', 'admin'), getCheckInStatus);

module.exports = router;
