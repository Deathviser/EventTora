/**
 * Attendee Dashboard — Booking history and tickets with QR codes
 */
const DashboardPage = {
  render() {
    const user = API.getUser();
    return `
      <div class="page-container">
        <div class="section-header">
          <h1 class="section-title">My Dashboard</h1>
          <p class="section-subtitle">Welcome back, ${user ? user.name : 'User'}! Here are your bookings and tickets.</p>
        </div>

        <div class="dashboard-tabs">
          <button class="dashboard-tab active" data-tab="bookings">📋 My Bookings</button>
          <button class="dashboard-tab" data-tab="tickets">🎫 My Tickets</button>
          <button class="dashboard-tab" data-tab="profile">👤 Profile</button>
        </div>

        <div id="dashboard-content">
          <div class="loading-screen">
            <div class="loader-container">
              <div class="loader-ring"><div></div><div></div><div></div><div></div></div>
              <p class="loader-text">Loading your dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async loadDashboard() {
    this.attachTabHandlers();
    await this.loadBookings();
  },

  attachTabHandlers() {
    const tabs = document.querySelectorAll('.dashboard-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', async () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const tabName = tab.dataset.tab;
        if (tabName === 'bookings') await this.loadBookings();
        else if (tabName === 'tickets') await this.loadTickets();
        else if (tabName === 'profile') this.loadProfile();
      });
    });
  },

  async loadBookings() {
    const container = document.getElementById('dashboard-content');
    if (!container) return;

    try {
      const data = await API.get('/bookings');
      const bookings = data.bookings;

      if (bookings.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">🎫</div>
            <h3 class="empty-state-title">No bookings yet</h3>
            <p class="empty-state-text">Browse events and book your first tickets!</p>
            <a href="#/events" class="btn btn-primary">Browse Events</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Ticket Type</th>
                <th>Qty</th>
                <th>Total</th>
                <th>Status</th>
                <th>Reference</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${bookings.map(b => {
                const event = b.eventId || {};
                return `
                  <tr>
                    <td style="font-weight:600;">${event.title || 'N/A'}</td>
                    <td>${b.ticketType}</td>
                    <td>${b.quantity}</td>
                    <td>${Utils.formatCurrency(b.totalAmount)}</td>
                    <td><span class="badge ${Utils.getStatusBadge(b.paymentStatus)}">${b.paymentStatus}</span></td>
                    <td style="font-family:monospace;font-size:0.8rem;">${b.bookingReference}</td>
                    <td>${Utils.formatDate(b.createdAt)}</td>
                    <td>
                      ${b.paymentStatus === 'pending' ? `<a href="#/checkout/${b._id}" class="btn btn-primary btn-sm">Pay Now</a>` : ''}
                      ${b.paymentStatus === 'completed' ? `<button class="btn btn-secondary btn-sm" onclick="DashboardPage.viewTickets('${b._id}')">Tickets</button>` : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (error) {
      container.innerHTML = `<div class="empty-state"><p class="text-error">${error.message}</p></div>`;
    }
  },

  async loadTickets() {
    const container = document.getElementById('dashboard-content');
    if (!container) return;

    try {
      const data = await API.get('/bookings');
      const confirmedBookings = data.bookings.filter(b => b.paymentStatus === 'completed');

      if (confirmedBookings.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">🎫</div>
            <h3 class="empty-state-title">No tickets yet</h3>
            <p class="empty-state-text">Complete a booking to get your QR-coded tickets!</p>
          </div>
        `;
        return;
      }

      let ticketsHTML = '<div class="events-grid">';

      for (const booking of confirmedBookings) {
        try {
          const detail = await API.get(`/bookings/${booking._id}`);
          const tickets = detail.tickets || [];
          const event = detail.booking.eventId || {};

          for (const ticket of tickets) {
            ticketsHTML += `
              <div class="ticket-card">
                <div class="ticket-card-header">
                  <h3 style="font-weight:700;">${event.title || 'Event'}</h3>
                  <p class="text-secondary" style="font-size:0.85rem;">${event.dateTime ? Utils.formatDateTime(event.dateTime) : ''}</p>
                </div>
                <div class="ticket-card-body">
                  <div class="ticket-qr">
                    ${ticket.qrCode ? `<img src="${ticket.qrCode}" alt="QR Code">` : '<p>No QR</p>'}
                  </div>
                  <div class="ticket-info">
                    <div class="ticket-info-row">
                      <span class="ticket-info-label">Type</span>
                      <span class="ticket-info-value">${ticket.ticketType}</span>
                    </div>
                    <div class="ticket-info-row">
                      <span class="ticket-info-label">Venue</span>
                      <span class="ticket-info-value">${event.venue || 'N/A'}</span>
                    </div>
                    <div class="ticket-info-row">
                      <span class="ticket-info-label">Status</span>
                      <span class="ticket-info-value">
                        <span class="badge ${Utils.getStatusBadge(ticket.checkInStatus)}">${ticket.checkInStatus === 'checked_in' ? 'Checked In' : 'Valid'}</span>
                      </span>
                    </div>
                    <div class="ticket-info-row">
                      <span class="ticket-info-label">Ref</span>
                      <span class="ticket-info-value" style="font-family:monospace;font-size:0.78rem;">${booking.bookingReference}</span>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }
        } catch (err) {
          // Skip errored bookings
        }
      }

      ticketsHTML += '</div>';
      container.innerHTML = ticketsHTML;
    } catch (error) {
      container.innerHTML = `<div class="empty-state"><p class="text-error">${error.message}</p></div>`;
    }
  },

  async viewTickets(bookingId) {
    // Switch to tickets tab and load
    const tabs = document.querySelectorAll('.dashboard-tab');
    tabs.forEach(t => t.classList.remove('active'));
    tabs[1].classList.add('active');
    await this.loadTickets();
  },

  loadProfile() {
    const container = document.getElementById('dashboard-content');
    const user = API.getUser();
    if (!container || !user) return;

    container.innerHTML = `
      <div class="card" style="max-width:600px;">
        <div class="card-header">
          <h3 class="card-title">👤 Profile Settings</h3>
        </div>
        <div class="card-body">
          <form id="profile-form">
            <div class="form-group">
              <label class="form-label" for="profile-name">Full Name</label>
              <input type="text" id="profile-name" class="form-input" value="${user.name}" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="profile-email">Email</label>
              <input type="email" id="profile-email" class="form-input" value="${user.email}" required>
            </div>
            <div class="form-group">
              <label class="form-label">Role</label>
              <input type="text" class="form-input" value="${user.role}" disabled style="opacity:0.6; text-transform:capitalize;">
            </div>
            <button type="submit" class="btn btn-primary" id="save-profile-btn">Save Changes</button>
          </form>

          <hr class="form-divider">

          <h4 style="margin-bottom: var(--space-lg);">🔒 Change Password</h4>
          <form id="password-form">
            <div class="form-group">
              <label class="form-label" for="current-password">Current Password</label>
              <input type="password" id="current-password" class="form-input" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="new-password">New Password</label>
              <input type="password" id="new-password" class="form-input" required minlength="6">
            </div>
            <button type="submit" class="btn btn-secondary" id="change-password-btn">Change Password</button>
          </form>
        </div>
      </div>
    `;

    // Profile form handler
    document.getElementById('profile-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('save-profile-btn');
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Saving...';

      try {
        const data = await API.put('/auth/profile', {
          name: document.getElementById('profile-name').value.trim(),
          email: document.getElementById('profile-email').value.trim()
        });
        API.setAuth(API.getToken(), data.user);
        Toast.show('Profile updated!', 'success');
        App.updateNav();
      } catch (error) {
        Toast.show(error.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Save Changes';
      }
    });

    // Password form handler
    document.getElementById('password-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('change-password-btn');
      btn.disabled = true;

      try {
        await API.put('/auth/password', {
          currentPassword: document.getElementById('current-password').value,
          newPassword: document.getElementById('new-password').value
        });
        Toast.show('Password changed!', 'success');
        document.getElementById('password-form').reset();
      } catch (error) {
        Toast.show(error.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Change Password';
      }
    });
  }
};
