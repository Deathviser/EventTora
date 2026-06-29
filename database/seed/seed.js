/**
 * Database Seed Script
 * Creates demo users, events, bookings, tickets with QR codes
 */
const path = require('path');
// Resolve node_modules from Backend directory
module.paths.unshift(path.join(__dirname, '../../Backend/node_modules'));
require('dotenv').config({ path: path.join(__dirname, '../../Backend/.env') });
const mongoose = require('mongoose');
const User = require('../../Backend/models/User');
const Event = require('../../Backend/models/Event');
const Booking = require('../../Backend/models/Booking');
const Ticket = require('../../Backend/models/Ticket');
const Payment = require('../../Backend/models/Payment');
const { generateQR } = require('../../Backend/utils/qrGenerator');

const seed = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Event.deleteMany({}),
      Booking.deleteMany({}),
      Ticket.deleteMany({}),
      Payment.deleteMany({})
    ]);
    console.log('🗑️  Cleared existing data');

    // ─── Create Users ───
    const users = await User.create([
      { name: 'Admin User', email: 'admin@ems.com', passwordHash: 'admin123', role: 'admin' },
      { name: 'Sarah Organizer', email: 'organizer@ems.com', passwordHash: 'organizer123', role: 'organizer' },
      { name: 'Mike Events', email: 'organizer2@ems.com', passwordHash: 'organizer123', role: 'organizer' },
      { name: 'John Attendee', email: 'attendee@ems.com', passwordHash: 'attendee123', role: 'attendee' },
      { name: 'Jane Smith', email: 'attendee2@ems.com', passwordHash: 'attendee123', role: 'attendee' },
      { name: 'Bob Wilson', email: 'attendee3@ems.com', passwordHash: 'attendee123', role: 'attendee' },
      { name: 'Staff Member', email: 'staff@ems.com', passwordHash: 'staff123', role: 'staff' }
    ]);

    const [admin, organizer1, organizer2, attendee1, attendee2, attendee3, staff] = users;
    console.log(`👥 Created ${users.length} users`);

    // ─── Create Events ───
    const now = new Date();
    const future = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    const past = (days) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    const events = await Event.create([
      {
        organizerId: organizer1._id,
        title: 'TechCon 2024 — Future of AI',
        description: 'Join the largest technology conference in the region! Featuring keynotes from industry leaders, hands-on workshops on AI, Machine Learning, and Cloud Computing. Network with thousands of tech professionals and discover cutting-edge innovations.\n\nTopics include:\n• Artificial Intelligence & Deep Learning\n• Cloud Architecture at Scale\n• DevOps & Platform Engineering\n• Cybersecurity Trends\n• Open Source Ecosystem',
        dateTime: future(15),
        endDateTime: future(17),
        venue: 'Convention Center, Silicon Valley',
        category: 'conference',
        ticketTypes: [
          { type: 'General', price: 49.99, capacity: 500, sold: 0 },
          { type: 'VIP', price: 149.99, capacity: 100, sold: 0 },
          { type: 'Student', price: 19.99, capacity: 200, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer1._id,
        title: 'Neon Nights — EDM Music Festival',
        description: 'Experience the most electrifying music festival of the year! Three stages, 20+ DJs, immersive light shows, and an unforgettable night of electronic dance music. Featuring world-renowned artists and emerging talent.\n\nLineup includes top international DJs performing across three stages with state-of-the-art sound systems and visual effects.',
        dateTime: future(30),
        endDateTime: future(31),
        venue: 'Sunset Arena, Miami Beach',
        category: 'concert',
        ticketTypes: [
          { type: 'General Admission', price: 79.99, capacity: 3000, sold: 0 },
          { type: 'VIP Lounge', price: 199.99, capacity: 500, sold: 0 },
          { type: 'Backstage Pass', price: 499.99, capacity: 50, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer2._id,
        title: 'Full-Stack Web Development Bootcamp',
        description: 'Intensive 2-day workshop covering modern web development from front to back. Build a complete web application using HTML, CSS, JavaScript, Node.js, Express, and MongoDB. Perfect for beginners and intermediate developers looking to level up.\n\nYou will learn:\n• Responsive UI Design\n• REST API Development\n• Database Design with MongoDB\n• Authentication & Security\n• Deployment Best Practices',
        dateTime: future(7),
        endDateTime: future(8),
        venue: 'TechHub Coworking, Downtown NYC',
        category: 'workshop',
        ticketTypes: [
          { type: 'Standard', price: 99.99, capacity: 50, sold: 0 },
          { type: 'Premium (1:1 Mentoring)', price: 199.99, capacity: 10, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer2._id,
        title: 'Startup Pitch Night',
        description: 'Watch 10 exciting startups pitch their ideas to a panel of top investors! Network with entrepreneurs, angel investors, and venture capitalists. Light refreshments and networking mixer included.\n\nPerfect for aspiring entrepreneurs, investors looking for the next big thing, and anyone interested in the startup ecosystem.',
        dateTime: future(10),
        venue: 'Innovation Hub, San Francisco',
        category: 'meetup',
        ticketTypes: [
          { type: 'Free Entry', price: 0, capacity: 200, sold: 0 },
          { type: 'VIP Networking', price: 29.99, capacity: 50, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer1._id,
        title: 'Digital Art Exhibition — Pixels & Dreams',
        description: 'Explore the intersection of technology and art in this stunning exhibition featuring digital masterpieces, interactive installations, and NFT showcases from 50+ international artists. Immersive rooms, VR experiences, and live digital art creation sessions.',
        dateTime: future(20),
        endDateTime: future(25),
        venue: 'Modern Art Museum, London',
        category: 'exhibition',
        ticketTypes: [
          { type: 'Day Pass', price: 24.99, capacity: 300, sold: 0 },
          { type: 'Season Pass', price: 79.99, capacity: 100, sold: 0 }
        ],
        status: 'published'
      },
      {
        organizerId: organizer1._id,
        title: 'Past Conference — DevOps Summit',
        description: 'This conference already happened. Used for demo/analytics testing.',
        dateTime: past(5),
        endDateTime: past(4),
        venue: 'Tech Park, Austin TX',
        category: 'conference',
        ticketTypes: [
          { type: 'General', price: 39.99, capacity: 200, sold: 85 },
          { type: 'VIP', price: 99.99, capacity: 50, sold: 30 }
        ],
        status: 'published'
      }
    ]);

    console.log(`📋 Created ${events.length} events`);

    // ─── Create Bookings & Tickets for past event ───
    const pastEvent = events[5]; // DevOps Summit

    // Create some bookings for the past event
    const bookingsData = [
      { userId: attendee1._id, ticketType: 'General', quantity: 2, totalAmount: 79.98 },
      { userId: attendee2._id, ticketType: 'VIP', quantity: 1, totalAmount: 99.99 },
      { userId: attendee3._id, ticketType: 'General', quantity: 3, totalAmount: 119.97 },
      { userId: attendee1._id, ticketType: 'VIP', quantity: 2, totalAmount: 199.98 }
    ];

    for (const bd of bookingsData) {
      const booking = new Booking({
        eventId: pastEvent._id,
        userId: bd.userId,
        ticketType: bd.ticketType,
        quantity: bd.quantity,
        totalAmount: bd.totalAmount,
        paymentStatus: 'completed'
      });
      await booking.save();

      // Create payment
      await Payment.create({
        bookingId: booking._id,
        gatewayTxnId: `MOCK-SEED-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        amount: bd.totalAmount,
        status: 'success',
        method: 'mock_card'
      });

      // Create tickets with QR codes
      for (let i = 0; i < bd.quantity; i++) {
        const ticket = new Ticket({
          bookingId: booking._id,
          eventId: pastEvent._id,
          userId: bd.userId,
          ticketType: bd.ticketType
        });
        await ticket.save();

        const { qrData, qrCode } = await generateQR(ticket._id, booking.bookingReference);
        ticket.qrData = qrData;
        ticket.qrCode = qrCode;

        // Randomly mark some as checked in
        if (Math.random() > 0.3) {
          ticket.checkInStatus = 'checked_in';
          ticket.checkInTime = new Date(pastEvent.dateTime.getTime() + Math.random() * 3600000);
        }
        await ticket.save();
      }
    }

    // Also create a booking for an upcoming event (TechCon) so attendee has tickets to view
    const techCon = events[0];
    const upcomingBooking = new Booking({
      eventId: techCon._id,
      userId: attendee1._id,
      ticketType: 'General',
      quantity: 2,
      totalAmount: 99.98,
      paymentStatus: 'completed'
    });
    await upcomingBooking.save();

    // Update sold count
    const genTicketType = techCon.ticketTypes.find(t => t.type === 'General');
    if (genTicketType) genTicketType.sold += 2;
    await techCon.save();

    await Payment.create({
      bookingId: upcomingBooking._id,
      gatewayTxnId: 'MOCK-SEED-UPCOMING1',
      amount: 99.98,
      status: 'success',
      method: 'mock_card'
    });

    for (let i = 0; i < 2; i++) {
      const ticket = new Ticket({
        bookingId: upcomingBooking._id,
        eventId: techCon._id,
        userId: attendee1._id,
        ticketType: 'General'
      });
      await ticket.save();
      const { qrData, qrCode } = await generateQR(ticket._id, upcomingBooking.bookingReference);
      ticket.qrData = qrData;
      ticket.qrCode = qrCode;
      await ticket.save();
    }

    console.log('🎫 Created bookings, payments, and tickets with QR codes');

    // ─── Summary ───
    console.log('\n════════════════════════════════════════');
    console.log('  ✅ Database seeded successfully!');
    console.log('════════════════════════════════════════');
    console.log('\n📧 Demo Credentials:');
    console.log('  Admin:     admin@ems.com     / admin123');
    console.log('  Organizer: organizer@ems.com  / organizer123');
    console.log('  Attendee:  attendee@ems.com   / attendee123');
    console.log('  Staff:     staff@ems.com      / staff123');
    console.log('\n🚀 Run: npm run dev');
    console.log('🌐 Open: http://localhost:8080\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();
