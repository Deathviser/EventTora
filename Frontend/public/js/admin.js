/**
 * Admin Dashboard — User management, platform stats, all events
 */
const AdminPage = {
  render() {
    return `
      <div class="page-container">
        <div class="section-header">
          <h1 class="section-title">Admin Dashboard</h1>
          <p class="section-subtitle">Platform management and oversight</p>
        </div>

        <div id="admin-stats" class="stats-grid mb-xl">
          ${Array(6).fill('<div class="stat-card"><div class="skeleton" style="height:80px;"></div></div>').join('')}
        </div>

        <div class="dashboard-tabs">
          <button class="dashboard-tab active" data-tab="users">👥 Users</button>
          <button class="dashboard-tab" data-tab="events">📋 All Events</button>
        </div>

        <div id="admin-content">
          <div class="loading-screen">
            <div class="loader-container">
              <div class="loader-ring"><div></div><div></div><div></div><div></div></div>
              <p class="loader-text">Loading admin panel...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async loadDashboard() {
    this.attachTabHandlers();
    await Promise.all([this.loadStats(), this.loadUsers()]);
  },

  attachTabHandlers() {
    const tabs = document.querySelectorAll('.dashboard-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const tabName = tab.dataset.tab;
        if (tabName === 'users') this.loadUsers();
        else if (tabName === 'events') this.loadAllEvents();
      });
    });
  },

  async loadStats() {
    try {
      const data = await API.get('/admin/stats');
      const s = data.stats;
      const statsEl = document.getElementById('admin-stats');
      if (!statsEl) return;

      statsEl.innerHTML = `
        <div class="stat-card">
          <div class="stat-card-icon">👥</div>
          <div class="stat-card-value">${s.totalUsers}</div>
          <div class="stat-card-label">Total Users</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-icon">✅</div>
          <div class="stat-card-value">${s.activeUsers}</div>
          <div class="stat-card-label">Active Users</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-icon">📋</div>
          <div class="stat-card-value">${s.totalEvents}</div>
          <div class="stat-card-label">Total Events</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-icon">🟢</div>
          <div class="stat-card-value">${s.publishedEvents}</div>
          <div class="stat-card-label">Published Events</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-icon">🎫</div>
          <div class="stat-card-value">${s.totalBookings}</div>
          <div class="stat-card-label">Total Bookings</div>
        </div>
        <div class="stat-card">
          <div class="stat-card-icon">💰</div>
          <div class="stat-card-value">${Utils.formatCurrency(s.totalRevenue)}</div>
          <div class="stat-card-label">Total Revenue</div>
        </div>
      `;
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  },

  async loadUsers() {
    const container = document.getElementById('admin-content');
    if (!container) return;

    try {
      const data = await API.get('/admin/users?limit=50');
      const users = data.users;

      container.innerHTML = `
        <div class="search-bar mb-lg">
          <div class="search-input-wrapper" style="max-width:300px;">
            <span class="search-icon">🔍</span>
            <input type="text" class="form-input" id="admin-user-search" placeholder="Search users..." style="padding-left:2.5rem;">
          </div>
        </div>
        <div class="table-wrapper">
          <table class="table" id="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${users.map(u => this._renderUserRow(u)).join('')}
            </tbody>
          </table>
        </div>
      `;

      // Search handler
      const searchInput = document.getElementById('admin-user-search');
      if (searchInput) {
        searchInput.addEventListener('input', Utils.debounce(async (e) => {
          const search = e.target.value.trim();
          try {
            const result = await API.get(`/admin/users?search=${encodeURIComponent(search)}&limit=50`);
            const tbody = document.querySelector('#users-table tbody');
            if (tbody) {
              tbody.innerHTML = result.users.map(u => this._renderUserRow(u)).join('');
            }
          } catch (err) {
            Toast.show(err.message, 'error');
          }
        }, 400));
      }
    } catch (error) {
      container.innerHTML = `<div class="empty-state"><p class="text-error">${error.message}</p></div>`;
    }
  },

  _renderUserRow(u) {
    const currentUser = API.getUser();
    const isSelf = currentUser && currentUser._id === u._id;
    return `
      <tr id="user-row-${u._id}">
        <td style="font-weight:600;">${u.name}</td>
        <td>${u.email}</td>
        <td>
          <select class="form-select" style="width:auto;padding:0.3rem 2rem 0.3rem 0.5rem;font-size:0.8rem;" ${isSelf ? 'disabled' : ''}
            onchange="AdminPage.changeRole('${u._id}', this.value)">
            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
            <option value="organizer" ${u.role === 'organizer' ? 'selected' : ''}>Organizer</option>
            <option value="attendee" ${u.role === 'attendee' ? 'selected' : ''}>Attendee</option>
            <option value="staff" ${u.role === 'staff' ? 'selected' : ''}>Staff</option>
          </select>
        </td>
        <td>
          <span class="badge ${u.isActive ? 'badge-success' : 'badge-error'}">${u.isActive ? 'Active' : 'Inactive'}</span>
        </td>
        <td>${Utils.formatDate(u.createdAt)}</td>
        <td>
          ${!isSelf ? `
            <button class="btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}"
              onclick="AdminPage.toggleUserStatus('${u._id}', ${!u.isActive})">
              ${u.isActive ? 'Deactivate' : 'Activate'}
            </button>
          ` : '<span class="text-muted">You</span>'}
        </td>
      </tr>
    `;
  },

  async changeRole(userId, role) {
    try {
      await API.put(`/admin/users/${userId}/role`, { role });
      Toast.show(`Role updated to ${role}.`, 'success');
    } catch (error) {
      Toast.show(error.message, 'error');
      await this.loadUsers();
    }
  },

  async toggleUserStatus(userId, isActive) {
    try {
      await API.put(`/admin/users/${userId}/status`, { isActive });
      Toast.show(`User ${isActive ? 'activated' : 'deactivated'}.`, 'success');
      await this.loadUsers();
      await this.loadStats();
    } catch (error) {
      Toast.show(error.message, 'error');
    }
  },

  async loadAllEvents() {
    const container = document.getElementById('admin-content');
    if (!container) return;

    try {
      const data = await API.get('/admin/events?limit=50');
      const events = data.events;

      container.innerHTML = `
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Organizer</th>
                <th>Date</th>
                <th>Category</th>
                <th>Status</th>
                <th>Sold/Capacity</th>
              </tr>
            </thead>
            <tbody>
              ${events.map(e => {
                const totalSold = e.ticketTypes.reduce((s, t) => s + t.sold, 0);
                const totalCap = e.ticketTypes.reduce((s, t) => s + t.capacity, 0);
                const organizer = e.organizerId || {};
                return `
                  <tr>
                    <td style="font-weight:600;">${Utils.truncate(e.title, 40)}</td>
                    <td>${organizer.name || 'N/A'}</td>
                    <td style="white-space:nowrap;">${Utils.formatDate(e.dateTime)}</td>
                    <td><span class="badge badge-info">${e.category}</span></td>
                    <td><span class="badge ${Utils.getStatusBadge(e.status)}">${e.status}</span></td>
                    <td>${totalSold} / ${totalCap}</td>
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
  }
};
