const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const { bookingService } = require('./services');

async function test() {
  await mongoose.connect('mongodb://127.0.0.1/eventtora');
  console.log('Connected to MongoDB');

  // Let's find John User
  const User = mongoose.model('User');
  const user = await User.findOne({ email: 'user@ems.com' });
  if (!user) {
    console.error('John User not found!');
    return;
  }
  console.log('Found user:', user.name, user._id);

  // Let's find the latest booking ID
  const Booking = mongoose.model('Booking');
  const latestBooking = await Booking.findOne().sort({ createdAt: -1 });
  if (!latestBooking) {
    console.error('No bookings found!');
    return;
  }
  console.log('Found latest booking:', latestBooking._id, latestBooking.userId);

  try {
    // Run the booking service details logic directly with owner
    const result = await bookingService.getBookingDetails(
      latestBooking._id,
      latestBooking.userId,
      'user'
    );
    console.log('Result:', result);
  } catch (err) {
    console.error('Error during getBookingDetails:', err);
  }

  await mongoose.disconnect();
}

test().catch(console.error);
