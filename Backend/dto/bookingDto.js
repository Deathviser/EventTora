/**
 * Data Transfer Objects for Booking operations
 * Defines the shape of data for booking-related operations
 */

/**
 * Create booking request DTO
 */
class CreateBookingDTO {
  constructor(data) {
    this.eventId = data.eventId;
    this.ticketType = data.ticketType;
    this.quantity = data.quantity;
    this.attendees = data.attendees;
  }

  validate() {
    const errors = [];
    
    if (!this.eventId) errors.push('Event ID is required');
    if (!this.ticketType) errors.push('Ticket type is required');
    if (!this.quantity || this.quantity < 1 || this.quantity > 10) {
      errors.push('Quantity must be between 1 and 10');
    }
    if (!Array.isArray(this.attendees) || this.attendees.length !== this.quantity) {
      errors.push('Attendee details are required for every ticket');
    }

    return errors;
  }
}

/**
 * Booking response DTO
 */
class BookingResponseDTO {
  constructor(booking, tickets = []) {
    this.id = booking._id;
    this.bookingReference = booking.bookingReference;
    this.eventId = booking.eventId;
    this.userId = booking.userId;
    this.ticketType = booking.ticketType;
    this.quantity = booking.quantity;
    this.totalAmount = booking.totalAmount;
    this.paymentStatus = booking.paymentStatus;
    this.attendees = booking.attendees;
    this.createdAt = booking.createdAt;
    this.reservedUntil = booking.reservedUntil;
    this.tickets = tickets;
  }
}

/**
 * Booking details response DTO
 */
class BookingDetailsDTO {
  constructor(booking, tickets, event, user) {
    this.booking = new BookingResponseDTO(booking, tickets);
    this.event = {
      id: event._id,
      title: event.title,
      dateTime: event.dateTime,
      venue: event.venue,
      category: event.category,
      image: event.image,
      status: event.status,
      organizerId: event.organizerId
    };
    this.user = user ? {
      id: user._id,
      name: user.name,
      email: user.email
    } : null;
  }
}

module.exports = {
  CreateBookingDTO,
  BookingResponseDTO,
  BookingDetailsDTO
};
