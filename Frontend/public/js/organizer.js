/**
 * Organizer Dashboard — Event CRUD, management table
 */
const OrganizerPage = {
  render() {
    return `
      <div class="page-container">
        <div class="section-header flex justify-between items-center flex-wrap gap-md">
          <div>
            <h1 class="section-title">Organizer Dashboard</h1>
            <p class="section-subtitle">Manage your events, track sales, and check in attendees</p>
          </div>
          <button class="btn btn-primary" onclick="OrganizerPage.showCreateForm()">+ Create Event</button>
        </div>

        <div class="dashboard-tabs">
          <button class="dashboard-tab active" data-tab="my-events">📋 My Events</button>
          <button class="dashboard-tab" data-tab="create-event">✨ Create Event</button>
        </div>

        <div id="organizer-content">
          <div class="loading-screen">
            <div class="loader-container">
              <div class="loader-ring"><div></div><div></div><div></div><div></div></div>
              <p class="loader-text">Loading your events...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async loadDashboard() {
    this.attachTabHandlers();
    await this.loadMyEvents();
  },

  attachTabHandlers() {
    const tabs = document.querySelectorAll('.dashboard-tab');
    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const tabName = tab.dataset.tab;
        if (tabName === 'my-events') this.loadMyEvents();
        else if (tabName === 'create-event') this.showCreateForm();
      });
    });
  },

  async loadMyEvents() {
    const container = document.getElementById('organizer-content');
    if (!container) return;

    try {
      const data = await API.get('/events/organizer/my-events');
      const events = data.events;

      if (events.length === 0) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">📋</div>
            <h3 class="empty-state-title">No events yet</h3>
            <p class="empty-state-text">Create your first event to start selling tickets!</p>
            <button class="btn btn-primary" onclick="OrganizerPage.showCreateForm()">Create Event</button>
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
                <th>Date</th>
                <th>Category</th>
                <th>Status</th>
                <th>Tickets Sold</th>
                <th>Revenue</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${events.map(e => {
                const totalSold = e.ticketTypes.reduce((s, t) => s + t.sold, 0);
                const totalCapacity = e.ticketTypes.reduce((s, t) => s + t.capacity, 0);
                const totalRevenue = e.ticketTypes.reduce((s, t) => s + (t.sold * t.price), 0);
                return `
                  <tr>
                    <td style="font-weight:600; max-width:200px;">${Utils.truncate(e.title, 40)}</td>
                    <td style="white-space:nowrap;">${Utils.formatDate(e.dateTime)}</td>
                    <td><span class="badge badge-info">${e.category}</span></td>
                    <td><span class="badge ${Utils.getStatusBadge(e.status)}">${e.status}</span></td>
                    <td>${totalSold} / ${totalCapacity}</td>
                    <td style="font-weight:600;">${Utils.formatCurrency(totalRevenue)}</td>
                    <td>
                      <div class="flex gap-sm flex-wrap">
                        ${e.status === 'draft' ? `<button class="btn btn-success btn-sm" onclick="OrganizerPage.updateStatus('${e._id}', 'published')">Publish</button>` : ''}
                        ${e.status === 'published' ? `<button class="btn btn-secondary btn-sm" onclick="OrganizerPage.updateStatus('${e._id}', 'unpublished')">Unpublish</button>` : ''}
                        ${e.status === 'unpublished' ? `<button class="btn btn-success btn-sm" onclick="OrganizerPage.updateStatus('${e._id}', 'published')">Publish</button>` : ''}
                        <a href="#/organizer/analytics/${e._id}" class="btn btn-accent btn-sm">Analytics</a>
                        <button class="btn btn-secondary btn-sm" onclick="OrganizerPage.showEditForm('${e._id}')">Edit</button>
                        ${totalSold === 0 ? `<button class="btn btn-danger btn-sm" onclick="OrganizerPage.deleteEvent('${e._id}')">Delete</button>` : ''}
                      </div>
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

  showCreateForm() {
    const container = document.getElementById('organizer-content');
    if (!container) return;

    // Switch tab
    const tabs = document.querySelectorAll('.dashboard-tab');
    tabs.forEach(t => t.classList.remove('active'));
    if (tabs[1]) tabs[1].classList.add('active');

    container.innerHTML = this._renderEventForm();
    this.attachFormHandlers();
  },

  async showEditForm(eventId) {
    const container = document.getElementById('organizer-content');
    if (!container) return;

    try {
      const data = await API.get(`/events/${eventId}`);
      const event = data.event;
      container.innerHTML = this._renderEventForm(event);
      this.attachFormHandlers(event);
    } catch (error) {
      Toast.show(error.message, 'error');
    }
  },

  _renderEventForm(event = null) {
    const isEdit = !!event;
    const categories = ['conference', 'concert', 'workshop', 'seminar', 'sports', 'exhibition', 'meetup', 'festival', 'other'];

    // Format date for datetime-local input
    const formatForInput = (dateStr) => {
      if (!dateStr) return '';
      const d = new Date(dateStr);
      return d.toISOString().slice(0, 16);
    };

    const ticketTypesJSON = event ? JSON.stringify(event.ticketTypes.map(t => ({
      type: t.type, price: t.price, capacity: t.capacity
    }))) : '[]';

    return `
      <div class="card" style="max-width:800px;">
        <div class="card-header">
          <h3 class="card-title">${isEdit ? '✏️ Edit Event' : '✨ Create New Event'}</h3>
          <button class="btn btn-ghost" onclick="OrganizerPage.loadMyEvents()">← Back</button>
        </div>
        <div class="card-body">
          <form id="event-form">
            <div class="form-group">
              <label class="form-label" for="event-title">Event Title</label>
              <input type="text" id="event-title" class="form-input" placeholder="e.g., Tech Conference 2024" required value="${event ? event.title : ''}">
            </div>

            <div class="form-group">
              <label class="form-label" for="event-description">Description</label>
              <textarea id="event-description" class="form-textarea" placeholder="Describe your event..." required>${event ? event.description : ''}</textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="event-datetime">Start Date & Time</label>
                <input type="datetime-local" id="event-datetime" class="form-input" required value="${event ? formatForInput(event.dateTime) : ''}">
              </div>
              <div class="form-group">
                <label class="form-label" for="event-end-datetime">End Date & Time (Optional)</label>
                <input type="datetime-local" id="event-end-datetime" class="form-input" value="${event && event.endDateTime ? formatForInput(event.endDateTime) : ''}">
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="event-venue">Venue</label>
                <input type="text" id="event-venue" class="form-input" placeholder="e.g., Convention Center, New York" required value="${event ? event.venue : ''}">
              </div>
              <div class="form-group">
                <label class="form-label" for="event-category">Category</label>
                <select id="event-category" class="form-select" required>
                  ${categories.map(c => `<option value="${c}" ${event && event.category === c ? 'selected' : ''}>${Utils.getCategoryEmoji(c)} ${c}</option>`).join('')}
                </select>
              </div>
            </div>

            <hr class="form-divider">

            <h4 style="margin-bottom: var(--space-lg);">🎫 Ticket Types</h4>
            <div id="ticket-types-container"></div>
            <button type="button" class="btn btn-secondary btn-sm mt-md" id="add-ticket-type-btn">+ Add Ticket Type</button>

            <hr class="form-divider">

            <button type="submit" class="btn btn-primary btn-lg" id="save-event-btn">
              ${isEdit ? 'Update Event' : 'Create Event'}
            </button>
          </form>
        </div>
      </div>

      <script>
        // Initialize ticket types
        (function() {
          const existingTypes = ${ticketTypesJSON};
          if (existingTypes.length === 0) {
            OrganizerPage.addTicketTypeRow();
          } else {
            existingTypes.forEach(t => OrganizerPage.addTicketTypeRow(t));
          }
        })();
      </script>
    `;
  },

  addTicketTypeRow(data = null) {
    const container = document.getElementById('ticket-types-container');
    if (!container) return;

    const row = document.createElement('div');
    row.className = 'form-row mb-md';
    row.style.gridTemplateColumns = '1fr 1fr 1fr auto';
    row.style.alignItems = 'end';
    row.innerHTML = `
      <div class="form-group" style="margin-bottom:0;">
        <label class="form-label">Type Name</label>
        <input type="text" class="form-input tt-type" placeholder="e.g., VIP" required value="${data ? data.type : ''}">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label class="form-label">Price ($)</label>
        <input type="number" class="form-input tt-price" placeholder="0" min="0" step="0.01" required value="${data ? data.price : ''}">
      </div>
      <div class="form-group" style="margin-bottom:0;">
        <label class="form-label">Capacity</label>
        <input type="number" class="form-input tt-capacity" placeholder="100" min="1" required value="${data ? data.capacity : ''}">
      </div>
      <button type="button" class="btn btn-danger btn-icon" onclick="this.parentElement.remove()" style="margin-bottom:2px;" title="Remove">✕</button>
    `;
    container.appendChild(row);
  },

  attachFormHandlers(existingEvent = null) {
    // Add ticket type button
    const addBtn = document.getElementById('add-ticket-type-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => this.addTicketTypeRow());
    }

    // Form submission
    const form = document.getElementById('event-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('save-event-btn');
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span> Saving...';

        // Gather ticket types
        const types = [];
        const typeInputs = document.querySelectorAll('.tt-type');
        const priceInputs = document.querySelectorAll('.tt-price');
        const capInputs = document.querySelectorAll('.tt-capacity');

        for (let i = 0; i < typeInputs.length; i++) {
          if (typeInputs[i].value.trim()) {
            types.push({
              type: typeInputs[i].value.trim(),
              price: parseFloat(priceInputs[i].value) || 0,
              capacity: parseInt(capInputs[i].value) || 1
            });
          }
        }

        if (types.length === 0) {
          Toast.show('At least one ticket type is required.', 'warning');
          btn.disabled = false;
          btn.textContent = existingEvent ? 'Update Event' : 'Create Event';
          return;
        }

        const eventData = {
          title: document.getElementById('event-title').value.trim(),
          description: document.getElementById('event-description').value.trim(),
          dateTime: document.getElementById('event-datetime').value,
          endDateTime: document.getElementById('event-end-datetime').value || undefined,
          venue: document.getElementById('event-venue').value.trim(),
          category: document.getElementById('event-category').value,
          ticketTypes: types
        };

        try {
          if (existingEvent) {
            await API.put(`/events/${existingEvent._id}`, eventData);
            Toast.show('Event updated!', 'success');
          } else {
            await API.post('/events', eventData);
            Toast.show('Event created! You can now publish it.', 'success');
          }
          await this.loadMyEvents();

          // Switch back to events tab
          const tabs = document.querySelectorAll('.dashboard-tab');
          tabs.forEach(t => t.classList.remove('active'));
          if (tabs[0]) tabs[0].classList.add('active');
        } catch (error) {
          Toast.show(error.message, 'error');
        } finally {
          btn.disabled = false;
          btn.textContent = existingEvent ? 'Update Event' : 'Create Event';
        }
      });
    }
  },

  async updateStatus(eventId, status) {
    try {
      await API.patch(`/events/${eventId}/status`, { status });
      Toast.show(`Event ${status}!`, 'success');
      await this.loadMyEvents();
    } catch (error) {
      Toast.show(error.message, 'error');
    }
  },

  async deleteEvent(eventId) {
    Modal.confirm('Delete Event', 'Are you sure you want to delete this event? This action cannot be undone.', async () => {
      try {
        await API.delete(`/events/${eventId}`);
        Toast.show('Event deleted.', 'success');
        await this.loadMyEvents();
      } catch (error) {
        Toast.show(error.message, 'error');
      }
    });
  }
};
