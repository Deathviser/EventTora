const router = require('express').Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/roleGuard');
const {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  updateEventStatus,
  deleteEvent,
  getMyEvents
} = require('../controllers/eventController');

// Public routes
router.get('/', listEvents);
router.get('/organizer/my-events', auth, authorize('organizer', 'admin'), getMyEvents);
router.get('/:id', getEvent);

// Organizer routes
router.post('/', auth, authorize('organizer', 'admin'), createEvent);
router.put('/:id', auth, authorize('organizer', 'admin'), updateEvent);
router.patch('/:id/status', auth, authorize('organizer', 'admin'), updateEventStatus);
router.delete('/:id', auth, authorize('organizer', 'admin'), deleteEvent);

module.exports = router;
