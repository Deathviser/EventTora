/**
 * User Repository
 * Handles all database operations for users
 */

const User = require('../models/User');

class UserRepository {
  /**
   * Find user by ID
   */
  async findById(userId) {
    return await User.findById(userId);
  }

  /**
   * Find user by ID without password
   */
  async findByIdWithoutPassword(userId) {
    return await User.findById(userId).select('-passwordHash');
  }

  /**
   * Find user by email
   */
  async findByEmail(email) {
    return await User.findOne({ email });
  }

  /**
   * Find all users with filters
   */
  async findAll(filters = {}) {
    const { search, role, page = 1, limit = 20 } = filters;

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

    return { users, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) };
  }

  /**
   * Create new user
   */
  async create(userData) {
    const user = new User(userData);
    await user.save();
    return user;
  }

  /**
   * Update user
   */
  async update(userId, updateData) {
    return await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    );
  }

  /**
   * Update user role
   */
  async updateRole(userId, role) {
    return await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: true }
    ).select('-passwordHash');
  }

  /**
   * Update user active status
   */
  async updateStatus(userId, isActive) {
    return await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true }
    ).select('-passwordHash');
  }

  /**
   * Delete user
   */
  async delete(userId) {
    return await User.findByIdAndDelete(userId);
  }

  /**
   * Count all users
   */
  async countAll() {
    return await User.countDocuments();
  }

  /**
   * Count active users
   */
  async countActive() {
    return await User.countDocuments({ isActive: true });
  }

  /**
   * Get users by role distribution
   */
  async getRoleDistribution() {
    const result = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } }
    ]);
    return result;
  }
}

module.exports = new UserRepository();
