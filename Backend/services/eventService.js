/**
 * Event Service
 * Business logic for event operations
 */

const { eventRepository } = require('../repositories');
const { validateEventCreation, validateEventStatus, validateTicketTypeCapacityUpdate, validateEventDatesUpdate } = require('../validators');
const { EVENT_STATUS } = require('../constants');

class EventService {
  /**
   * Get published events with filters
   */
  async getPublishedEvents(filters) {
    return await eventRepository.findPublished(filters);
  }

  /**
   * Get event by ID
   */
  async getEventById(eventId) {
    const event = await eventRepository.findById(eventId);
    if (!event) {
      return { success: false, error: 'Event not found.' };
    }
    return { success: true, event };
  }

  /**
   * Create new event
   */
  async createEvent(organizerId, eventData) {
    // Validate event data
    const validation = validateEventCreation(eventData);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const { title, description, dateTime, endDateTime, venue, category, ticketTypes, image } = eventData;

    const event = await eventRepository.create({
      organizerId,
      title,
      description,
      dateTime: new Date(dateTime),
      endDateTime: endDateTime ? new Date(endDateTime) : undefined,
      venue,
      category,
      ticketTypes: ticketTypes.map(tt => ({ ...tt, sold: 0 })),
      image: image || '',
      status: EVENT_STATUS.PUBLISHED
    });

    return { success: true, event };
  }

  /**
   * Update event
   */
  async updateEvent(eventId, organizerId, userRole, updateData) {
    const event = await eventRepository.findByIdRaw(eventId);
    if (!event) {
      return { success: false, error: 'Event not found.' };
    }

    // Check ownership
    if (event.organizerId.toString() !== organizerId.toString() && userRole !== 'admin') {
      return { success: false, error: 'You can only edit your own events.' };
    }

    const { title, description, dateTime, endDateTime, venue, category, ticketTypes, image } = updateData;

    // Validate dates if updated
    if (dateTime || endDateTime) {
      const dateError = validateEventDatesUpdate(dateTime, endDateTime, event);
      if (dateError) {
        return { success: false, error: dateError };
      }
    }

    const updates = {};
    if (title) updates.title = title;
    if (description) updates.description = description;
    if (dateTime) updates.dateTime = new Date(dateTime);
    if (endDateTime) updates.endDateTime = new Date(endDateTime);
    if (venue) updates.venue = venue;
    if (category) updates.category = category;
    if (image !== undefined) updates.image = image;

    // Update ticket types — validate capacity against sold
    if (ticketTypes) {
      const capacityError = validateTicketTypeCapacityUpdate(ticketTypes, event.ticketTypes);
      if (capacityError) {
        return { success: false, error: capacityError };
      }

      updates.ticketTypes = ticketTypes.map(newTT => {
        const existing = event.ticketTypes.find(t => t.type === newTT.type);
        return {
          type: newTT.type,
          price: newTT.price,
          capacity: newTT.capacity,
          sold: existing ? existing.sold : 0
        };
      });
    }

    const updatedEvent = await eventRepository.update(eventId, updates);
    return { success: true, event: updatedEvent };
  }

  /**
   * Update event status
   */
  async updateEventStatus(eventId, organizerId, userRole, status) {
    const event = await eventRepository.findByIdRaw(eventId);
    if (!event) {
      return { success: false, error: 'Event not found.' };
    }

    if (event.organizerId.toString() !== organizerId.toString() && userRole !== 'admin') {
      return { success: false, error: 'You can only manage your own events.' };
    }

    const statusError = validateEventStatus(status);
    if (statusError) {
      return { success: false, error: statusError };
    }

    const updatedEvent = await eventRepository.updateStatus(eventId, status);
    return { success: true, event: updatedEvent, message: `Event ${status}.` };
  }

  /**
   * Cancel event (soft delete)
   */
  async cancelEvent(eventId, organizerId, userRole) {
    const event = await eventRepository.findByIdRaw(eventId);
    if (!event) {
      return { success: false, error: 'Event not found.' };
    }

    if (event.organizerId.toString() !== organizerId.toString() && userRole !== 'admin') {
      return { success: false, error: 'You can only cancel your own events.' };
    }

    const updatedEvent = await eventRepository.updateStatus(eventId, EVENT_STATUS.CANCELLED);
    return { 
      success: true, 
      event: updatedEvent, 
      message: 'Event cancelled. Records were preserved for audit history.' 
    };
  }

  /**
   * Get organizer's events
   */
  async getOrganizerEvents(organizerId) {
    const events = await eventRepository.findByOrganizer(organizerId);
    return { success: true, events };
  }

  /**
   * Get all events (admin)
   */
  async getAllEvents(filters) {
    return await eventRepository.findAll(filters);
  }
}

module.exports = new EventService();
