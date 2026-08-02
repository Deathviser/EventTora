const { paymentService } = require('../services');

// POST /api/payments — Process mock payment
exports.processPayment = async (req, res) => {
  try {
    const { bookingId, method = 'mock_card' } = req.body;

    if (!bookingId) {
      return res.status(400).json({ error: 'Booking ID is required.' });
    }

    const result = await paymentService.processPayment(req.user._id, bookingId, method);

    if (!result.success) {
      const statusCode = result.error === 'Payment failed. Please try again.' ? 402 : 400;
      return res.status(statusCode).json({ error: result.error, payment: result.payment });
    }

    res.json({
      message: 'Payment successful! Tickets generated.',
      payment: result.payment,
      booking: result.booking,
      tickets: result.tickets
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Payment processing failed.' });
  }
};

// GET /api/payments/:bookingId — Payment details
exports.getPaymentDetails = async (req, res) => {
  try {
    const result = await paymentService.getPaymentDetails(req.params.bookingId, req.user._id, req.user.role);

    if (!result.success) {
      return res.status(404).json({ error: result.error });
    }

    res.json({ payment: result.payment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payment details.' });
  }
};
