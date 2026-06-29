const Event = require('../models/Event');

// GET /api/events — List published events (public)
exports.listEvents = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 12, sort = 'dateTime' } = req.query;

    const query = { status: 'published' };

    // Search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (category && category !== 'all') {
      query.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Sort options
    let sortObj = { dateTime: 1 }; // upcoming first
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

    res.json({
      events,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events.' });
  }
};

// GET /api/events/:id — Event details (public)
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizerId', 'name email');

    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    res.json({ event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch event.' });
  }
};

// POST /api/events — Create event (Organizer)
exports.createEvent = async (req, res) => {
  try {
    const { title, description, dateTime, endDateTime, venue, category, ticketTypes, image } = req.body;

    // Validate required fields
    if (!title || !description || !dateTime || !venue || !category || !ticketTypes) {
      return res.status(400).json({ error: 'All required fields must be provided.' });
    }

    // Validate ticket types
    if (!Array.isArray(ticketTypes) || ticketTypes.length === 0) {
      return res.status(400).json({ error: 'At least one ticket type is required.' });
    }

    for (const tt of ticketTypes) {
      if (!tt.type || tt.price === undefined || !tt.capacity) {
        return res.status(400).json({ error: 'Each ticket type must have type, price, and capacity.' });
      }
      if (tt.price < 0) {
        return res.status(400).json({ error: 'Ticket price cannot be negative.' });
      }
      if (tt.capacity < 1) {
        return res.status(400).json({ error: 'Ticket capacity must be at least 1.' });
      }
    }

    const event = new Event({
      organizerId: req.user._id,
      title,
      description,
      dateTime: new Date(dateTime),
      endDateTime: endDateTime ? new Date(endDateTime) : undefined,
      venue,
      category,
      ticketTypes: ticketTypes.map(tt => ({ ...tt, sold: 0 })),
      image: image || '',
      status: 'draft'
    });

    await event.save();
    await event.populate('organizerId', 'name email');

    res.status(201).json({ message: 'Event created successfully.', event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event.' });
  }
};

// PUT /api/events/:id — Update event (Organizer)
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    // Check ownership
    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only edit your own events.' });
    }

    const { title, description, dateTime, endDateTime, venue, category, ticketTypes, image } = req.body;

    if (title) event.title = title;
    if (description) event.description = description;
    if (dateTime) event.dateTime = new Date(dateTime);
    if (endDateTime) event.endDateTime = new Date(endDateTime);
    if (venue) event.venue = venue;
    if (category) event.category = category;
    if (image !== undefined) event.image = image;

    // Update ticket types — validate capacity against sold
    if (ticketTypes) {
      for (const newTT of ticketTypes) {
        const existing = event.ticketTypes.find(t => t.type === newTT.type);
        if (existing && newTT.capacity < existing.sold) {
          return res.status(400).json({
            error: `Cannot reduce capacity of "${newTT.type}" below sold count (${existing.sold}).`
          });
        }
      }
      event.ticketTypes = ticketTypes.map(newTT => {
        const existing = event.ticketTypes.find(t => t.type === newTT.type);
        return {
          type: newTT.type,
          price: newTT.price,
          capacity: newTT.capacity,
          sold: existing ? existing.sold : 0
        };
      });
    }

    await event.save();
    await event.populate('organizerId', 'name email');

    res.json({ message: 'Event updated.', event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update event.' });
  }
};

// PATCH /api/events/:id/status — Publish/unpublish/cancel (Organizer)
exports.updateEventStatus = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only manage your own events.' });
    }

    const { status } = req.body;
    const allowedStatuses = ['draft', 'published', 'unpublished', 'cancelled'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${allowedStatuses.join(', ')}` });
    }

    event.status = status;
    await event.save();

    res.json({ message: `Event ${status}.`, event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update event status.' });
  }
};

// DELETE /api/events/:id — Delete event (Organizer)
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only delete your own events.' });
    }

    // Check if any tickets have been sold
    const totalSold = event.ticketTypes.reduce((sum, t) => sum + t.sold, 0);
    if (totalSold > 0) {
      return res.status(400).json({ error: 'Cannot delete an event with sold tickets. Cancel it instead.' });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event.' });
  }
};

// GET /api/events/organizer/my-events — Organizer's events
exports.getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizerId: req.user._id })
      .sort({ createdAt: -1 })
      .populate('organizerId', 'name email');

    res.json({ events });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch your events.' });
  }
};
