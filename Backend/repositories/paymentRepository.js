/**
 * Payment Repository
 * Handles all database operations for payments
 */

const Payment = require('../models/Payment');

class PaymentRepository {
  /**
   * Find payment by ID
   */
  async findById(paymentId) {
    return await Payment.findById(paymentId);
  }

  /**
   * Find payment by booking ID
   */
  async findByBooking(bookingId) {
    return await Payment.findOne({ bookingId }).sort({ createdAt: -1 });
  }

  /**
   * Create new payment
   */
  async create(paymentData) {
    const payment = new Payment(paymentData);
    await payment.save();
    return payment;
  }

  /**
   * Update payment status
   */
  async updateStatus(paymentId, status) {
    return await Payment.findByIdAndUpdate(
      paymentId,
      { status },
      { new: true }
    );
  }
}

module.exports = new PaymentRepository();
