const { adminService } = require('../services');

// GET /api/admin/users — List all users
exports.listUsers = async (req, res) => {
  try {
    const result = await adminService.listUsers(req.query);
    res.json({
      users: result.users,
      pagination: {
        current: result.page,
        pages: result.pages,
        total: result.total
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
    const result = await adminService.changeUserRole(req.params.id, req.user._id, role);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({ message: result.message, user: result.user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change user role.' });
  }
};

// PUT /api/admin/users/:id/status — Activate/deactivate user
exports.changeUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;
    const result = await adminService.changeUserStatus(req.params.id, req.user._id, isActive);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({ message: result.message, user: result.user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user status.' });
  }
};

// GET /api/admin/events — All events (all statuses)
exports.listAllEvents = async (req, res) => {
  try {
    const result = await adminService.listAllEvents(req.query);
    res.json({
      events: result.events,
      pagination: {
        current: result.page,
        pages: result.pages,
        total: result.total
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events.' });
  }
};

// GET /api/admin/stats — Platform-wide statistics
exports.getPlatformStats = async (req, res) => {
  try {
    const result = await adminService.getPlatformStats();
    res.json({ stats: result.stats });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch platform stats.' });
  }
};

// DELETE /api/admin/users/:id — Permanently delete a user account
exports.deleteUser = async (req, res) => {
  try {
    const result = await adminService.deleteUser(req.params.id, req.user._id);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({ message: result.message });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user.' });
  }
};
