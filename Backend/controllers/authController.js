const { authService } = require('../services');

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const result = await authService.register(req.body);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.status(201).json({
      message: 'Registration successful.',
      token: result.token,
      user: result.user.toJSON()
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);

    if (!result.success) {
      return res.status(401).json({ error: result.error });
    }

    res.json({
      message: 'Login successful.',
      token: result.token,
      user: result.user.toJSON()
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
};

// GET /api/auth/profile
exports.getProfile = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const result = await authService.updateProfile(req.user._id, req.body);

    if (!result.success) {
      return res.status(409).json({ error: result.error });
    }

    res.json({ message: 'Profile updated.', user: result.user.toJSON() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

// PUT /api/auth/password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.user._id, currentPassword, newPassword);

    if (!result.success) {
      return res.status(401).json({ error: result.error });
    }

    res.json({ message: 'Password changed successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change password.' });
  }
};
