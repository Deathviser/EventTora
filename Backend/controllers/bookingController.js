const Booking = require('../models/Booking');
const Event = require('../models/Event');
const Ticket = require('../models/Ticket');

// POST /api/bookings — Create booking with ticket reservation
exports.createBooking = async (req, res) => {
  try {
    const { eventId, ticketType, quantity } = req.body;

    if (!eventId || !ticketType || !quantity) {
      return res.status(400).json({ error: 'Event ID, ticket type, and quantity are required.' });
    }

    const qty = parseInt(quantity);
    if (qty < 1 || qty > 10) {
      return res.status(400).json({ error: 'Quantity must be between 1 and 10.' });
    }

    // Find event and validate
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }
    if (event.status !== 'published') {
      return res.status(400).json({ error: 'Event is not available for booking.' });
    }

    // Find ticket type
    const tt = event.ticketTypes.find(t => t.type === ticketType);
    if (!tt) {
      return res.status(400).json({ error: `Ticket type "${ticketType}" not found for this event.` });
    }

    // Check availability (account for reserved but unpaid tickets)
    const pendingBookings = await Booking.aggregate([
      {
        $match: {
          eventId: event._id,
          ticketType,
          paymentStatus: 'pending',
          reservedUntil: { $gt: new Date() }
        }
      },
      { $group: { _id: null, totalReserved: { $sum: '$quantity' } } }
    ]);

    const reserved = pendingBookings.length > 0 ? pendingBookings[0].totalReserved : 0;
    const available = tt.capacity - tt.sold - reserved;

    if (qty > available) {
      return res.status(400).json({
        error: `Only ${available} ticket(s) available for "${ticketType}".`
      });
    }

    // Calculate total
    const totalAmount = tt.price * qty;

    // Create booking
    const booking = new Booking({
      eventId: event._id,
      userId: req.user._id,
      ticketType,
      quantity: qty,
      totalAmount,
      paymentStatus: totalAmount === 0 ? 'completed' : 'pending'
    });

    await booking.save();

    // If free ticket, generate tickets immediately
    if (totalAmount === 0) {
      const { generateQR } = require('../utils/qrGenerator');
      const tickets = [];
      for (let i = 0; i < qty; i++) {
        const ticket = new Ticket({
          bookingId: booking._id,
          eventId: event._id,
          userId: req.user._id,
          ticketType
        });
        await ticket.save();
        const { qrData, qrCode } = await generateQR(ticket._id, booking.bookingReference);
        ticket.qrData = qrData;
        ticket.qrCode = qrCode;
        await ticket.save();
        tickets.push(ticket);
      }

      // Update sold count
      tt.sold += qty;
      await event.save();

      return res.status(201).json({
        message: 'Free tickets booked successfully!',
        booking,
        tickets
      });
    }

    res.status(201).json({
      message: 'Booking created. Proceed to payment.',
      booking
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: 'Failed to create booking.' });
  }
};

// GET /api/bookings — User's booking history
exports.getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('eventId', 'title dateTime venue category image status')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
};

// GET /api/bookings/:id — Booking details with tickets
exports.getBookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('eventId', 'title dateTime venue category image status organizerId')
      .populate('userId', 'name email');

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }

    // Authorization check
    if (booking.userId._id.toString() !== req.user._id.toString() &&
        req.user.role !== 'admin') {
      // Also allow event organizer to view
      const event = await Event.findById(booking.eventId._id || booking.eventId);
      if (!event || event.organizerId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: 'Access denied.' });
      }
    }

    // Get associated tickets
    const tickets = await Ticket.find({ bookingId: booking._id });

    res.json({ booking, tickets });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch booking details.' });
  }
};
