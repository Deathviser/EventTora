/**
 * Booking Repository
 * Handles all database operations for bookings
 */

const Booking = require('../models/Booking');

class BookingRepository {
  /**
   * Find booking by ID
   */
  async findById(bookingId) {
    return await Booking.findById(bookingId);
  }

  /**
   * Find booking by ID with populated fields
   */
  async findByIdWithDetails(bookingId) {
    return await Booking.findById(bookingId)
      .populate('eventId', 'title dateTime venue category image status organizerId')
      .populate('userId', 'name email');
  }

  /**
   * Find bookings by user
   */
  async findByUser(userId) {
    return await Booking.find({ userId })
      .populate('eventId', 'title dateTime venue category image status')
      .sort({ createdAt: -1 });
  }

  /**
   * Find bookings by event
   */
  async findByEvent(eventId, paymentStatus = null) {
    const query = { eventId };
    if (paymentStatus) {
      query.paymentStatus = paymentStatus;
    }
    return await Booking.find(query);
  }

  /**
   * Create new booking
   */
  async create(bookingData) {
    const booking = new Booking(bookingData);
    await booking.save();
    return booking;
  }

  /**
   * Update booking
   */
  async update(bookingId, updateData) {
    return await Booking.findByIdAndUpdate(
      bookingId,
      updateData,
      { new: true, runValidators: true }
    );
  }

  /**
   * Get pending reservations for availability check
   */
  async getPendingReservations(eventId, ticketType) {
    const result = await Booking.aggregate([
      {
        $match: {
          eventId,
          ticketType,
          paymentStatus: 'pending',
          reservedUntil: { $gt: new Date() }
        }
      },
      { $group: { _id: null, totalReserved: { $sum: '$quantity' } } }
    ]);

    return result.length > 0 ? result[0].totalReserved : 0;
  }

  /**
   * Count bookings by payment status
   */
  async countByPaymentStatus(paymentStatus) {
    return await Booking.countDocuments({ paymentStatus });
  }

  /**
   * Get revenue aggregation
   */
  async getRevenueTotal() {
    const result = await Booking.aggregate([
      { $match: { paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    return result.length > 0 ? result[0].total : 0;
  }
}

module.exports = new BookingRepository();
