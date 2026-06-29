const crypto = require('crypto');
const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Ticket = require('../models/Ticket');
const { generateQR } = require('../utils/qrGenerator');

// POST /api/payments — Process mock payment
exports.processPayment = async (req, res) => {
  try {
    const { bookingId, method = 'mock_card' } = req.body;

    if (!bookingId) {
      return res.status(400).json({ error: 'Booking ID is required.' });
    }

    // Find booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    // Check ownership
    if (booking.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    // Check booking status
    if (booking.paymentStatus === 'completed') {
      return res.status(400).json({ error: 'Booking is already paid.' });
    }

    // Check reservation hasn't expired
    if (booking.reservedUntil && new Date() > booking.reservedUntil) {
      booking.paymentStatus = 'failed';
      await booking.save();
      return res.status(400).json({ error: 'Reservation expired. Please create a new booking.' });
    }

    // ─── Mock Payment Processing ───
    // Simulate a delay for realism
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 90% success rate for demo
    const isSuccess = Math.random() < 0.9;
    const gatewayTxnId = `MOCK-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;

    // Create payment record
    const payment = new Payment({
      bookingId: booking._id,
      gatewayTxnId,
      amount: booking.totalAmount,
      status: isSuccess ? 'success' : 'failed',
      method
    });
    await payment.save();

    if (!isSuccess) {
      // Payment failed — rollback
      booking.paymentStatus = 'failed';
      await booking.save();

      return res.status(402).json({
        error: 'Payment failed. Please try again.',
        payment
      });
    }

    // ─── Payment Success ───
    booking.paymentStatus = 'completed';
    await booking.save();

    // Update ticket inventory on the event
    const event = await Event.findById(booking.eventId);
    if (event) {
      const tt = event.ticketTypes.find(t => t.type === booking.ticketType);
      if (tt) {
        tt.sold += booking.quantity;
        await event.save();
      }
    }

    // Generate tickets with QR codes
    const tickets = [];
    for (let i = 0; i < booking.quantity; i++) {
      const ticket = new Ticket({
        bookingId: booking._id,
        eventId: booking.eventId,
        userId: booking.userId,
        ticketType: booking.ticketType
      });
      await ticket.save();

      // Generate QR code
      const { qrData, qrCode } = await generateQR(ticket._id, booking.bookingReference);
      ticket.qrData = qrData;
      ticket.qrCode = qrCode;
      await ticket.save();

      tickets.push(ticket);
    }

    res.json({
      message: 'Payment successful! Tickets generated.',
      payment,
      booking,
      tickets
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ error: 'Payment processing failed.' });
  }
};

// GET /api/payments/:bookingId — Payment details
exports.getPaymentDetails = async (req, res) => {
  try {
    const payment = await Payment.findOne({ bookingId: req.params.bookingId })
      .sort({ createdAt: -1 });

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found.' });
    }

    // Check authorization
    const booking = await Booking.findById(payment.bookingId);
    if (booking && booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    res.json({ payment });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch payment details.' });
  }
};
