/**
 * App — Main SPA Router and Navigation Controller
 */
const App = {
  init() {
    // Set up routing
    window.addEventListener('hashchange', () => this.route());

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
      const navbar = document.getElementById('navbar');
      if (navbar) {
        navbar.classList.toggle('scrolled', window.scrollY > 20);
      }
    });

    // Mobile menu toggle
    const toggle = document.getElementById('nav-toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        document.getElementById('nav-menu').classList.toggle('active');
      });
    }

    // Initial route
    this.updateNav();
    this.route();
  },

  updateNav() {
    const navLinks = document.getElementById('nav-links');
    const navAuth = document.getElementById('nav-auth');
    const user = API.getUser();
    const isLoggedIn = API.isLoggedIn();

    let links = `
      <a href="#/" id="nav-home">Home</a>
      <a href="#/events" id="nav-events">Events</a>
    `;

    if (isLoggedIn && user) {
      if (user.role === 'attendee') {
        links += `<a href="#/dashboard" id="nav-dashboard">My Dashboard</a>`;
      }
      if (user.role === 'organizer') {
        links += `<a href="#/organizer" id="nav-organizer">Organizer</a>`;
        links += `<a href="#/checkin" id="nav-checkin">Check-In</a>`;
      }
      if (user.role === 'staff') {
        links += `<a href="#/checkin" id="nav-checkin">Check-In</a>`;
      }
      if (user.role === 'admin') {
        links += `<a href="#/admin" id="nav-admin">Admin</a>`;
        links += `<a href="#/checkin" id="nav-checkin">Check-In</a>`;
      }
    }

    if (navLinks) navLinks.innerHTML = links;

    if (navAuth) {
      if (isLoggedIn && user) {
        const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        navAuth.innerHTML = `
          <div class="nav-user-info">
            <div class="nav-user-avatar">${initials}</div>
            <div>
              <div class="nav-user-name">${user.name}</div>
              <div class="nav-user-role">${user.role}</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="App.logout()">Logout</button>
        `;
      } else {
        navAuth.innerHTML = `
          <a href="#/login" class="btn btn-ghost btn-sm">Sign In</a>
          <a href="#/register" class="btn btn-primary btn-sm">Get Started</a>
        `;
      }
    }

    // Highlight active nav link
    this.highlightActiveNav();
  },

  highlightActiveNav() {
    const hash = window.location.hash || '#/';
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (hash === href || (hash.startsWith(href) && href !== '#/')) {
        link.classList.add('active');
      }
    });
    // Special case for home
    if (hash === '#/' || hash === '') {
      const homeLink = document.getElementById('nav-home');
      if (homeLink) homeLink.classList.add('active');
    }
  },

  async route() {
    const hash = window.location.hash || '#/';
    const app = document.getElementById('app');
    const user = API.getUser();

    // Cleanup previous page
    if (typeof CheckInPage !== 'undefined') CheckInPage.cleanup();
    if (typeof AnalyticsPage !== 'undefined') AnalyticsPage.destroyCharts();

    // Close mobile menu
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    if (navMenu) navMenu.classList.remove('active');
    if (navToggle) navToggle.classList.remove('active');

    this.updateNav();

    // Route matching
    if (hash === '#/' || hash === '') {
      app.innerHTML = EventsPage.renderLanding();
      EventsPage.attachSearchHandlers();
      EventsPage.loadEvents();
    }
    else if (hash === '#/events') {
      app.innerHTML = EventsPage.renderEventsPage();
      EventsPage.attachSearchHandlers();
      EventsPage.loadEvents();
    }
    else if (hash.startsWith('#/events/')) {
      const eventId = hash.split('/')[2];
      app.innerHTML = await EventsPage.renderEventDetail(eventId);
      EventsPage.loadEventDetail(eventId);
    }
    else if (hash === '#/login') {
      if (API.isLoggedIn()) {
        window.location.hash = '#/';
        return;
      }
      app.innerHTML = AuthPages.renderLogin();
      AuthPages.attachLoginHandlers();
    }
    else if (hash === '#/register') {
      if (API.isLoggedIn()) {
        window.location.hash = '#/';
        return;
      }
      app.innerHTML = AuthPages.renderRegister();
      AuthPages.attachRegisterHandlers();
    }
    else if (hash.startsWith('#/checkout/')) {
      if (!this.requireAuth()) return;
      const bookingId = hash.split('/')[2];
      app.innerHTML = await BookingPage.renderCheckout(bookingId);
      BookingPage.loadCheckout(bookingId);
    }
    else if (hash === '#/dashboard') {
      if (!this.requireAuth()) return;
      app.innerHTML = DashboardPage.render();
      DashboardPage.loadDashboard();
    }
    else if (hash === '#/organizer') {
      if (!this.requireRole(['organizer', 'admin'])) return;
      app.innerHTML = OrganizerPage.render();
      OrganizerPage.loadDashboard();
    }
    else if (hash.startsWith('#/organizer/analytics/')) {
      if (!this.requireRole(['organizer', 'admin'])) return;
      const eventId = hash.split('/')[3];
      app.innerHTML = AnalyticsPage.render(eventId);
      AnalyticsPage.loadAnalytics(eventId);
    }
    else if (hash === '#/admin') {
      if (!this.requireRole(['admin'])) return;
      app.innerHTML = AdminPage.render();
      AdminPage.loadDashboard();
    }
    else if (hash === '#/checkin') {
      if (!this.requireRole(['staff', 'organizer', 'admin'])) return;
      app.innerHTML = CheckInPage.render();
    }
    else {
      app.innerHTML = `
        <div class="page-container">
          <div class="empty-state">
            <div class="empty-state-icon">🔍</div>
            <h3 class="empty-state-title">Page Not Found</h3>
            <p class="empty-state-text">The page you're looking for doesn't exist.</p>
            <a href="#/" class="btn btn-primary">Go Home</a>
          </div>
        </div>
      `;
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  requireAuth() {
    if (!API.isLoggedIn()) {
      Toast.show('Please login to access this page.', 'warning');
      window.location.hash = '#/login';
      return false;
    }
    return true;
  },

  requireRole(roles) {
    if (!this.requireAuth()) return false;
    const user = API.getUser();
    if (!user || !roles.includes(user.role)) {
      Toast.show('You don\'t have permission to access this page.', 'error');
      window.location.hash = '#/';
      return false;
    }
    return true;
  },

  logout() {
    API.clearAuth();
    Toast.show('Logged out successfully.', 'info');
    window.location.hash = '#/';
    this.updateNav();
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
