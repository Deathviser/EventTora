const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking ID is required']
  },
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
    required: true,
    trim: true
  },
  attendee: {
    name: {
      type: String,
      required: true,
      trim: true
    },
    age: {
      type: Number,
      required: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    }
  },
  qrCode: {
    type: String, // Base64 data URI of the QR image
    default: ''
  },
  qrData: {
    type: String, // Encoded data string inside the QR
    default: ''
  },
  checkInStatus: {
    type: String,
    enum: ['not_checked_in', 'checked_in'],
    default: 'not_checked_in'
  },
  checkInTime: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient lookups
ticketSchema.index({ bookingId: 1 });
ticketSchema.index({ eventId: 1 });
ticketSchema.index({ qrData: 1 });
ticketSchema.index({ userId: 1 });

const Ticket = mongoose.model('Ticket', ticketSchema);

module.exports = Ticket;
