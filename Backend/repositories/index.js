/**
 * Central export for all repositories
 */

const eventRepository = require('./eventRepository');
const bookingRepository = require('./bookingRepository');
const userRepository = require('./userRepository');
const ticketRepository = require('./ticketRepository');
const paymentRepository = require('./paymentRepository');

module.exports = {
  eventRepository,
  bookingRepository,
  userRepository,
  ticketRepository,
  paymentRepository
};
