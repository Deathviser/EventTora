const { eventService } = require('../services');

// GET /api/events — List published events (public)
exports.listEvents = async (req, res) => {
  try {
    const result = await eventService.getPublishedEvents(req.query);
    res.json({
      events: result.events,
      pagination: {
        current: result.page,
        pages: result.pages,
        total: result.total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events.' });
  }
};

// GET /api/events/:id — Event details (public)
exports.getEvent = async (req, res) => {
  try {
    const result = await eventService.getEventById(req.params.id);

    if (!result.success) {
      return res.status(404).json({ error: result.error });
    }

    res.json({ event: result.event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch event.' });
  }
};

// POST /api/events — Create event (Organizer)
exports.createEvent = async (req, res) => {
  try {
    const result = await eventService.createEvent(req.user._id, req.body);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.status(201).json({ message: 'Event created and published successfully.', event: result.event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event.' });
  }
};

// PUT /api/events/:id — Update event (Organizer)
exports.updateEvent = async (req, res) => {
  try {
    const result = await eventService.updateEvent(req.params.id, req.user._id, req.user.role, req.body);

    if (!result.success) {
      return res.status(403).json({ error: result.error });
    }

    res.json({ message: 'Event updated.', event: result.event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update event.' });
  }
};

// PATCH /api/events/:id/status — Publish/unpublish/cancel (Organizer)
exports.updateEventStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const result = await eventService.updateEventStatus(req.params.id, req.user._id, req.user.role, status);

    if (!result.success) {
      return res.status(403).json({ error: result.error });
    }

    res.json({ message: result.message, event: result.event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update event status.' });
  }
};

// DELETE /api/events/:id — Delete event (Organizer)
exports.deleteEvent = async (req, res) => {
  try {
    const result = await eventService.cancelEvent(req.params.id, req.user._id, req.user.role);

    if (!result.success) {
      return res.status(403).json({ error: result.error });
    }

    res.json({ message: result.message, event: result.event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to cancel event.' });
  }
};

// GET /api/events/organizer/my-events — Organizer's events
exports.getMyEvents = async (req, res) => {
  try {
    const result = await eventService.getOrganizerEvents(req.user._id);
    res.json({ events: result.events });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch your events.' });
  }
};
