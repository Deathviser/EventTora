const { bookingService } = require('../services');
const { issueTicketsForBooking } = require('../services/ticketService');

// POST /api/bookings — Create booking with ticket reservation
exports.createBooking = async (req, res) => {
  try {
    const result = await bookingService.createBooking(req.user._id, req.body);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    // If free ticket, generate tickets immediately
    if (result.isFree) {
      const tickets = await issueTicketsForBooking({ booking: result.booking, event: result.event });

      return res.status(201).json({
        message: 'Free tickets booked successfully!',
        booking: result.booking,
        tickets
      });
    }

    res.status(201).json({
      message: 'Booking created. Proceed to payment.',
      booking: result.booking
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: 'Failed to create booking.' });
  }
};

// GET /api/bookings — User's booking history
exports.getBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user._id);
    res.json({ bookings });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
};

// GET /api/bookings/:id — Booking details with tickets
exports.getBookingDetails = async (req, res) => {
  try {
    const result = await bookingService.getBookingDetails(req.params.id, req.user._id, req.user.role);

    if (!result.success) {
      return res.status(result.error === 'Booking not found.' ? 404 : 403).json({ error: result.error });
    }

    res.json({ booking: result.booking, tickets: result.tickets });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch booking details.' });
  }
};
