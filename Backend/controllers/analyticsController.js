const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Ticket = require('../models/Ticket');
const Payment = require('../models/Payment');
const { generateAnalyticsCSV } = require('../utils/csvExporter');

// GET /api/analytics/:eventId — Event analytics
exports.getEventAnalytics = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    // Authorization: organizer of event or admin
    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    // Get bookings
    const bookings = await Booking.find({
      eventId: event._id,
      paymentStatus: 'completed'
    });

    // Get tickets
    const tickets = await Ticket.find({ eventId: event._id });

    // Calculate analytics
    const totalSold = bookings.reduce((sum, b) => sum + b.quantity, 0);
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const totalCheckedIn = tickets.filter(t => t.checkInStatus === 'checked_in').length;
    const checkInRate = totalSold > 0 ? ((totalCheckedIn / totalSold) * 100).toFixed(1) : 0;

    // Ticket breakdown by type
    const ticketBreakdown = event.ticketTypes.map(tt => ({
      type: tt.type,
      price: tt.price,
      capacity: tt.capacity,
      sold: tt.sold,
      remaining: tt.capacity - tt.sold,
      revenue: tt.sold * tt.price
    }));

    // Sales over time (group by date)
    const salesByDate = {};
    bookings.forEach(b => {
      const dateKey = new Date(b.createdAt).toISOString().split('T')[0];
      if (!salesByDate[dateKey]) {
        salesByDate[dateKey] = { date: dateKey, count: 0, revenue: 0 };
      }
      salesByDate[dateKey].count += b.quantity;
      salesByDate[dateKey].revenue += b.totalAmount;
    });
    const salesTimeline = Object.values(salesByDate).sort((a, b) => a.date.localeCompare(b.date));

    // Revenue by ticket type (for pie chart)
    const revenueByType = ticketBreakdown.map(t => ({
      label: t.type,
      value: t.revenue
    }));

    res.json({
      analytics: {
        eventTitle: event.title,
        eventDate: event.dateTime,
        totalSold,
        totalRevenue,
        totalCheckedIn,
        totalCapacity: event.totalCapacity,
        checkInRate: parseFloat(checkInRate),
        ticketBreakdown,
        salesTimeline,
        revenueByType,
        totalBookings: bookings.length
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics.' });
  }
};

// GET /api/analytics/:eventId/checkins — Real-time check-in counts
exports.getCheckInCounts = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const tickets = await Ticket.find({ eventId: event._id });
    const totalTickets = tickets.length;
    const checkedIn = tickets.filter(t => t.checkInStatus === 'checked_in').length;
    const notCheckedIn = totalTickets - checkedIn;

    // Check-ins by time (hourly)
    const checkInsByHour = {};
    tickets
      .filter(t => t.checkInStatus === 'checked_in' && t.checkInTime)
      .forEach(t => {
        const hour = new Date(t.checkInTime).getHours();
        const key = `${hour.toString().padStart(2, '0')}:00`;
        checkInsByHour[key] = (checkInsByHour[key] || 0) + 1;
      });

    res.json({
      checkIns: {
        total: totalTickets,
        checkedIn,
        notCheckedIn,
        rate: totalTickets > 0 ? ((checkedIn / totalTickets) * 100).toFixed(1) : 0,
        byHour: checkInsByHour
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch check-in counts.' });
  }
};

// GET /api/analytics/:eventId/export — Export CSV
exports.exportCSV = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found.' });
    }

    if (event.organizerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const bookings = await Booking.find({ eventId: event._id, paymentStatus: 'completed' });
    const tickets = await Ticket.find({ eventId: event._id });

    const totalSold = bookings.reduce((sum, b) => sum + b.quantity, 0);
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const totalCheckedIn = tickets.filter(t => t.checkInStatus === 'checked_in').length;
    const checkInRate = totalSold > 0 ? ((totalCheckedIn / totalSold) * 100).toFixed(1) : 0;

    const ticketBreakdown = event.ticketTypes.map(tt => ({
      type: tt.type,
      sold: tt.sold,
      capacity: tt.capacity,
      revenue: `INR ${tt.sold * tt.price}`
    }));

    const csv = generateAnalyticsCSV(event.title, {
      totalSold,
      totalRevenue,
      totalCheckedIn,
      checkInRate,
      ticketBreakdown
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${event.title.replace(/[^a-z0-9]/gi, '_')}_analytics.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: 'Failed to export analytics.' });
  }
};

// GET /api/analytics/platform/overview — Platform-wide stats (Admin)
exports.getPlatformOverview = async (req, res) => {
  try {
    const [totalUsers, totalEvents, totalBookings, totalRevenue] = await Promise.all([
      require('../models/User').countDocuments(),
      Event.countDocuments(),
      Booking.countDocuments({ paymentStatus: 'completed' }),
      Booking.aggregate([
        { $match: { paymentStatus: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ])
    ]);

    const publishedEvents = await Event.countDocuments({ status: 'published' });
    const totalTicketsCheckedIn = await Ticket.countDocuments({ checkInStatus: 'checked_in' });

    res.json({
      platform: {
        totalUsers,
        totalEvents,
        publishedEvents,
        totalBookings,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
        totalTicketsCheckedIn
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch platform overview.' });
  }
};
