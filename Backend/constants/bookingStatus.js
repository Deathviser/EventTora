/**
 * Booking and payment status constants
 */

const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded'
};

const CHECK_IN_STATUS = {
  NOT_CHECKED_IN: 'not_checked_in',
  CHECKED_IN: 'checked_in'
};

const BOOKING_RESERVATION_MINUTES = 15;

module.exports = {
  PAYMENT_STATUS,
  CHECK_IN_STATUS,
  BOOKING_RESERVATION_MINUTES
};
