const router = require('express').Router();
const auth = require('../middleware/auth');
const {
  processPayment,
  getPaymentDetails
} = require('../controllers/paymentController');

router.post('/', auth, processPayment);
router.get('/:bookingId', auth, getPaymentDetails);

module.exports = router;
