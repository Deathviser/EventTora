const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleGuard');
const {
  createBooking,
  getBookings,
  getBookingDetails
} = require('../controllers/bookingController');

// Users book tickets and view their own booking history.
router.post('/', auth, authorize('user', 'admin'), createBooking);
router.get('/', auth, authorize('user', 'admin'), getBookings);
router.get('/:id', auth, getBookingDetails);

module.exports = router;
