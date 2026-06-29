const router = require('express').Router();
const auth = require('../middleware/auth');
const {
  createBooking,
  getBookings,
  getBookingDetails
} = require('../controllers/bookingController');

// All booking routes require authentication
router.post('/', auth, createBooking);
router.get('/', auth, getBookings);
router.get('/:id', auth, getBookingDetails);

module.exports = router;
