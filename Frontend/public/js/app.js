/**
 * App - Main Shared Utility for Multi-Page Application (MPA)
 * Handles navigation injection, theme management, profile settings modal, and auth guards.
 */
const App = {
  init() {
    this.applyTheme();

    // Scroll effect for navbar
    window.addEventListener('scroll', () => {
      const navbar = document.getElementById('navbar');
      if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 20);
    });

    // Mobile menu toggle
    const toggle = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    if (toggle && navMenu) {
      toggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('active');
        toggle.classList.toggle('active', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    // Role-based auth guards based on path
    const path = window.location.pathname.replace(/\/$/, ''); // Remove trailing slash
    if (path === '/dashboard') {
      this.requireRole(['user']);
    } else if (path === '/organizer' || path === '/checkin' || path.startsWith('/analytics')) {
      this.requireRole(['organizer']);
    } else if (path === '/admin') {
      this.requireRole(['admin']);
    } else if ((path === '/login' || path === '/register') && API.isLoggedIn()) {
      window.location.href = this.getHomeRoute(API.getUser());
      return;
    }

    this.updateNav();
  },

  applyTheme() {
    const savedTheme = localStorage.getItem('eventtora_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.body?.setAttribute('data-theme', savedTheme);
    this.updateThemeIcon(savedTheme);
  },

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem('eventtora_theme', next);
    document.documentElement.setAttribute('data-theme', next);
    if (document.body) document.body.setAttribute('data-theme', next);
    this.updateThemeIcon(next);
  },

  updateThemeIcon(theme) {
    const button = document.getElementById('theme-toggle');
    if (!button) return;

    button.innerHTML = `<span class="theme-toggle-symbol" aria-hidden="true">${theme === 'dark' ? '\u263e' : '\u2600'}</span>`;
    button.setAttribute('title', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  },

  getHomeRoute(user) {
    const role = API.normalizeRole(user?.role);
    if (role === 'admin') return '/admin';
    if (role === 'organizer') return '/organizer';
    if (role === 'user') return '/events';
    return '/events';
  },

  updateNav() {
    const navLinks = document.getElementById('nav-links');
    const navAuth = document.getElementById('nav-auth');
    const user = API.getUser();
    const role = API.normalizeRole(user?.role);
    const isLoggedIn = API.isLoggedIn() && user;
    const path = window.location.pathname;

    let links = !isLoggedIn && (path === '/' || path === '/landing')
      ? ''
      : '<a href="/events" id="nav-events">Events</a>';

    if (isLoggedIn) {
      if (role === 'user') {
        links += '<a href="/dashboard" id="nav-dashboard">My Tickets</a>';
      }
      if (role === 'organizer') {
        links += '<a href="/organizer" id="nav-organizer">Organizer</a>';
        links += '<a href="/create-event" id="nav-create-event">Create Event</a>';
        links += '<a href="/checkin" id="nav-checkin">Check-In</a>';
      }
      if (role === 'admin') {
        links += '<a href="/admin" id="nav-admin">Admin</a>';
      }
    }

    if (navLinks) navLinks.innerHTML = links;

    if (navAuth) {
      if (isLoggedIn) {
        const initials = Utils.initials(user.name);
        navAuth.innerHTML = `
          <div class="nav-user-info" id="nav-user-info" style="cursor: pointer; display: flex; align-items: center; gap: var(--space-sm);">
            <div class="nav-user-avatar">${initials}</div>
            <div>
              <div class="nav-user-name">${user.name}</div>
              <div class="nav-user-role" style="text-transform: capitalize;">${role}</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" id="logout-btn" type="button">Logout</button>
        `;
        document.getElementById('logout-btn')?.addEventListener('click', () => this.logout());
        document.getElementById('nav-user-info')?.addEventListener('click', () => this.openProfileModal());
      } else {
        navAuth.innerHTML = `
          <a href="/login" class="btn btn-ghost btn-sm">Login</a>
          <a href="/register" class="btn btn-primary btn-sm">Signup</a>
        `;
      }
    }

    this.highlightActiveNav();
  },

  openProfileModal() {
    const user = API.getUser();
    if (!user) return;
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    Modal.show(`
      <div style="max-width: 500px; padding: 0.5rem; text-align: left;">
        <h3 style="margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; font-size: 1.25rem;">
          👤 Profile Settings
        </h3>
        
        <form id="modal-profile-form" style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem;">
          <div class="form-group">
            <label class="form-label" for="modal-profile-name">Full Name</label>
            <input type="text" id="modal-profile-name" class="form-input" value="${user.name}" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="modal-profile-email">Email</label>
            <input type="email" id="modal-profile-email" class="form-input" value="${user.email}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Role</label>
            <input type="text" class="form-input" value="${user.role}" disabled style="opacity: 0.6; text-transform: capitalize;">
          </div>
          <button type="submit" class="btn btn-primary" id="modal-save-profile-btn" style="align-self: flex-start;">Save Changes</button>
        </form>
 
        <hr style="border: 0; border-top: 1px solid var(--border); margin: 1.5rem 0;">
 
        <h4 style="margin-bottom: 1rem;">🔒 Change Password</h4>
        <form id="modal-password-form" style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem;">
          <div class="form-group">
            <label class="form-label" for="modal-current-password">Current Password</label>
            <input type="password" id="modal-current-password" class="form-input" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="modal-new-password">New Password</label>
            <input type="password" id="modal-new-password" class="form-input" required minlength="6">
          </div>
          <button type="submit" class="btn btn-secondary" id="modal-change-password-btn" style="align-self: flex-start;">Change Password</button>
        </form>
 
        <hr style="border: 0; border-top: 1px solid var(--border); margin: 1.5rem 0;">
 
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="form-label" style="margin-bottom: 0;">🌓 Appearance Mode</span>
          <button class="btn btn-secondary btn-sm" id="modal-theme-toggle" type="button">
            ${currentTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
        </div>
      </div>
    `);

    // Profile form listener
    document.getElementById('modal-profile-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('modal-save-profile-btn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Saving...';

      try {
        const data = await API.put('/auth/profile', {
          name: document.getElementById('modal-profile-name').value.trim(),
          email: document.getElementById('modal-profile-email').value.trim()
        });
        API.setAuth(API.getToken(), data.user);
        Toast.show('Profile updated!', 'success');
        this.updateNav();
        Modal.hide();
      } catch (error) {
        Toast.show(error.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Save Changes';
      }
    });

    // Password form listener
    document.getElementById('modal-password-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('modal-change-password-btn');
      btn.disabled = true;

      try {
        await API.put('/auth/password', {
          currentPassword: document.getElementById('modal-current-password').value,
          newPassword: document.getElementById('modal-new-password').value
        });
        Toast.show('Password changed!', 'success');
        Modal.hide();
      } catch (error) {
        Toast.show(error.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Change Password';
      }
    });

    // Theme toggle listener
    document.getElementById('modal-theme-toggle').addEventListener('click', (e) => {
      this.toggleTheme();
      const theme = document.documentElement.getAttribute('data-theme') || 'dark';
      e.target.textContent = theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
    });
  },

  highlightActiveNav() {
    const path = window.location.pathname;
    document.querySelectorAll('.nav-links a').forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', path === href || (href !== '/events' && path.startsWith(href)));
    });
  },

  closeMobileMenu() {
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    if (navMenu) navMenu.classList.remove('active');
    if (navToggle) {
      navToggle.classList.remove('active');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  },

  requireAuth() {
    if (!API.isLoggedIn()) {
      Toast.show('Please login to access this page.', 'warning');
      window.location.href = '/login';
      return false;
    }
    return true;
  },

  requireRole(roles) {
    if (!this.requireAuth()) return false;
    const user = API.getUser();
    const role = API.normalizeRole(user?.role);
    if (!roles.includes(role)) {
      Toast.show('You do not have permission to access this page.', 'error');
      window.location.href = this.getHomeRoute(user);
      return false;
    }
    return true;
  },

  logout() {
    API.clearAuth();
    Toast.show('Logged out successfully.', 'info');
    window.location.href = '/';
  }
};

window.App = App;
if (typeof API !== 'undefined') window.API = API;
if (typeof Toast !== 'undefined') window.Toast = Toast;
if (typeof Modal !== 'undefined') window.Modal = Modal;
if (typeof Utils !== 'undefined') window.Utils = Utils;

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
