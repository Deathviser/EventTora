/**
 * EventEra Preview — Shared Mock Data, API, UI Components & Sidebar/Router Controller
 */

// Global mock database stored in localStorage to persist modifications across page reloads
if (!localStorage.getItem('eventera_mock_events')) {
  const defaultEvents = [
    { _id: 'e1', title: 'Nightfall: Electronic Music Festival', category: 'festival', dateTime: '2026-08-14T20:00:00', venue: 'Riverside Amphitheater, Austin', status: 'published', description: 'Three stages, twelve acts, one unforgettable night under the stars. Nightfall brings together the best of underground electronic music in an open-air setting built for movement.', img: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80', organizer: { name: 'Pulse Collective' }, ticketTypes: [{ type: 'General', price: 65, capacity: 2000, sold: 1400 }, { type: 'VIP', price: 180, capacity: 300, sold: 270 }] },
    { _id: 'e2', title: 'The Future of Product Design', category: 'conference', dateTime: '2026-07-22T09:00:00', venue: 'Moscone West, San Francisco', status: 'published', description: 'A full day of talks from design leaders shaping the next decade of digital products, paired with hands-on workshops and a curated networking lounge.', img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80', organizer: { name: 'Studio Form' }, ticketTypes: [{ type: 'Standard', price: 220, capacity: 500, sold: 340 }, { type: 'All-Access', price: 480, capacity: 100, sold: 95 }] },
    { _id: 'e3', title: 'Sunday Listening Room: Jazz Quartet', category: 'concert', dateTime: '2026-07-05T18:30:00', venue: 'The Velvet Note, Nashville', status: 'published', description: 'An intimate evening of original compositions and standards performed in a room built for sound. Limited to 80 seats.', img: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&q=80', organizer: { name: 'Lowlight Sessions' }, ticketTypes: [{ type: 'Seated', price: 38, capacity: 80, sold: 61 }] },
    { _id: 'e4', title: 'Trail & Summit: 10K Mountain Run', category: 'sports', dateTime: '2026-09-02T07:00:00', venue: 'Eldorado Canyon, Colorado', status: 'published', description: 'A timed 10K through technical singletrack and a 1,200ft climb, finishing with a ridge-line view worth every step.', img: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800&q=80', organizer: { name: 'Summit Series' }, ticketTypes: [{ type: 'Runner Entry', price: 45, capacity: 600, sold: 412 }] },
    { _id: 'e5', title: 'Material Studies: Ceramics Intensive', category: 'workshop', dateTime: '2026-07-18T10:00:00', venue: 'Kiln House, Brooklyn', status: 'published', description: 'A two-day hands-on intensive covering wheel throwing, glaze chemistry, and firing technique, led by resident ceramicist Mira Aoki.', img: 'https://images.unsplash.com/photo-1565193298357-c5b46d2ea1e6?w=800&q=80', organizer: { name: 'Kiln House Studio' }, ticketTypes: [{ type: 'Full Intensive', price: 290, capacity: 16, sold: 13 }] },
    { _id: 'e6', title: 'Contemporary Light: A Group Show', category: 'exhibition', dateTime: '2026-08-01T17:00:00', venue: 'Hangar 9 Gallery, Los Angeles', status: 'published', description: 'Opening night for a group exhibition exploring light as material across installation, photography, and sculpture.', img: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=800&q=80', organizer: { name: 'Hangar 9' }, ticketTypes: [{ type: 'General Admission', price: 0, capacity: 400, sold: 188 }] },
  ];
  localStorage.setItem('eventera_mock_events', JSON.stringify(defaultEvents));
}

if (!localStorage.getItem('eventera_mock_user')) {
  const defaultUser = { _id: 'u1', name: 'Snehil Rana', email: 'snehil@eventera.io', role: 'organizer' };
  localStorage.setItem('eventera_mock_user', JSON.stringify(defaultUser));
}

// Seed a list of registered mock users to simulate registration collision checks
if (!localStorage.getItem('eventera_mock_users')) {
  const defaultUsers = [
    { _id: 'u1', name: 'Snehil Rana', email: 'snehil@eventera.io', role: 'organizer' },
    { _id: 'u2', name: 'John Doe', email: 'john@eventera.io', role: 'attendee' },
    { _id: 'u3', name: 'Admin Staff', email: 'admin@eventera.io', role: 'admin' }
  ];
  localStorage.setItem('eventera_mock_users', JSON.stringify(defaultUsers));
}

const getMockEvents = () => JSON.parse(localStorage.getItem('eventera_mock_events'));
const saveMockEvents = (events) => localStorage.setItem('eventera_mock_events', JSON.stringify(events));
const getMockUser = () => JSON.parse(localStorage.getItem('eventera_mock_user'));
const saveMockUser = (user) => localStorage.setItem('eventera_mock_user', JSON.stringify(user));
const getMockUsers = () => JSON.parse(localStorage.getItem('eventera_mock_users'));
const saveMockUsers = (users) => localStorage.setItem('eventera_mock_users', JSON.stringify(users));

const API = {
  getUser() { return getMockUser(); },
  isLoggedIn() { return !!this.getUser(); },
  getEvents() { return Promise.resolve(getMockEvents()); },
  getEvent(id) { return Promise.resolve(getMockEvents().find(e => e._id === id)); },
  saveEvent(updatedEvent) {
    const events = getMockEvents();
    const idx = events.findIndex(e => e._id === updatedEvent._id);
    if (idx !== -1) {
      events[idx] = updatedEvent;
      saveMockEvents(events);
    }
    return Promise.resolve(updatedEvent);
  },
  createEvent(newEvent) {
    const events = getMockEvents();
    newEvent._id = 'e' + (events.length + 1);
    events.push(newEvent);
    saveMockEvents(events);
    return Promise.resolve(newEvent);
  }
};

const Toast = {
  show(message, type = 'info', duration = 3800) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: 'ti-circle-check', error: 'ti-circle-x', warning: 'ti-alert-triangle', info: 'ti-info-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="ti ${icons[type]} toast-icon"></i>
      <span class="toast-message">${message}</span>
      <button class="toast-close" aria-label="Dismiss"><i class="ti ti-x"></i></button>
    `;
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
    container.appendChild(toast);
    setTimeout(() => { if (toast.parentElement) toast.remove(); }, duration);
  }
};

const Modal = {
  show(html) {
    let overlay = document.getElementById('modal-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'modal-overlay';
      overlay.className = 'modal-overlay';
      overlay.innerHTML = `<div class="modal-box" id="modal-box"></div>`;
      document.body.appendChild(overlay);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) Modal.hide();
      });
    }
    const box = document.getElementById('modal-box');
    box.innerHTML = html;
    overlay.classList.add('active');
  },
  hide() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('active');
  },
  confirm(title, message, onConfirm, danger = true) {
    this.show(`
      <h3 class="font-display" style="font-size:17px;margin-bottom:10px;">${title}</h3>
      <p class="text-secondary" style="font-size:13.5px;margin-bottom:24px;">${message}</p>
      <div style="display:flex;gap:10px;justify-content:flex-end;">
        <button class="btn btn-secondary btn-sm" id="modal-cancel">Cancel</button>
        <button class="btn ${danger ? 'btn-danger' : 'btn-primary'} btn-sm" id="modal-confirm">Confirm</button>
      </div>
    `);
    document.getElementById('modal-cancel').addEventListener('click', () => Modal.hide());
    document.getElementById('modal-confirm').addEventListener('click', () => { Modal.hide(); onConfirm(); });
  }
};

const Utils = {
  formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  },
  formatTime(dateStr) {
    return new Date(dateStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  },
  formatDateTime(dateStr) { return `${this.formatDate(dateStr)} · ${this.formatTime(dateStr)}`; },
  formatCurrency(n) { return n === 0 ? 'Free' : `$${parseFloat(n).toFixed(0)}`; },
  monthShort(dateStr) { return new Date(dateStr).toLocaleDateString('en-US', { month: 'short' }).toUpperCase(); },
  dayNum(dateStr) { return new Date(dateStr).getDate(); },
  getCategoryIcon(cat) {
    const map = { conference: 'ti-microphone-2', concert: 'ti-music', workshop: 'ti-tool', seminar: 'ti-book', sports: 'ti-ball-football', exhibition: 'ti-palette', meetup: 'ti-users', festival: 'ti-sparkles', other: 'ti-calendar-event' };
    return map[cat] || 'ti-calendar-event';
  },
  initials(name) { return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2); },
  truncate(text, max = 90) { return !text ? '' : text.length <= max ? text : text.slice(0, max) + '…'; },
  debounce(fn, wait = 300) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
  },
  soldPct(ticketTypes) {
    const sold = ticketTypes.reduce((s, t) => s + t.sold, 0);
    const cap = ticketTypes.reduce((s, t) => s + t.capacity, 0);
    return cap ? Math.round((sold / cap) * 100) : 0;
  },
  minPrice(ticketTypes) {
    return Math.min(...ticketTypes.map(t => t.price));
  }
};

document.addEventListener('click', (e) => {
  if (e.target.id === 'modal-overlay') Modal.hide();
});

/**
 * JS Router - Maps hash changes to actual static HTML file redirects
 */
const Router = {
  resolve() {
    const hash = window.location.hash || '#/';
    let targetFile = '';

    if (hash === '#/' || hash === '#/home') {
      targetFile = 'index.html';
    } else if (hash === '#/events') {
      targetFile = 'events.html';
    } else if (hash.startsWith('#/events/')) {
      const id = hash.split('/')[2];
      targetFile = `event_detail.html?id=${id}`;
    } else if (hash === '#/login' || hash === '#/register') {
      targetFile = 'auth.html';
    } else if (hash === '#/dashboard') {
      targetFile = 'dashboard.html';
    } else if (hash === '#/organizer') {
      targetFile = 'organizer.html';
    } else if (hash === '#/create-event') {
      targetFile = 'create_event.html';
    } else if (hash === '#/checkin') {
      targetFile = 'checkin.html';
    } else if (hash === '#/admin') {
      targetFile = 'admin.html';
    } else if (hash.startsWith('#/analytics/')) {
      const id = hash.split('/')[2];
      targetFile = `analytics.html?id=${id}`;
    }

    if (targetFile) {
      // Find the current file name we are on
      const currentFile = window.location.pathname.split('/').pop() || 'index.html';
      const targetBase = targetFile.split('?')[0];

      // Prevent infinite redirect loop if we are already on the target file
      if (currentFile !== targetBase) {
        window.location.href = targetFile;
      }
    }
  }
};

// Monitor routing hash changes
window.addEventListener('hashchange', () => Router.resolve());

// Verify routing on load (handles cases where a user lands on page with hash routing in URL)
document.addEventListener('DOMContentLoaded', () => {
  if (window.location.hash && window.location.hash !== '#/') {
    Router.resolve();
  }
});

/**
 * Shared App Layout Controller (Sidebar, Footer, Themes, Profile Modal)
 */
const App = {
  activeRoute: '',

  init(activeRoute) {
    this.activeRoute = activeRoute;
    this.applyTheme();
    this.renderSidebar();
    this.renderFooter();
    this.attachProfileListeners();

    // Set correct URL hash on initial load matching the page without looping
    const hashMappings = {
      'home': '#/home',
      'events': '#/events',
      'dashboard': '#/dashboard',
      'organizer': '#/organizer',
      'create-event': '#/create-event',
      'checkin': '#/checkin',
      'admin': '#/admin'
    };

    if (hashMappings[activeRoute]) {
      // Replace state to avoid adding redundant redirect history records
      history.replaceState(null, null, hashMappings[activeRoute]);
    }
  },

  applyTheme() {
    const saved = localStorage.getItem('eventera_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);
  },

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('eventera_theme', next);
    const icon = document.querySelector('#theme-toggle i');
    if (icon) icon.className = next === 'dark' ? 'ti ti-moon' : 'ti ti-sun';
  },

  renderSidebar() {
    const user = API.getUser();
    const isLoggedIn = API.isLoggedIn();
    const theme = document.documentElement.getAttribute('data-theme') || 'dark';
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    // Check if user is logged in
    const userHTML = isLoggedIn ? `
      <div class="sidebar-user" id="sidebar-profile-trigger">
        <div class="avatar">${Utils.initials(user.name)}</div>
        <div class="sidebar-user-info">
          <div class="sidebar-user-name">${user.name}</div>
          <div class="sidebar-user-role">${user.role}</div>
        </div>
      </div>
    ` : `
      <div style="padding: 10px var(--sp-3);">
        <a href="#/login" class="btn btn-primary btn-block btn-sm">Sign In / Register</a>
      </div>
    `;

    sidebar.innerHTML = `
      <div class="sidebar-logo">
        <a href="#/home" style="display:flex; align-items:center; gap:var(--sp-3);">
          <div class="sidebar-logo-mark">ET</div>
          <div class="sidebar-logo-text">Event<span>Era</span></div>
        </a>
      </div>
      <nav class="sidebar-nav" id="sidebar-nav">
        <div class="sidebar-section-label">Discover</div>
        <a href="#/home" class="sidebar-link ${this.activeRoute === 'home' ? 'active' : ''}"><i class="ti ti-home"></i><span>Home</span></a>
        <a href="#/events" class="sidebar-link ${this.activeRoute === 'events' ? 'active' : ''}"><i class="ti ti-calendar-event"></i><span>Browse events</span></a>

        <div class="sidebar-section-label">Your space</div>
        <a href="#/dashboard" class="sidebar-link ${this.activeRoute === 'dashboard' ? 'active' : ''}"><i class="ti ti-ticket"></i><span>My tickets</span></a>
        <a href="#/organizer" class="sidebar-link ${this.activeRoute === 'organizer' ? 'active' : ''}"><i class="ti ti-layout-dashboard"></i><span>Organizer</span></a>
        <a href="#/checkin" class="sidebar-link ${this.activeRoute === 'checkin' ? 'active' : ''}"><i class="ti ti-scan"></i><span>Check-in</span></a>
        <a href="#/admin" class="sidebar-link ${this.activeRoute === 'admin' ? 'active' : ''}"><i class="ti ti-shield-lock"></i><span>Admin</span></a>
      </nav>
      <div class="sidebar-footer">
        ${userHTML}
      </div>
    `;
  },

  renderFooter() {
    const footer = document.getElementById('footer');
    if (!footer) return;
    footer.innerHTML = `
      <span>EventEra &copy; 2026</span>
      <span class="text-mono">Where every event comes to life</span>
    `;
  },

  attachProfileListeners() {
    const trigger = document.getElementById('sidebar-profile-trigger');
    if (!trigger) return;

    trigger.addEventListener('click', () => {
      this.openProfileModal();
    });
  },

  openProfileModal() {
    const user = API.getUser();
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    Modal.show(`
      <h3 class="font-display" style="font-size:18px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
        <i class="ti ti-user-circle" style="color:var(--gold); font-size:22px;"></i> Profile Settings
      </h3>
      <form id="modal-profile-form" style="display:flex; flex-direction:column; gap:12px;">
        <div class="field">
          <input type="text" id="profile-name" value="${user.name}" placeholder=" " required>
          <label>Full name</label>
        </div>
        <div class="field">
          <input type="email" id="profile-email" value="${user.email}" placeholder=" " required>
          <label>Email address</label>
        </div>
        <div class="field">
          <input type="text" value="${user.role}" disabled style="opacity:0.55; text-transform:capitalize;" placeholder=" ">
          <label>Role</label>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Save profile</button>
      </form>

      <div class="ticket-divider" style="margin: 20px 0;"></div>

      <h3 class="font-display" style="font-size:16px; margin-bottom: 16px;">Change Password</h3>
      <form id="modal-password-form" style="display:flex; flex-direction:column; gap:12px;">
        <div class="field">
          <input type="password" id="current-password" placeholder=" " required>
          <label>Current password</label>
        </div>
        <div class="field">
          <input type="password" id="new-password" placeholder=" " required minlength="6">
          <label>New password</label>
        </div>
        <button type="submit" class="btn btn-secondary btn-block">Update password</button>
      </form>

      <div class="ticket-divider" style="margin: 20px 0;"></div>
      
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <span style="font-size: 13.5px; color: var(--text-secondary);">Appearance Mode</span>
        <button class="btn btn-secondary btn-sm" id="modal-theme-toggle" type="button" style="width: 140px;">
          ${currentTheme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </div>

      <div class="ticket-divider" style="margin: 20px 0;"></div>
      <button class="btn btn-danger btn-block btn-sm" id="profile-logout-btn">Log Out</button>
    `);

    // Theme toggle listener
    document.getElementById('modal-theme-toggle').addEventListener('click', (e) => {
      this.toggleTheme();
      const theme = document.documentElement.getAttribute('data-theme') || 'dark';
      e.currentTarget.textContent = theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode';
    });

    // Ensure floating labels remain aligned correctly
    document.querySelectorAll('.field input').forEach(input => {
      if (input.value.trim() !== "") input.classList.add('has-value');
      input.addEventListener('blur', () => {
        if (input.value.trim() !== "") input.classList.add('has-value');
        else input.classList.remove('has-value');
      });
    });

    // Event handlers for modal forms
    const profileForm = document.getElementById('modal-profile-form');
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const updatedName = document.getElementById('profile-name').value.trim();
      const updatedEmail = document.getElementById('profile-email').value.trim();

      user.name = updatedName;
      user.email = updatedEmail;
      saveMockUser(user);

      Toast.show('Profile updated successfully!', 'success');
      this.renderSidebar(); // Update sidebar info
      this.attachProfileListeners(); // Re-attach listener
      Modal.hide();
    });

    const passwordForm = document.getElementById('modal-password-form');
    passwordForm.addEventListener('submit', (e) => {
      e.preventDefault();
      Toast.show('Password updated successfully!', 'success');
      Modal.hide();
    });

    const logoutBtn = document.getElementById('profile-logout-btn');
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('eventera_mock_user');
      Toast.show('Logged out successfully.', 'info');
      Modal.hide();
      
      // Update hash to trigger redirect to auth page
      window.location.hash = '#/login';
    });
  }
};
