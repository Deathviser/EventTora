/**
 * Authentication validation functions
 * Extracted from authController for better separation of concerns
 */

const { PUBLIC_REGISTRATION_ROLES, ADMIN_CHANGEABLE_ROLES } = require('../constants/roles');

/**
 * Validate registration data
 * @param {Object} data - Registration data
 * @returns {Object} Validation result with error and valid flag
 */
const validateRegistration = (data) => {
  const { name, email, password, role } = data;

  if (!name || !email || !password) {
    return { valid: false, error: 'Name, email, and password are required.' };
  }

  if (password.length < 6) {
    return { valid: false, error: 'Password must be at least 6 characters.' };
  }

  if (!PUBLIC_REGISTRATION_ROLES.includes(role) && role) {
    return { valid: false, error: `Role must be one of: ${PUBLIC_REGISTRATION_ROLES.join(', ')}` };
  }

  return { valid: true };
};

/**
 * Validate login data
 * @param {Object} data - Login data
 * @returns {Object} Validation result with error and valid flag
 */
const validateLogin = (data) => {
  const { email, password } = data;

  if (!email || !password) {
    return { valid: false, error: 'Email and password are required.' };
  }

  return { valid: true };
};

/**
 * Validate password change data
 * @param {Object} data - Password change data
 * @returns {Object} Validation result with error and valid flag
 */
const validatePasswordChange = (data) => {
  const { currentPassword, newPassword } = data;

  if (!currentPassword || !newPassword) {
    return { valid: false, error: 'Current and new passwords are required.' };
  }

  if (newPassword.length < 6) {
    return { valid: false, error: 'New password must be at least 6 characters.' };
  }

  return { valid: true };
};

/**
 * Validate role change for admin
 * @param {string} role - Role to change to
 * @returns {Object} Validation result with error and valid flag
 */
const validateRoleChange = (role) => {
  if (!ADMIN_CHANGEABLE_ROLES.includes(role)) {
    return { valid: false, error: `Role must be one of: ${ADMIN_CHANGEABLE_ROLES.join(', ')}` };
  }
  return { valid: true };
};

/**
 * Normalize email address
 * @param {string} email - Email to normalize
 * @returns {string} Normalized email
 */
const normalizeEmail = (email) => {
  return email.trim().toLowerCase();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validatePasswordChange,
  validateRoleChange,
  normalizeEmail
};
