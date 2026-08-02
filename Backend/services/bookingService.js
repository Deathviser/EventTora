/**
 * Booking Service
 * Business logic for booking operations
 */

const { bookingRepository, eventRepository, ticketRepository } = require('../repositories');
const { validateBookingCreation, getReservationExpiration } = require('../validators');
const { PAYMENT_STATUS } = require('../constants');

class BookingService {
  /**
   * Check ticket availability
   */
  async checkAvailability(eventId, ticketType, quantity) {
    const event = await eventRepository.findByIdRaw(eventId);
    if (!event) {
      return { available: false, error: 'Event not found.' };
    }

    const tt = event.ticketTypes.find(t => t.type === ticketType);
    if (!tt) {
      return { available: false, error: `Ticket type "${ticketType}" not found for this event.` };
    }

    // Check availability accounting for reserved but unpaid tickets
    const reserved = await bookingRepository.getPendingReservations(eventId, ticketType);
    const available = tt.capacity - tt.sold - reserved;

    if (quantity > available) {
      return { available: false, error: `Only ${available} ticket(s) available for "${ticketType}".` };
    }

    return { available: true, ticketType: tt, event };
  }

  /**
   * Create a booking
   */
  async createBooking(userId, bookingData) {
    // Validate booking data
    const validation = validateBookingCreation(bookingData);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const { eventId, ticketType, quantity, attendees } = bookingData;
    const qty = parseInt(quantity);

    // Check availability
    const availabilityCheck = await this.checkAvailability(eventId, ticketType, qty);
    if (!availabilityCheck.available) {
      return { success: false, error: availabilityCheck.error };
    }

    const { event, ticketType: tt } = availabilityCheck;

    // Calculate total
    const totalAmount = tt.price * qty;

    // Create booking
    const booking = await bookingRepository.create({
      eventId: event._id,
      userId,
      ticketType,
      quantity: qty,
      totalAmount,
      attendees,
      paymentStatus: totalAmount === 0 ? PAYMENT_STATUS.COMPLETED : PAYMENT_STATUS.PENDING,
      reservedUntil: totalAmount === 0 ? null : getReservationExpiration()
    });

    // Post-insert check to prevent overbooking via concurrency race conditions
    const BookingModel = require('../models/Booking');
    const bookingsBefore = await BookingModel.aggregate([
      {
        $match: {
          eventId: event._id,
          ticketType: ticketType,
          _id: { $lt: booking._id },
          $or: [
            { paymentStatus: 'completed' },
            { paymentStatus: 'pending', reservedUntil: { $gt: new Date() } }
          ]
        }
      },
      { $group: { _id: null, total: { $sum: '$quantity' } } }
    ]);
    const totalBefore = bookingsBefore.length > 0 ? bookingsBefore[0].total : 0;

    if (totalBefore + qty > tt.capacity) {
      // Overbooked! Rollback immediately
      await BookingModel.findByIdAndDelete(booking._id);
      const remaining = Math.max(0, tt.capacity - totalBefore);
      return { 
        success: false, 
        error: `Only ${remaining} ticket(s) remaining for "${ticketType}". Your booking could not be completed.` 
      };
    }

    return {
      success: true,
      booking,
      isFree: totalAmount === 0,
      event
    };
  }

  /**
   * Get user bookings
   */
  async getUserBookings(userId) {
    return await bookingRepository.findByUser(userId);
  }

  /**
   * Get booking details with authorization check
   */
  async getBookingDetails(bookingId, userId, userRole) {
    const booking = await bookingRepository.findByIdWithDetails(bookingId);
    if (!booking) {
      return { success: false, error: 'Booking not found.' };
    }

    // Authorization check (safe for populated or unpopulated userId)
    const bookingUserId = booking.userId && (booking.userId._id || booking.userId);
    const isOwner = bookingUserId && bookingUserId.toString() === userId.toString();
    const isAdmin = userRole === 'admin';
    
    // Check if user is event organizer (safe for populated or unpopulated eventId)
    const bookingEventId = booking.eventId && (booking.eventId._id || booking.eventId);
    const event = bookingEventId ? await eventRepository.findByIdRaw(bookingEventId) : null;
    const isOrganizer = event && event.organizerId && event.organizerId.toString() === userId.toString();

    if (!isOwner && !isAdmin && !isOrganizer) {
      return { success: false, error: 'Access denied.' };
    }

    const tickets = await ticketRepository.findByBooking(bookingId);

    return {
      success: true,
      booking,
      tickets
    };
  }
}

module.exports = new BookingService();
