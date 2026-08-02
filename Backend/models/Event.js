const mongoose = require('mongoose');

const ticketTypeSchema = new mongoose.Schema({
  type: {
    type: String,
    required: [true, 'Ticket type name is required'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Ticket price is required'],
    min: [0, 'Price cannot be negative']
  },
  capacity: {
    type: Number,
    required: [true, 'Ticket capacity is required'],
    min: [1, 'Capacity must be at least 1']
  },
  sold: {
    type: Number,
    default: 0,
    min: 0
  }
}, { _id: true });

const eventSchema = new mongoose.Schema({
  organizerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Organizer is required']
  },
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  dateTime: {
    type: Date,
    required: [true, 'Event date and time is required']
  },
  endDateTime: {
    type: Date
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['conference', 'concert', 'workshop', 'seminar', 'sports', 'exhibition', 'meetup', 'festival', 'other'],
    default: 'other'
  },
  ticketTypes: {
    type: [ticketTypeSchema],
    validate: {
      validator: function (v) {
        return v && v.length > 0;
      },
      message: 'At least one ticket type is required'
    }
  },
  image: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'unpublished', 'sold_out', 'completed', 'cancelled'],
    default: 'draft'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual: total capacity across all ticket types
eventSchema.virtual('totalCapacity').get(function () {
  const ticketTypes = Array.isArray(this.ticketTypes) ? this.ticketTypes : [];
  return ticketTypes.reduce((sum, t) => sum + t.capacity, 0);
});

// Virtual: total sold across all ticket types
eventSchema.virtual('totalSold').get(function () {
  const ticketTypes = Array.isArray(this.ticketTypes) ? this.ticketTypes : [];
  return ticketTypes.reduce((sum, t) => sum + t.sold, 0);
});

// Virtual: total remaining across all ticket types
eventSchema.virtual('totalRemaining').get(function () {
  return this.totalCapacity - this.totalSold;
});

// Ensure virtuals are included in JSON
eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

// Index for search and filtering
eventSchema.index({ title: 'text', description: 'text', venue: 'text' });
eventSchema.index({ category: 1, status: 1, dateTime: 1 });

const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
