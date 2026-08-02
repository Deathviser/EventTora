const Ticket = require('../models/Ticket');
const { generateQR } = require('../utils/qrGenerator');

const updateSoldOutStatus = (event) => {
  const totalRemaining = event.ticketTypes.reduce((sum, type) => sum + (type.capacity - type.sold), 0);
  if (totalRemaining <= 0) {
    event.status = 'sold_out';
  }
};

const issueTicketsForBooking = async ({ booking, event }) => {
  const ticketType = event.ticketTypes.find(type => type.type === booking.ticketType);
  if (!ticketType) {
    throw new Error('Ticket type no longer exists for this event.');
  }

  if (ticketType.capacity - ticketType.sold < booking.quantity) {
    throw new Error('Not enough tickets are available.');
  }

  if (!Array.isArray(booking.attendees) || booking.attendees.length !== booking.quantity) {
    throw new Error('Attendee details are required before tickets can be issued.');
  }

  const existingTickets = await Ticket.countDocuments({ bookingId: booking._id });
  if (existingTickets > 0) {
    return Ticket.find({ bookingId: booking._id });
  }

  const tickets = [];
  for (let index = 0; index < booking.quantity; index += 1) {
    const ticket = new Ticket({
      bookingId: booking._id,
      eventId: event._id,
      userId: booking.userId,
      ticketType: booking.ticketType,
      attendee: booking.attendees[index]
    });

    await ticket.save();
    const { qrData, qrCode } = await generateQR(ticket._id, booking.bookingReference);
    ticket.qrData = qrData;
    ticket.qrCode = qrCode;
    await ticket.save();
    tickets.push(ticket);
  }

  ticketType.sold += booking.quantity;
  updateSoldOutStatus(event);
  await event.save();

  return tickets;
};

module.exports = {
  issueTicketsForBooking,
  updateSoldOutStatus
};
