App.init('admin');

// Admin Users Mock Database
const loadMockUsers = () => {
  const stored = localStorage.getItem('eventera_mock_users');
  if (stored) return JSON.parse(stored);
  const initial = [
    { id: 'u1', name: 'Snehil Rana', email: 'snehil@eventera.io', role: 'organizer', active: true, joined: '2026-02-11' },
    { id: 'u2', name: 'Priya Nair', email: 'priya@pulse.co', role: 'organizer', active: true, joined: '2026-03-02' },
    { id: 'u3', name: 'Marcus Webb', email: 'marcus@gmail.com', role: 'attendee', active: true, joined: '2026-04-18' },
    { id: 'u4', name: 'Lena Ortiz', email: 'lena@studioform.io', role: 'staff', active: false, joined: '2026-01-29' },
    { id: 'u5', name: 'Devon Carter', email: 'devon@kilnhouse.com', role: 'admin', active: true, joined: '2025-11-04' },
  ];
  localStorage.setItem('eventera_mock_users', JSON.stringify(initial));
  return initial;
};

const saveMockUsers = (users) => {
  localStorage.setItem('eventera_mock_users', JSON.stringify(users));
};

let mockUsers = loadMockUsers();

// Compute admin stats
const updateStats = () => {
  const events = getMockEvents();
  const countEl = document.getElementById('stats-admin-events');
  if (countEl) countEl.textContent = events.length;

  let totalRevenue = 0;
  events.forEach(e => {
    e.ticketTypes.forEach(t => {
      totalRevenue += t.sold * t.price;
    });
  });
  // Add platform mock base
  const formattedRev = Utils.formatCurrency(totalRevenue + 2100000);
  const revEl = document.getElementById('stats-admin-rev');
  if (revEl) revEl.textContent = formattedRev;
};
updateStats();

function renderUsers() {
  const container = document.getElementById('admin-content');
  if (!container) return;

  container.innerHTML = `
    <div class="filter-bar" style="margin-bottom:var(--sp-5);">
      <div class="field filter-search" style="margin-bottom:0; width: 100%;">
        <input type="text" id="admin-search" placeholder=" ">
        <label>Search users</label>
        <i class="ti ti-search"></i>
      </div>
    </div>
    <div class="table-wrap">
      <table class="table">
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
        <tbody id="users-tbody">
          <!-- Rendered user rows -->
        </tbody>
      </table>
    </div>
  `;

  // Set input label class helper
  const search = document.getElementById('admin-search');
  if (search) {
    search.classList.add('has-value');

    const renderRows = (list) => {
      const tbody = document.getElementById('users-tbody');
      if (!tbody) return;
      tbody.innerHTML = list.map(u => `
        <tr>
          <td style="font-weight:600;">${u.name}</td>
          <td class="text-secondary">${u.email}</td>
          <td><span class="badge badge-lavender">${u.role}</span></td>
          <td><span class="badge ${u.active ? 'badge-success' : 'badge-error'}">${u.active ? 'Active' : 'Inactive'}</span></td>
          <td class="text-mono" style="font-size:11.5px;">${Utils.formatDate(u.joined)}</td>
          <td>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <button class="btn btn-sm ${u.active ? 'btn-secondary' : 'btn-success'}" style="min-width: 90px;" onclick="toggleUserStatus('${u.id}')">
                ${u.active ? 'Deactivate' : 'Activate'}
              </button>
              <button class="btn btn-sm btn-danger" onclick="deleteUser('${u.id}')">
                Remove
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    };

    // Search event listener
    search.addEventListener('input', Utils.debounce((e) => {
      const q = e.target.value.toLowerCase().trim();
      const filtered = mockUsers.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
      renderRows(filtered);
    }, 250));

    window.toggleUserStatus = (id) => {
      const userObj = mockUsers.find(item => item.id === id);
      if (userObj) {
        userObj.active = !userObj.active;
        saveMockUsers(mockUsers);
        Toast.show(`User "${userObj.name}" ${userObj.active ? 'activated' : 'deactivated'} successfully!`, 'success');
        renderUsers();
      }
    };

    window.deleteUser = (id) => {
      const userIndex = mockUsers.findIndex(item => item.id === id);
      if (userIndex !== -1) {
        const userName = mockUsers[userIndex].name;
        if (confirm(`Are you sure you want to permanently remove "${userName}"?`)) {
          mockUsers.splice(userIndex, 1);
          saveMockUsers(mockUsers);
          Toast.show(`User "${userName}" has been deleted successfully.`, 'success');
          renderUsers();
        }
      }
    };

    // Initial render rows
    renderRows(mockUsers);
  }
}

function renderEvents() {
  const container = document.getElementById('admin-content');
  if (!container) return;

  const events = getMockEvents();
  container.innerHTML = `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Organizer</th>
            <th>Date</th>
            <th>Category</th>
            <th>Status</th>
            <th>Sold/Cap</th>
          </tr>
        </thead>
        <tbody>
          ${events.map(e => {
            const sold = e.ticketTypes.reduce((s, t) => s + t.sold, 0);
            const cap = e.ticketTypes.reduce((s, t) => s + t.capacity, 0);
            return `
              <tr>
                <td style="font-weight:600; max-width:200px;">${Utils.truncate(e.title, 34)}</td>
                <td>${e.organizer.name}</td>
                <td class="text-mono" style="font-size:11.5px; white-space:nowrap;">${Utils.formatDate(e.dateTime)}</td>
                <td><span class="badge badge-lavender">${e.category}</span></td>
                <td><span class="badge badge-success">${e.status}</span></td>
                <td>${sold} / ${cap}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// Tabs Event Handlers
const tabUsers = document.getElementById('tab-btn-users');
const tabEvents = document.getElementById('tab-btn-events');

if (tabUsers && tabEvents) {
  tabUsers.addEventListener('click', () => {
    tabUsers.classList.add('active');
    tabEvents.classList.remove('active');
    renderUsers();
  });

  tabEvents.addEventListener('click', () => {
    tabEvents.classList.add('active');
    tabUsers.classList.remove('active');
    renderEvents();
  });
}

// Default tab rendering
renderUsers();
