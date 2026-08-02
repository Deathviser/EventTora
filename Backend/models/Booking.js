const mongoose = require('mongoose');
const crypto = require('crypto');

const attendeeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Attendee name is required'],
    trim: true,
    minlength: [2, 'Attendee name must be at least 2 characters'],
    maxlength: [100, 'Attendee name cannot exceed 100 characters']
  },
  age: {
    type: Number,
    required: [true, 'Attendee age is required'],
    min: [1, 'Attendee age must be at least 1'],
    max: [120, 'Attendee age cannot exceed 120']
  },
  phone: {
    type: String,
    required: [true, 'Attendee phone number is required'],
    trim: true,
    match: [/^[0-9+\-\s()]{7,20}$/, 'Please provide a valid attendee phone number']
  },
  gender: {
    type: String,
    required: [true, 'Attendee gender is required'],
    enum: {
      values: ['Male', 'Female', 'Others'],
      message: 'Gender must be Male, Female, or Others'
    }
  },
  email: {
    type: String,
    required: [true, 'Attendee email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid attendee email']
  }
}, { _id: false });

const bookingSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event ID is required']
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  ticketType: {
    type: String,
    required: [true, 'Ticket type is required'],
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1'],
    max: [10, 'Maximum 10 tickets per booking']
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: 0
  },
  attendees: {
    type: [attendeeSchema],
    validate: {
      validator(value) {
        return Array.isArray(value) && value.length === this.quantity;
      },
      message: 'Attendee details must match ticket quantity'
    }
  },
  bookingReference: {
    type: String,
    unique: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  reservedUntil: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Generate unique booking reference before saving
bookingSchema.pre('save', function (next) {
  if (!this.bookingReference) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(3).toString('hex').toUpperCase();
    this.bookingReference = `EMS-${timestamp}-${random}`;
  }
  if (!this.reservedUntil) {
    // Reserve tickets for 15 minutes during checkout
    this.reservedUntil = new Date(Date.now() + 15 * 60 * 1000);
  }
  next();
});

// Index for efficient queries
bookingSchema.index({ userId: 1, createdAt: -1 });
bookingSchema.index({ eventId: 1 });
bookingSchema.index({ paymentStatus: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

module.exports = Booking;
