/**
 * Central export for all services
 */

const authService = require('./authService');
const bookingService = require('./bookingService');
const paymentService = require('./paymentService');
const eventService = require('./eventService');
const adminService = require('./adminService');
const ticketService = require('./ticketService');

module.exports = {
  authService,
  bookingService,
  paymentService,
  eventService,
  adminService,
  ticketService
};
