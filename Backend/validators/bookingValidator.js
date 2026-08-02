/**
 * Booking validation functions
 * Extracted from bookingController for better separation of concerns
 */

const { BOOKING_RESERVATION_MINUTES } = require('../constants/bookingStatus');

/**
 * Validate attendee details for booking
 * @param {Array} attendees - Array of attendee objects
 * @param {number} quantity - Number of tickets booked
 * @returns {string|null} Error message or null if valid
 */
const validateAttendees = (attendees, quantity) => {
  if (!Array.isArray(attendees) || attendees.length !== quantity) {
    return 'Attendee details are required for every ticket.';
  }

  for (const attendee of attendees) {
    if (!attendee.name || !attendee.age || !attendee.phone || !attendee.gender || !attendee.email) {
      return 'Each attendee must include name, age, gender, phone number, and email.';
    }
  }

  return null;
};

/**
 * Validate booking quantity
 * @param {number} quantity - Number of tickets to book
 * @returns {string|null} Error message or null if valid
 */
const validateQuantity = (quantity) => {
  const qty = parseInt(quantity);
  if (isNaN(qty) || qty < 1 || qty > 10) {
    return 'Quantity must be between 1 and 10.';
  }
  return null;
};

/**
 * Validate booking creation request
 * @param {Object} data - Booking request data
 * @returns {Object} Validation result with error and valid flag
 */
const validateBookingCreation = (data) => {
  const { eventId, ticketType, quantity, attendees } = data;

  if (!eventId || !ticketType || !quantity) {
    return { valid: false, error: 'Event ID, ticket type, and quantity are required.' };
  }

  const quantityError = validateQuantity(quantity);
  if (quantityError) {
    return { valid: false, error: quantityError };
  }

  const qty = parseInt(quantity);
  const attendeeError = validateAttendees(attendees, qty);
  if (attendeeError) {
    return { valid: false, error: attendeeError };
  }

  return { valid: true };
};

/**
 * Calculate reservation expiration time
 * @returns {Date} Reservation expiration date
 */
const getReservationExpiration = () => {
  return new Date(Date.now() + BOOKING_RESERVATION_MINUTES * 60 * 1000);
};

module.exports = {
  validateAttendees,
  validateQuantity,
  validateBookingCreation,
  getReservationExpiration
};
