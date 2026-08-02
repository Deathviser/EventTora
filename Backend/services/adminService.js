/**
 * Admin Service
 * Business logic for admin operations
 */

const { userRepository, eventRepository, bookingRepository } = require('../repositories');
const { validateRoleChange, normalizeEmail } = require('../validators');
const { ADMIN_CHANGEABLE_ROLES } = require('../constants');

class AdminService {
  /**
   * List all users with filters
   */
  async listUsers(filters) {
    return await userRepository.findAll(filters);
  }

  /**
   * Change user role
   */
  async changeUserRole(targetUserId, currentUserId, newRole) {
    // Prevent self-demotion
    if (targetUserId === currentUserId.toString()) {
      return { success: false, error: 'Cannot change your own role.' };
    }

    const validation = validateRoleChange(newRole);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const user = await userRepository.updateRole(targetUserId, newRole);
    if (!user) {
      return { success: false, error: 'User not found.' };
    }

    return { success: true, user, message: `User role updated to ${newRole}.` };
  }

  /**
   * Change user active status
   */
  async changeUserStatus(targetUserId, currentUserId, isActive) {
    // Prevent self-deactivation
    if (targetUserId === currentUserId.toString()) {
      return { success: false, error: 'Cannot deactivate your own account.' };
    }

    const user = await userRepository.updateStatus(targetUserId, isActive);
    if (!user) {
      return { success: false, error: 'User not found.' };
    }

    return { 
      success: true, 
      user, 
      message: `User ${isActive ? 'activated' : 'deactivated'}.` 
    };
  }

  /**
   * Delete user
   */
  async deleteUser(targetUserId, currentUserId) {
    // Prevent self-deletion
    if (targetUserId === currentUserId.toString()) {
      return { success: false, error: 'Cannot delete your own account.' };
    }

    const user = await userRepository.delete(targetUserId);
    if (!user) {
      return { success: false, error: 'User not found.' };
    }

    return { 
      success: true, 
      message: `User "${user.name}" has been deleted successfully.` 
    };
  }

  /**
   * List all events (all statuses)
   */
  async listAllEvents(filters) {
    return await eventRepository.findAll(filters);
  }

  /**
   * Get platform-wide statistics
   */
  async getPlatformStats() {
    const [
      totalUsers,
      activeUsers,
      totalEvents,
      publishedEvents,
      totalBookings,
      revenueAgg,
      usersByRole
    ] = await Promise.all([
      userRepository.countAll(),
      userRepository.countActive(),
      eventRepository.countAll(),
      eventRepository.countByStatus('published'),
      bookingRepository.countByPaymentStatus('completed'),
      bookingRepository.getRevenueTotal(),
      userRepository.getRoleDistribution()
    ]);

    const roleDistribution = {};
    usersByRole.forEach(r => { roleDistribution[r._id] = r.count; });

    return {
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        totalEvents,
        publishedEvents,
        totalBookings,
        totalRevenue: revenueAgg,
        roleDistribution
      }
    };
  }
}

module.exports = new AdminService();
