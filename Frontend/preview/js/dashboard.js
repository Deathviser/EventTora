App.init('dashboard');

const user = API.getUser();
if (user) {
  const greetingEl = document.getElementById('dashboard-user-greeting');
  if (greetingEl) greetingEl.textContent = `Hey, ${user.name.split(' ')[0]}`;
}

// Bookings Data layer
const getBookingsData = () => {
  const events = getMockEvents();
  // Find events that have tickets sold or generate static default bookings
  return [
    { id: 'b1', event: events[0], type: 'VIP', qty: 2, total: 360, status: 'completed', ref: 'ET-8841-VVG' },
    { id: 'b2', event: events[2], type: 'Seated', qty: 1, total: 38, status: 'completed', ref: 'ET-2290-LQT' },
    { id: 'b3', event: events[4], type: 'Full Intensive', qty: 1, total: 290, status: 'pending', ref: 'ET-5512-KWX' },
  ];
};

function renderBookings() {
  const container = document.getElementById('dashboard-content');
  if (!container) return;

  const bookings = getBookingsData();
  container.innerHTML = `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Tier</th>
            <th>Qty</th>
            <th>Total</th>
            <th>Status</th>
            <th>Reference</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${bookings.map(b => `
            <tr>
              <td style="font-weight:600;">${b.event.title}</td>
              <td>${b.type}</td>
              <td>${b.qty}</td>
              <td class="text-mono">${Utils.formatCurrency(b.total)}</td>
              <td><span class="badge ${b.status === 'completed' ? 'badge-success' : 'badge-gold'}">${b.status}</span></td>
              <td class="text-mono text-muted" style="font-size:11px;">${b.ref}</td>
              <td>
                ${b.status === 'pending'
                  ? `<button class="btn btn-primary btn-sm" onclick="payNow('${b.id}')">Pay now</button>`
                  : `<button class="btn btn-secondary btn-sm" onclick="switchToTicketsTab()">View ticket</button>`
                }
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderTickets() {
  const container = document.getElementById('dashboard-content');
  if (!container) return;

  const tickets = getBookingsData().filter(b => b.status === 'completed');

  if (tickets.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="ti ti-ticket-off"></i>
        <div class="empty-state-title">No tickets yet</div>
        <div class="empty-state-text">Complete a booking to get your QR-coded ticket.</div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="tickets-grid">
      ${tickets.map(t => `
        <div class="ticket-card">
          <div class="ticket-card-top">
            <div class="ticket-card-event">${t.event.title}</div>
            <div class="ticket-card-when">${Utils.formatDateTime(t.event.dateTime)}</div>
          </div>
          <div class="ticket-perforation"></div>
          <div class="ticket-card-body">
            <div class="ticket-qr">
              <svg viewBox="0 0 100 100" width="100%" height="100%">
                <rect width="100" height="100" fill="#fff"/>
                ${fakeQR(t.ref)}
              </svg>
            </div>
            <div class="ticket-info">
              <div class="ticket-info-row"><span class="label">Tier</span><span class="value">${t.type}</span></div>
              <div class="ticket-info-row"><span class="label">Venue</span><span class="value">${Utils.truncate(t.event.venue, 18)}</span></div>
              <div class="ticket-info-row"><span class="label">Ref</span><span class="value">${t.ref}</span></div>
              <div class="ticket-info-row"><span class="label">Status</span><span class="badge badge-success" style="font-size:9px;">Valid</span></div>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function fakeQR(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  let cells = '';
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 10; x++) {
      hash = (hash * 1103515245 + 12345) % 2147483648;
      if (hash % 2 === 0) cells += `<rect x="${x * 10}" y="${y * 10}" width="9" height="9" fill="#0b0a08"/>`;
    }
  }
  return cells;
}

// Helper handlers
window.payNow = (bookingId) => {
  Toast.show('Processing mock checkout...', 'info');
  setTimeout(() => {
    Toast.show('Mock payment successful!', 'success');
    // Update local static list completion (only visible in this session)
    renderTickets();
  }, 1000);
};

window.switchToTicketsTab = () => {
  const tabTickets = document.getElementById('tab-btn-tickets');
  if (tabTickets) tabTickets.click();
};

// Tab switcher events
const tabBookings = document.getElementById('tab-btn-bookings');
const tabTickets = document.getElementById('tab-btn-tickets');

if (tabBookings && tabTickets) {
  tabBookings.addEventListener('click', () => {
    tabBookings.classList.add('active');
    tabTickets.classList.remove('active');
    renderBookings();
  });

  tabTickets.addEventListener('click', () => {
    tabTickets.classList.add('active');
    tabBookings.classList.remove('active');
    renderTickets();
  });
}

// Default tab rendering
renderBookings();
