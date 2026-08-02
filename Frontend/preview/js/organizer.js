App.init('organizer');

// Update active events count from localstorage mock
const updateStatsCount = () => {
  const events = getMockEvents();
  const countEl = document.getElementById('stats-events-count');
  if (countEl) countEl.textContent = events.length;
};
updateStatsCount();

function renderEvents() {
  const container = document.getElementById('organizer-content');
  if (!container) return;

  const events = getMockEvents();
  container.innerHTML = `
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Event</th>
            <th>Date</th>
            <th>Category</th>
            <th>Status</th>
            <th>Sold</th>
            <th>Revenue</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${events.map(e => {
            const sold = e.ticketTypes.reduce((s, t) => s + t.sold, 0);
            const cap = e.ticketTypes.reduce((s, t) => s + t.capacity, 0);
            const rev = e.ticketTypes.reduce((s, t) => s + t.sold * t.price, 0);
            return `
              <tr>
                <td style="font-weight:600; max-width:220px;">${Utils.truncate(e.title, 36)}</td>
                <td class="text-mono" style="font-size:11.5px; white-space:nowrap;">${Utils.formatDate(e.dateTime)}</td>
                <td><span class="badge badge-lavender">${e.category}</span></td>
                <td><span class="badge badge-success">${e.status}</span></td>
                <td>${sold} / ${cap}</td>
                <td class="text-gold text-mono">${Utils.formatCurrency(rev)}</td>
                <td>
                  <div class="flex gap-2 flex-wrap">
                    <a href="#/analytics/${e._id}" class="btn btn-secondary btn-sm"><i class="ti ti-chart-line"></i> Analytics</a>
                    <button class="btn btn-ghost btn-sm" onclick="editEventStub('${e._id}')" title="Edit"><i class="ti ti-edit"></i></button>
                  </div>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

// Edit event stub
window.editEventStub = (id) => {
  Toast.show('Edit form triggers in modal...', 'info');
  // Just simulate form editing behavior for preview
};

// Redirect to create event page
const createBtn = document.getElementById('create-event-top-btn');
if (createBtn) {
  createBtn.addEventListener('click', () => {
    window.location.hash = '#/create-event';
  });
}

// Default rendering
renderEvents();
