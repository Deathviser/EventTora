/**
 * Data Transfer Objects for User operations
 * Defines the shape of data for user-related operations
 */

/**
 * User response DTO (excludes sensitive data)
 */
class UserResponseDTO {
  constructor(user) {
    this.id = user._id;
    this.name = user.name;
    this.email = user.email;
    this.role = user.role;
    this.isActive = user.isActive;
    this.createdAt = user.createdAt;
    this.updatedAt = user.updatedAt;
  }
}

/**
 * Register request DTO
 */
class RegisterDTO {
  constructor(data) {
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.role = data.role || 'attendee';
  }

  validate() {
    const errors = [];
    
    if (!this.name) errors.push('Name is required');
    if (!this.email) errors.push('Email is required');
    if (!this.password) errors.push('Password is required');
    if (this.password && this.password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }

    return errors;
  }
}

/**
 * Login request DTO
 */
class LoginDTO {
  constructor(data) {
    this.email = data.email;
    this.password = data.password;
  }

  validate() {
    const errors = [];
    
    if (!this.email) errors.push('Email is required');
    if (!this.password) errors.push('Password is required');

    return errors;
  }
}

/**
 * Auth response DTO
 */
class AuthResponseDTO {
  constructor(user, token) {
    this.user = new UserResponseDTO(user);
    this.token = token;
  }
}

module.exports = {
  UserResponseDTO,
  RegisterDTO,
  LoginDTO,
  AuthResponseDTO
};
