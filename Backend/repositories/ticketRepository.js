/**
 * Ticket Repository
 * Handles all database operations for tickets
 */

const Ticket = require('../models/Ticket');

class TicketRepository {
  /**
   * Find ticket by ID
   */
  async findById(ticketId) {
    return await Ticket.findById(ticketId);
  }

  /**
   * Find ticket by ID with populated fields
   */
  async findByIdWithDetails(ticketId) {
    return await Ticket.findById(ticketId)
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
  }

  /**
   * Find tickets by booking
   */
  async findByBooking(bookingId) {
    return await Ticket.find({ bookingId });
  }

  /**
   * Find tickets by event
   */
  async findByEvent(eventId) {
    return await Ticket.find({ eventId });
  }

  /**
   * Create new ticket
   */
  async create(ticketData) {
    const ticket = new Ticket(ticketData);
    await ticket.save();
    return ticket;
  }

  /**
   * Create multiple tickets
   */
  async createMany(ticketsData) {
    return await Ticket.insertMany(ticketsData);
  }

  /**
   * Update ticket check-in status
   */
  async updateCheckIn(ticketId, checkInStatus, checkInTime = null) {
    const updateData = { checkInStatus };
    if (checkInTime) {
      updateData.checkInTime = checkInTime;
    }
    return await Ticket.findByIdAndUpdate(
      ticketId,
      updateData,
      { new: true }
    );
  }

  /**
   * Count tickets by check-in status
   */
  async countByCheckInStatus(checkInStatus) {
    return await Ticket.countDocuments({ checkInStatus });
  }

  /**
   * Count tickets by event
   */
  async countByEvent(eventId) {
    return await Ticket.countDocuments({ eventId });
  }
}

module.exports = new TicketRepository();
