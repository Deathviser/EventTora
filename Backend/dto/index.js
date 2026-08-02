/**
 * Central export for all DTOs
 */

const bookingDto = require('./bookingDto');
const eventDto = require('./eventDto');
const userDto = require('./userDto');

module.exports = {
  ...bookingDto,
  ...eventDto,
  ...userDto
};
