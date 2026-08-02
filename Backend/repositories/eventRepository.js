/**
 * Event Repository
 * Handles all database operations for events
 */

const Event = require('../models/Event');

class EventRepository {
  /**
   * Find event by ID
   */
  async findById(eventId) {
    return await Event.findById(eventId).populate('organizerId', 'name email');
  }

  /**
   * Find event by ID without population
   */
  async findByIdRaw(eventId) {
    return await Event.findById(eventId);
  }

  /**
   * Find events by organizer
   */
  async findByOrganizer(organizerId) {
    return await Event.find({ organizerId })
      .sort({ createdAt: -1 })
      .populate('organizerId', 'name email');
  }

  /**
   * Find published events with filters
   */
  async findPublished(filters = {}) {
    const { search, category, page = 1, limit = 12, sort = 'dateTime' } = filters;

    const query = { status: { $in: ['published', 'sold_out'] } };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let sortObj = { dateTime: 1 };
    if (sort === 'newest') sortObj = { createdAt: -1 };
    if (sort === 'price_low') sortObj = { 'ticketTypes.price': 1 };
    if (sort === 'price_high') sortObj = { 'ticketTypes.price': -1 };

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organizerId', 'name email')
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit)),
      Event.countDocuments(query)
    ]);

    return { events, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) };
  }

  /**
   * Find all events (admin)
   */
  async findAll(filters = {}) {
    const { search, status, page = 1, limit = 20 } = filters;

    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } }
      ];
    }
    if (status && status !== 'all') {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organizerId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Event.countDocuments(query)
    ]);

    return { events, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) };
  }

  /**
   * Create new event
   */
  async create(eventData) {
    const event = new Event(eventData);
    await event.save();
    await event.populate('organizerId', 'name email');
    return event;
  }

  /**
   * Update event
   */
  async update(eventId, updateData) {
    const event = await Event.findByIdAndUpdate(
      eventId,
      updateData,
      { new: true, runValidators: true }
    ).populate('organizerId', 'name email');
    return event;
  }

  /**
   * Update event status
   */
  async updateStatus(eventId, status) {
    const event = await Event.findByIdAndUpdate(
      eventId,
      { status },
      { new: true }
    ).populate('organizerId', 'name email');
    return event;
  }

  /**
   * Count events by status
   */
  async countByStatus(status) {
    return await Event.countDocuments({ status });
  }

  /**
   * Count all events
   */
  async countAll() {
    return await Event.countDocuments();
  }
}

module.exports = new EventRepository();
