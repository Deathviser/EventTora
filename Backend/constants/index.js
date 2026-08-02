/**
 * Central export for all constants
 */

const roles = require('./roles');
const eventStatus = require('./eventStatus');
const bookingStatus = require('./bookingStatus');

module.exports = {
  ...roles,
  ...eventStatus,
  ...bookingStatus
};
