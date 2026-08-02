/**
 * Data Transfer Objects for Event operations
 * Defines the shape of data for event-related operations
 */

/**
 * Create event request DTO
 */
class CreateEventDTO {
  constructor(data) {
    this.title = data.title;
    this.description = data.description;
    this.dateTime = data.dateTime;
    this.endDateTime = data.endDateTime;
    this.venue = data.venue;
    this.category = data.category;
    this.ticketTypes = data.ticketTypes;
    this.image = data.image;
  }

  validate() {
    const errors = [];
    
    if (!this.title) errors.push('Title is required');
    if (!this.description) errors.push('Description is required');
    if (!this.dateTime) errors.push('Date and time is required');
    if (!this.venue) errors.push('Venue is required');
    if (!this.category) errors.push('Category is required');
    
    if (!Array.isArray(this.ticketTypes) || this.ticketTypes.length === 0) {
      errors.push('At least one ticket type is required');
    } else {
      this.ticketTypes.forEach((tt, index) => {
        if (!tt.type) errors.push(`Ticket type ${index + 1} must have a type`);
        if (tt.price === undefined) errors.push(`Ticket type ${index + 1} must have a price`);
        if (tt.price < 0) errors.push(`Ticket type ${index + 1} price cannot be negative`);
        if (!tt.capacity) errors.push(`Ticket type ${index + 1} must have a capacity`);
        if (tt.capacity < 1) errors.push(`Ticket type ${index + 1} capacity must be at least 1`);
      });
    }

    return errors;
  }
}

/**
 * Update event request DTO
 */
class UpdateEventDTO {
  constructor(data) {
    this.title = data.title;
    this.description = data.description;
    this.dateTime = data.dateTime;
    this.endDateTime = data.endDateTime;
    this.venue = data.venue;
    this.category = data.category;
    this.ticketTypes = data.ticketTypes;
    this.image = data.image;
  }
}

/**
 * Event response DTO
 */
class EventResponseDTO {
  constructor(event) {
    this.id = event._id;
    this.title = event.title;
    this.description = event.description;
    this.dateTime = event.dateTime;
    this.endDateTime = event.endDateTime;
    this.venue = event.venue;
    this.category = event.category;
    this.ticketTypes = event.ticketTypes;
    this.image = event.image;
    this.status = event.status;
    this.totalCapacity = event.totalCapacity;
    this.organizerId = event.organizerId;
    this.createdAt = event.createdAt;
    this.updatedAt = event.updatedAt;
  }
}

/**
 * Event list response DTO
 */
class EventListDTO {
  constructor(events, pagination) {
    this.events = events.map(e => new EventResponseDTO(e));
    this.pagination = pagination;
  }
}

module.exports = {
  CreateEventDTO,
  UpdateEventDTO,
  EventResponseDTO,
  EventListDTO
};
