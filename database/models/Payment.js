const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  bookingId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: [true, 'Booking ID is required']
  },
  gatewayTxnId: {
    type: String,
    default: ''
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed'],
    default: 'pending'
  },
  method: {
    type: String,
    enum: ['mock_card', 'mock_upi', 'mock_wallet', 'free'],
    default: 'mock_card'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for lookups
paymentSchema.index({ bookingId: 1 });
paymentSchema.index({ status: 1 });

const Payment = mongoose.model('Payment', paymentSchema);

module.exports = Payment;
