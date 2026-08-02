/**
 * Authentication Service
 * Business logic for authentication operations
 */

const jwt = require('jsonwebtoken');
const { userRepository } = require('../repositories');
const { validateRegistration, validateLogin, validatePasswordChange, normalizeEmail, validateRoleChange } = require('../validators');
const { PUBLIC_REGISTRATION_ROLES, ADMIN_CHANGEABLE_ROLES } = require('../constants');

class AuthService {
  /**
   * Generate JWT token
   */
  generateToken(user) {
    return jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
  }

  /**
   * Register new user
   */
  async register(userData) {
    // Validate registration data
    const validation = validateRegistration(userData);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const { name, email, password, role } = userData;

    // Check if user already exists
    const normalizedEmail = normalizeEmail(email);
    const existingUser = await userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    // Only allow attendee and organizer registration publicly
    const userRole = PUBLIC_REGISTRATION_ROLES.includes(role) ? role : 'attendee';

    // Create user
    const user = await userRepository.create({
      name,
      email: normalizedEmail,
      passwordHash: password, // Will be hashed by pre-save hook
      role: userRole
    });

    // Generate token
    const token = this.generateToken(user);

    return { success: true, user, token };
  }

  /**
   * Login user
   */
  async login(email, password) {
    // Validate login data
    const validation = validateLogin({ email, password });
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Find user
    const user = await userRepository.findByEmail(email.toLowerCase());
    if (!user) {
      return { success: false, error: 'Invalid email or password.' };
    }

    if (!user.isActive) {
      return { success: false, error: 'Account has been deactivated. Contact admin.' };
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return { success: false, error: 'Invalid email or password.' };
    }

    // Generate token
    const token = this.generateToken(user);

    return { success: true, user, token };
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, updateData) {
    const { name, email } = updateData;
    const updates = {};

    if (name) updates.name = name;
    if (email) {
      // Check if email is taken by another user
      const existing = await userRepository.findByEmail(email.toLowerCase());
      if (existing && existing._id.toString() !== userId.toString()) {
        return { success: false, error: 'Email is already in use.' };
      }
      updates.email = email.toLowerCase();
    }

    const user = await userRepository.update(userId, updates);
    return { success: true, user };
  }

  /**
   * Change password
   */
  async changePassword(userId, currentPassword, newPassword) {
    // Validate password change data
    const validation = validatePasswordChange({ currentPassword, newPassword });
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    // Get user with password
    const user = await userRepository.findById(userId);
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return { success: false, error: 'Current password is incorrect.' };
    }

    user.passwordHash = newPassword; // Will be hashed by pre-save hook
    await user.save();

    return { success: true };
  }
}

module.exports = new AuthService();
