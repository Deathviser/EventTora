/**
 * Central export for all validators
 */

const bookingValidator = require('./bookingValidator');
const eventValidator = require('./eventValidator');
const authValidator = require('./authValidator');

module.exports = {
  ...bookingValidator,
  ...eventValidator,
  ...authValidator
};
