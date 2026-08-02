/**
 * Payment Service
 * Business logic for payment operations
 */

const crypto = require('crypto');
const { bookingRepository, paymentRepository, eventRepository } = require('../repositories');
const { PAYMENT_STATUS } = require('../constants');
const { issueTicketsForBooking } = require('./ticketService');

class PaymentService {
  /**
   * Process mock payment
   */
  async processPayment(userId, bookingId, method = 'mock_card') {
    // Find booking
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      return { success: false, error: 'Booking not found.' };
    }

    // Check ownership
    if (booking.userId.toString() !== userId.toString()) {
      return { success: false, error: 'Access denied.' };
    }

    // Check booking status
    if (booking.paymentStatus === PAYMENT_STATUS.COMPLETED) {
      return { success: false, error: 'Booking is already paid.' };
    }

    // Check reservation hasn't expired
    if (booking.reservedUntil && new Date() > booking.reservedUntil) {
      await bookingRepository.update(bookingId, { paymentStatus: PAYMENT_STATUS.FAILED });
      return { success: false, error: 'Reservation expired. Please create a new booking.' };
    }

    // Mock Payment Processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    const configuredFailureRate = Number.parseFloat(process.env.MOCK_PAYMENT_FAILURE_RATE || '0');
    const failureRate = Number.isFinite(configuredFailureRate)
      ? Math.min(Math.max(configuredFailureRate, 0), 1)
      : 0;
    const isSuccess = Math.random() >= failureRate;
    const gatewayTxnId = `MOCK-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;

    // Create payment record
    const payment = await paymentRepository.create({
      bookingId: booking._id,
      gatewayTxnId,
      amount: booking.totalAmount,
      status: isSuccess ? 'success' : 'failed',
      method
    });

    if (!isSuccess) {
      // Payment failed — rollback
      await bookingRepository.update(bookingId, { paymentStatus: PAYMENT_STATUS.FAILED });
      return { success: false, error: 'Payment failed. Please try again.', payment };
    }

    // Payment Success
    await bookingRepository.update(bookingId, { paymentStatus: PAYMENT_STATUS.COMPLETED });

    const event = await eventRepository.findByIdRaw(booking.eventId);
    if (!event) {
      return { success: false, error: 'Event not found for this booking.' };
    }

    const tickets = await issueTicketsForBooking({ booking, event });

    return {
      success: true,
      payment,
      booking,
      tickets
    };
  }

  /**
   * Get payment details
   */
  async getPaymentDetails(bookingId, userId, userRole) {
    const payment = await paymentRepository.findByBooking(bookingId);

    if (!payment) {
      return { success: false, error: 'Payment not found.' };
    }

    // Check authorization
    const booking = await bookingRepository.findById(payment.bookingId);
    if (booking && booking.userId.toString() !== userId.toString() && userRole !== 'admin') {
      return { success: false, error: 'Access denied.' };
    }

    return {
      success: true,
      payment
    };
  }
}

module.exports = new PaymentService();
