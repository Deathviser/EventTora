/**
 * Event validation functions
 * Extracted from eventController for better separation of concerns
 */

const { EVENT_STATUS, VALID_STATUS_TRANSITIONS, BOOKABLE_EVENT_STATUSES } = require('../constants/eventStatus');

/**
 * Validate required event fields
 * @param {Object} data - Event data
 * @returns {string|null} Error message or null if valid
 */
const validateRequiredFields = (data) => {
  const { title, description, dateTime, venue, category, ticketTypes } = data;

  if (!title || !description || !dateTime || !venue || !category || !ticketTypes) {
    return 'All required fields must be provided.';
  }

  return null;
};

/**
 * Validate ticket types array
 * @param {Array} ticketTypes - Array of ticket type objects
 * @returns {string|null} Error message or null if valid
 */
const validateTicketTypes = (ticketTypes) => {
  if (!Array.isArray(ticketTypes) || ticketTypes.length === 0) {
    return 'At least one ticket type is required.';
  }

  for (const tt of ticketTypes) {
    if (!tt.type || tt.price === undefined || !tt.capacity) {
      return 'Each ticket type must have type, price, and capacity.';
    }
    if (tt.price < 0) {
      return 'Ticket price cannot be negative.';
    }
    if (tt.capacity < 1) {
      return 'Ticket capacity must be at least 1.';
    }
  }

  return null;
};

const validateEventDates = (dateTime, endDateTime) => {
  const start = new Date(dateTime);
  if (isNaN(start.getTime())) {
    return 'Invalid start date and time.';
  }
  if (start < new Date()) {
    return 'Event start date and time cannot be in the past.';
  }
  if (endDateTime) {
    const end = new Date(endDateTime);
    if (isNaN(end.getTime())) {
      return 'Invalid end date and time.';
    }
    if (end <= start) {
      return 'Event end date and time must be after the start date and time.';
    }
  }
  return null;
};

const validateEventDatesUpdate = (dateTime, endDateTime, existingEvent) => {
  const start = dateTime ? new Date(dateTime) : new Date(existingEvent.dateTime);
  const end = endDateTime ? new Date(endDateTime) : (existingEvent.endDateTime ? new Date(existingEvent.endDateTime) : null);

  if (dateTime && new Date(dateTime).getTime() !== new Date(existingEvent.dateTime).getTime()) {
    if (new Date(dateTime) < new Date()) {
      return 'Event start date and time cannot be in the past.';
    }
  }

  if (end) {
    if (end <= start) {
      return 'Event end date and time must be after the start date and time.';
    }
  }
  return null;
};

/**
 * Validate event creation request
 * @param {Object} data - Event creation data
 * @returns {Object} Validation result with error and valid flag
 */
const validateEventCreation = (data) => {
  const fieldError = validateRequiredFields(data);
  if (fieldError) {
    return { valid: false, error: fieldError };
  }

  const dateError = validateEventDates(data.dateTime, data.endDateTime);
  if (dateError) {
    return { valid: false, error: dateError };
  }

  const ticketTypeError = validateTicketTypes(data.ticketTypes);
  if (ticketTypeError) {
    return { valid: false, error: ticketTypeError };
  }

  return { valid: true };
};

/**
 * Validate event status
 * @param {string} status - Event status to validate
 * @returns {string|null} Error message or null if valid
 */
const validateEventStatus = (status) => {
  const allowedStatuses = Object.values(EVENT_STATUS);
  if (!allowedStatuses.includes(status)) {
    return `Status must be one of: ${allowedStatuses.join(', ')}`;
  }
  return null;
};

/**
 * Validate status transition
 * @param {string} currentStatus - Current event status
 * @param {string} newStatus - New event status
 * @returns {string|null} Error message or null if valid
 */
const validateStatusTransition = (currentStatus, newStatus) => {
  const validTransitions = VALID_STATUS_TRANSITIONS[currentStatus] || [];
  if (!validTransitions.includes(newStatus)) {
    return `Cannot transition from ${currentStatus} to ${newStatus}. Valid transitions: ${validTransitions.join(', ')}`;
  }
  return null;
};

/**
 * Check if event is bookable
 * @param {string} status - Event status
 * @returns {boolean}
 */
const isEventBookable = (status) => {
  return BOOKABLE_EVENT_STATUSES.includes(status);
};

/**
 * Validate ticket type capacity update
 * @param {Array} newTicketTypes - New ticket types
 * @param {Array} existingTicketTypes - Existing ticket types
 * @returns {string|null} Error message or null if valid
 */
const validateTicketTypeCapacityUpdate = (newTicketTypes, existingTicketTypes) => {
  for (const newTT of newTicketTypes) {
    const existing = existingTicketTypes.find(t => t.type === newTT.type);
    if (existing && newTT.capacity < existing.sold) {
      return `Cannot reduce capacity of "${newTT.type}" below sold count (${existing.sold}).`;
    }
  }
  return null;
};

module.exports = {
  validateRequiredFields,
  validateTicketTypes,
  validateEventCreation,
  validateEventStatus,
  validateStatusTransition,
  isEventBookable,
  validateTicketTypeCapacityUpdate,
  validateEventDatesUpdate
};
