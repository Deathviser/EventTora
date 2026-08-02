const Ticket = require('../models/Ticket');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const { verifyQRData } = require('../utils/qrGenerator');

// POST /api/checkin — Validate QR code and check in
exports.checkIn = async (req, res) => {
  try {
    const { qrData } = req.body;

    if (!qrData) {
      return res.status(400).json({ error: 'QR data is required.', status: 'invalid' });
    }

    // Verify QR data integrity
    const verified = verifyQRData(qrData);
    if (!verified.valid) {
      return res.status(400).json({
        error: 'Invalid QR code. Data integrity check failed.',
        status: 'invalid'
      });
    }

    // Find ticket
    const ticket = await Ticket.findById(verified.ticketId)
      .populate({
        path: 'bookingId',
        select: 'bookingReference paymentStatus eventId ticketType quantity'
      })
      .populate({
        path: 'eventId',
        select: 'title dateTime venue organizerId'
      })
      .populate({
        path: 'userId',
        select: 'name email'
      });

    if (!ticket) {
      return res.status(404).json({
        error: 'Ticket not found.',
        status: 'invalid'
      });
    }

    if (ticket.eventId.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Access denied for this event.',
        status: 'invalid'
      });
    }

    // Check if booking is confirmed
    if (ticket.bookingId && ticket.bookingId.paymentStatus !== 'completed') {
      return res.status(400).json({
        error: 'Booking payment is not completed.',
        status: 'invalid'
      });
    }

    // Check if already checked in
    if (ticket.checkInStatus === 'checked_in') {
      return res.status(400).json({
        error: 'Ticket already checked in.',
        status: 'already_used',
        checkInTime: ticket.checkInTime,
        ticket: {
          ticketType: ticket.ticketType,
          event: ticket.eventId,
          attendee: ticket.attendee
        }
      });
    }

    // Perform check-in
    ticket.checkInStatus = 'checked_in';
    ticket.checkInTime = new Date();
    await ticket.save();

    res.json({
      message: 'Check-in successful!',
      status: 'valid',
      ticket: {
        _id: ticket._id,
        ticketType: ticket.ticketType,
        checkInTime: ticket.checkInTime,
        event: ticket.eventId,
        attendee: ticket.attendee,
        bookingReference: ticket.bookingId ? ticket.bookingId.bookingReference : ''
      }
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Check-in failed.', status: 'error' });
  }
};

// GET /api/checkin/status/:ticketId — Check-in status
exports.getCheckInStatus = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.ticketId)
      .populate('eventId', 'title dateTime venue organizerId')
      .populate('userId', 'name email');

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found.' });
    }

    if (ticket.eventId.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied for this event.' });
    }

    res.json({
      ticket: {
        _id: ticket._id,
        ticketType: ticket.ticketType,
        checkInStatus: ticket.checkInStatus,
        checkInTime: ticket.checkInTime,
        event: ticket.eventId,
        attendee: ticket.attendee
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch check-in status.' });
  }
};
