/**
 * Role constants for the application
 * Defines all valid user roles and their permissions
 */

const ROLES = {
  ADMIN: 'admin',
  ORGANIZER: 'organizer',
  USER: 'user',
  ATTENDEE: 'attendee'
};

const ROLE_HIERARCHY = {
  [ROLES.ADMIN]: 3,
  [ROLES.ORGANIZER]: 2,
  [ROLES.USER]: 1,
  [ROLES.ATTENDEE]: 1
};

const PUBLIC_REGISTRATION_ROLES = [ROLES.ATTENDEE, ROLES.ORGANIZER];

const ADMIN_CHANGEABLE_ROLES = [ROLES.ADMIN, ROLES.ORGANIZER, ROLES.USER];

module.exports = {
  ROLES,
  ROLE_HIERARCHY,
  PUBLIC_REGISTRATION_ROLES,
  ADMIN_CHANGEABLE_ROLES
};
