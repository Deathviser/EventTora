const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

// GET /api/admin/users — List all users
exports.listUsers = async (req, res) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (role && role !== 'all') {
      query.role = role;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      User.countDocuments(query)
    ]);

    res.json({
      users,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
};

// PUT /api/admin/users/:id/role — Change user role
exports.changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const allowedRoles = ['admin', 'organizer', 'attendee', 'staff'];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ error: `Role must be one of: ${allowedRoles.join(', ')}` });
    }

    // Prevent self-demotion
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot change your own role.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({ message: `User role updated to ${role}.`, user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change user role.' });
  }
};

// PUT /api/admin/users/:id/status — Activate/deactivate user
exports.changeUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    // Prevent self-deactivation
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot deactivate your own account.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(isActive) },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({
      message: `User ${isActive ? 'activated' : 'deactivated'}.`,
      user
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user status.' });
  }
};

// GET /api/admin/events — All events (all statuses)
exports.listAllEvents = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { venue: { $regex: search, $options: 'i' } }
      ];
    }
    if (status && status !== 'all') {
      query.status = status;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [events, total] = await Promise.all([
      Event.find(query)
        .populate('organizerId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Event.countDocuments(query)
    ]);

    res.json({
      events,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events.' });
  }
};

// GET /api/admin/stats — Platform-wide statistics
exports.getPlatformStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalEvents,
      publishedEvents,
      totalBookings,
      revenueAgg,
      usersByRole
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Event.countDocuments(),
      Event.countDocuments({ status: 'published' }),
      Booking.countDocuments({ paymentStatus: 'completed' }),
      Booking.aggregate([
        { $match: { paymentStatus: 'completed' } },
        { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      User.aggregate([
        { $group: { _id: '$role', count: { $sum: 1 } } }
      ])
    ]);

    const roleDistribution = {};
    usersByRole.forEach(r => { roleDistribution[r._id] = r.count; });

    res.json({
      stats: {
        totalUsers,
        activeUsers,
        totalEvents,
        publishedEvents,
        totalBookings,
        totalRevenue: revenueAgg.length > 0 ? revenueAgg[0].total : 0,
        roleDistribution
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch platform stats.' });
  }
};
