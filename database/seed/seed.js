/**
 * Database seed script for EventTora.
 * Creates demo users, events, bookings, payments, and attendee-specific QR tickets.
 */
const path = require('path');

module.paths.unshift(path.join(__dirname, '../../Backend/node_modules'));
require('dotenv').config({ path: path.join(__dirname, '../../Backend/.env') });

const mongoose = require('mongoose');
const User = require('../../Backend/models/User');
const Event = require('../../Backend/models/Event');
const Booking = require('../../Backend/models/Booking');
const Ticket = require('../../Backend/models/Ticket');
const Payment = require('../../Backend/models/Payment');
const { issueTicketsForBooking } = require('../../Backend/services/ticketService');

const attendeeList = (prefix, count) => Array.from({ length: count }, (_, index) => ({
  name: `${prefix} ${index + 1}`,
  age: 21 + index,
  phone: `+91 90000 00${String(index + 1).padStart(3, '0')}`,
  gender: 'Male',
  email: `${prefix.toLowerCase().replace(/\s+/g, '_')}_${index + 1}@example.com`
}));

const createCompletedBooking = async ({ event, user, ticketType, quantity, totalAmount, attendees, checkInSome = false }) => {
  const booking = new Booking({
    eventId: event._id,
    userId: user._id,
    ticketType,
    quantity,
    totalAmount,
    attendees,
    paymentStatus: 'completed'
  });
  await booking.save();

  await Payment.create({
    bookingId: booking._id,
    gatewayTxnId: `MOCK-SEED-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    amount: totalAmount,
    status: 'success',
    method: totalAmount === 0 ? 'free' : 'mock_card'
  });

  const freshEvent = await Event.findById(event._id);
  const tickets = await issueTicketsForBooking({ booking, event: freshEvent });

  if (checkInSome) {
    for (const ticket of tickets) {
      if (Math.random() > 0.3) {
        ticket.checkInStatus = 'checked_in';
        ticket.checkInTime = new Date(event.dateTime.getTime() + Math.random() * 60 * 60 * 1000);
        await ticket.save();
      }
    }
  }

  return booking;
};

const seed = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is missing. Create Backend/.env before running the seed script.');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Promise.all([
      User.deleteMany({}),
      Event.deleteMany({}),
      Booking.deleteMany({}),
      Ticket.deleteMany({}),
      Payment.deleteMany({})
    ]);
    console.log('Cleared existing data');

    const users = await User.create([
      { name: 'Admin User', email: 'admin@ems.com', passwordHash: 'admin123', role: 'admin' },
      { name: 'Sarah Organizer', email: 'organizer@ems.com', passwordHash: 'organizer123', role: 'organizer' },
      { name: 'Mike Events', email: 'organizer2@ems.com', passwordHash: 'organizer123', role: 'organizer' },
      { name: 'John User', email: 'user@ems.com', passwordHash: 'user123', role: 'user' },
      { name: 'Jane Smith', email: 'user2@ems.com', passwordHash: 'user123', role: 'user' },
      { name: 'Bob Wilson', email: 'user3@ems.com', passwordHash: 'user123', role: 'user' }
    ]);

    const [admin, organizer1, organizer2, user1, user2, user3] = users;
    console.log(`Created ${users.length} users`);

    const now = new Date();
    const future = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const past = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const events = await Event.create([
      {
        organizerId: organizer1._id,
        title: 'TechCon 2026 - Future of AI',
        description: 'A production-style technology conference with keynotes, workshops, and networking for AI builders.',
        dateTime: future(15),
        endDateTime: future(17),
        venue: 'Convention Center, Bengaluru',
        category: 'conference',
        ticketTypes: [
          { type: 'General', price: 999, capacity: 500, sold: 0 },
          { type: 'VIP', price: 2999, capacity: 100, sold: 0 },
          { type: 'Student', price: 399, capacity: 200, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer1._id,
        title: 'Neon Nights Music Festival',
        description: 'Three stages, live artists, food zones, and QR-based entry for a high-energy music event.',
        dateTime: future(30),
        endDateTime: future(31),
        venue: 'Sunset Arena, Mumbai',
        category: 'concert',
        ticketTypes: [
          { type: 'General Admission', price: 1499, capacity: 3000, sold: 0 },
          { type: 'VIP Lounge', price: 4999, capacity: 500, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer2._id,
        title: 'Full-Stack Web Development Bootcamp',
        description: 'A hands-on bootcamp covering responsive UI, REST APIs, MongoDB, authentication, and deployment.',
        dateTime: future(7),
        endDateTime: future(8),
        venue: 'TechHub Coworking, Pune',
        category: 'workshop',
        ticketTypes: [
          { type: 'Standard', price: 1299, capacity: 50, sold: 0 },
          { type: 'Premium Mentoring', price: 2499, capacity: 10, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer2._id,
        title: 'Startup Pitch Night',
        description: 'Watch startup founders pitch to investors and meet operators from the local startup community.',
        dateTime: future(10),
        venue: 'Innovation Hub, Hyderabad',
        category: 'meetup',
        ticketTypes: [
          { type: 'Free Entry', price: 0, capacity: 200, sold: 0 },
          { type: 'VIP Networking', price: 499, capacity: 50, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer1._id,
        title: 'Digital Art Exhibition - Pixels & Dreams',
        description: 'A curated digital art exhibition with interactive installations and live artist sessions.',
        dateTime: future(20),
        endDateTime: future(25),
        venue: 'Modern Art Museum, Delhi',
        category: 'exhibition',
        ticketTypes: [
          { type: 'Day Pass', price: 399, capacity: 300, sold: 0 },
          { type: 'Season Pass', price: 1299, capacity: 100, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer1._id,
        title: 'Past Conference - DevOps Summit',
        description: 'A completed demo conference used for analytics and check-in testing.',
        dateTime: past(5),
        endDateTime: past(4),
        venue: 'Tech Park, Chennai',
        category: 'conference',
        ticketTypes: [
          { type: 'General', price: 799, capacity: 200, sold: 0 },
          { type: 'VIP', price: 1999, capacity: 50, sold: 0 }
        ],
        status: 'completed'
      }
    ]);

    console.log(`Created ${events.length} events`);

    const [techCon, , , , , pastEvent] = events;

    await createCompletedBooking({
      event: pastEvent,
      user: user1,
      ticketType: 'General',
      quantity: 2,
      totalAmount: 1598,
      attendees: attendeeList('John DevOps Guest', 2),
      checkInSome: true
    });

    await createCompletedBooking({
      event: pastEvent,
      user: user2,
      ticketType: 'VIP',
      quantity: 1,
      totalAmount: 1999,
      attendees: attendeeList('Jane VIP Guest', 1),
      checkInSome: true
    });

    await createCompletedBooking({
      event: pastEvent,
      user: user3,
      ticketType: 'General',
      quantity: 3,
      totalAmount: 2397,
      attendees: attendeeList('Bob DevOps Guest', 3),
      checkInSome: true
    });

    await createCompletedBooking({
      event: techCon,
      user: user1,
      ticketType: 'General',
      quantity: 2,
      totalAmount: 1998,
      attendees: attendeeList('John TechCon Guest', 2)
    });

    console.log('Created bookings, payments, and attendee QR tickets');
    console.log('\nDatabase seeded successfully.');
    console.log('\nDemo credentials:');
    console.log('  Admin:     admin@ems.com      / admin123');
    console.log('  Organizer: organizer@ems.com  / organizer123');
    console.log('  User:      user@ems.com       / user123');
    console.log('\nRun from Backend: npm run dev');
    console.log(`Open: http://localhost:${process.env.PORT || 8080}\n`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();
