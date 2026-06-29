/**
 * Events Module — Event listing, search/filter, and event detail view
 */
const EventsPage = {
  currentPage: 1,
  currentSearch: '',
  currentCategory: 'all',

  renderLanding() {
    return `
      <!-- Hero Section -->
      <section class="hero">
        <div class="hero-content">
          <h1 class="hero-title">
            Discover <span class="hero-title-gradient">Unforgettable</span> Events
          </h1>
          <p class="hero-subtitle">
            Browse amazing events, book your tickets instantly, and get QR-coded entry — all in one premium platform.
          </p>
          <div class="hero-actions">
            <a href="#/events" class="btn btn-primary btn-lg">Explore Events</a>
            ${!API.isLoggedIn() ? '<a href="#/register" class="btn btn-secondary btn-lg">Get Started Free</a>' : ''}
          </div>
        </div>
      </section>

      <!-- Events Section -->
      <div class="page-container">
        <div class="section-header">
          <h2 class="section-title">Upcoming Events</h2>
          <p class="section-subtitle">Find your next unforgettable experience</p>
        </div>

        ${this._renderSearchBar()}

        <div id="events-grid" class="events-grid">
          ${this._renderSkeletons(6)}
        </div>

        <div id="events-pagination" class="pagination"></div>
      </div>
    `;
  },

  renderEventsPage() {
    return `
      <div class="page-container">
        <div class="section-header">
          <h2 class="section-title">All Events</h2>
          <p class="section-subtitle">Browse and discover events happening around you</p>
        </div>

        ${this._renderSearchBar()}

        <div id="events-grid" class="events-grid">
          ${this._renderSkeletons(6)}
        </div>

        <div id="events-pagination" class="pagination"></div>
      </div>
    `;
  },

  _renderSearchBar() {
    const categories = ['all', 'conference', 'concert', 'workshop', 'seminar', 'sports', 'exhibition', 'meetup', 'festival'];
    return `
      <div class="search-bar">
        <div class="search-input-wrapper">
          <span class="search-icon">🔍</span>
          <input type="text" class="form-input" id="event-search" placeholder="Search events by name, venue..." value="${this.currentSearch}">
        </div>
        <div class="filter-group" id="category-filters">
          ${categories.map(cat => `
            <button class="filter-chip ${this.currentCategory === cat ? 'active' : ''}" data-category="${cat}">
              ${cat === 'all' ? '🌐 All' : Utils.getCategoryEmoji(cat) + ' ' + cat}
            </button>
          `).join('')}
        </div>
      </div>
    `;
  },

  _renderSkeletons(count) {
    return Array(count).fill(`
      <div class="card">
        <div class="skeleton" style="height: 200px;"></div>
        <div class="card-body">
          <div class="skeleton" style="height: 24px; width: 80%; margin-bottom: 12px;"></div>
          <div class="skeleton" style="height: 16px; width: 60%; margin-bottom: 8px;"></div>
          <div class="skeleton" style="height: 16px; width: 50%; margin-bottom: 16px;"></div>
          <div class="skeleton" style="height: 20px; width: 40%;"></div>
        </div>
      </div>
    `).join('');
  },

  renderEventCard(event) {
    const minPrice = Math.min(...event.ticketTypes.map(t => t.price));
    const maxPrice = Math.max(...event.ticketTypes.map(t => t.price));
    const priceDisplay = minPrice === maxPrice
      ? (minPrice === 0 ? 'Free' : Utils.formatCurrency(minPrice))
      : `${Utils.formatCurrency(minPrice)} - ${Utils.formatCurrency(maxPrice)}`;

    const totalRemaining = event.ticketTypes.reduce((sum, t) => sum + (t.capacity - t.sold), 0);
    const isPast = new Date(event.dateTime) < new Date();

    return `
      <div class="card event-card" onclick="window.location.hash='#/events/${event._id}'" id="event-card-${event._id}">
        <div class="event-card-image">
          ${event.image
            ? `<img src="${event.image}" alt="${event.title}">`
            : `<div class="event-card-placeholder">${Utils.getCategoryEmoji(event.category)}</div>`
          }
          <span class="event-card-category">${event.category}</span>
        </div>
        <div class="event-card-body">
          <h3 class="event-card-title">${event.title}</h3>
          <div class="event-card-meta">
            <div class="event-card-meta-item">
              <span class="event-card-meta-icon">📅</span>
              <span>${Utils.formatDate(event.dateTime)}</span>
            </div>
            <div class="event-card-meta-item">
              <span class="event-card-meta-icon">⏰</span>
              <span>${Utils.formatTime(event.dateTime)}</span>
            </div>
            <div class="event-card-meta-item">
              <span class="event-card-meta-icon">📍</span>
              <span>${Utils.truncate(event.venue, 35)}</span>
            </div>
          </div>
          <div class="event-card-footer">
            <div class="event-card-price">
              <span class="price-label">From</span>
              ${priceDisplay}
            </div>
            <span class="badge ${isPast ? 'badge-error' : (totalRemaining > 0 ? 'badge-success' : 'badge-error')}">
              ${isPast ? 'Past Event' : (totalRemaining > 0 ? `${totalRemaining} left` : 'Sold Out')}
            </span>
          </div>
        </div>
      </div>
    `;
  },

  async renderEventDetail(eventId) {
    return `
      <div class="page-container">
        <div id="event-detail-content">
          <div class="loading-screen">
            <div class="loader-container">
              <div class="loader-ring"><div></div><div></div><div></div><div></div></div>
              <p class="loader-text">Loading event details...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  _renderEventDetailContent(event) {
    const isPast = new Date(event.dateTime) < new Date();
    const organizer = event.organizerId || {};

    return `
      <a href="#/events" class="btn btn-ghost mb-lg">← Back to Events</a>

      <div class="event-detail">
        <div class="event-detail-main">
          <div class="event-detail-image">
            ${event.image
              ? `<img src="${event.image}" alt="${event.title}">`
              : `<div class="event-detail-placeholder">${Utils.getCategoryEmoji(event.category)}</div>`
            }
          </div>

          <span class="badge badge-info event-detail-category">${event.category}</span>
          <h1 class="event-detail-title">${event.title}</h1>

          <div class="event-detail-meta">
            <div class="event-detail-meta-item">
              <span class="event-detail-meta-icon">📅</span>
              <span>${Utils.formatDateTime(event.dateTime)}</span>
            </div>
            ${event.endDateTime ? `
              <div class="event-detail-meta-item">
                <span class="event-detail-meta-icon">🏁</span>
                <span>Ends: ${Utils.formatDateTime(event.endDateTime)}</span>
              </div>
            ` : ''}
            <div class="event-detail-meta-item">
              <span class="event-detail-meta-icon">📍</span>
              <span>${event.venue}</span>
            </div>
            <div class="event-detail-meta-item">
              <span class="event-detail-meta-icon">👤</span>
              <span>Organized by ${organizer.name || 'Unknown'}</span>
            </div>
          </div>

          <div class="event-detail-description">
            <h3 style="margin-bottom: var(--space-md); color: var(--text-primary);">About This Event</h3>
            <p>${event.description.replace(/\n/g, '<br>')}</p>
          </div>
        </div>

        <!-- Booking Sidebar -->
        <div class="booking-sidebar">
          <div class="booking-card">
            <div class="booking-card-header">
              <h3>🎫 Get Tickets</h3>
              ${isPast ? '<span class="badge badge-error">Event has ended</span>' : ''}
            </div>
            <div class="booking-card-body">
              ${isPast ? '<p class="text-secondary">This event has already taken place.</p>' : this._renderTicketSelector(event)}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  _renderTicketSelector(event) {
    const ticketOptions = event.ticketTypes.map(tt => {
      const remaining = tt.capacity - tt.sold;
      const isSoldOut = remaining <= 0;
      return `
        <div class="ticket-type-option ${isSoldOut ? 'sold-out' : ''}" data-type="${tt.type}" data-price="${tt.price}" ${isSoldOut ? 'style="opacity:0.5;pointer-events:none;"' : ''}>
          <div>
            <div class="ticket-type-name">${tt.type}</div>
            <div class="ticket-type-info">${isSoldOut ? 'Sold Out' : `${remaining} remaining`}</div>
          </div>
          <div class="ticket-type-price">${tt.price === 0 ? 'Free' : Utils.formatCurrency(tt.price)}</div>
        </div>
      `;
    }).join('');

    return `
      <div id="ticket-types-list">${ticketOptions}</div>

      <div id="quantity-section" class="hidden">
        <label class="form-label">Quantity</label>
        <div class="quantity-selector">
          <button class="quantity-btn" id="qty-minus">−</button>
          <span class="quantity-value" id="qty-value">1</span>
          <button class="quantity-btn" id="qty-plus">+</button>
        </div>

        <div class="booking-total">
          <span class="booking-total-label">Total</span>
          <span class="booking-total-value" id="booking-total">$0.00</span>
        </div>

        <button class="btn btn-primary btn-block btn-lg mt-lg" id="book-now-btn">
          ${API.isLoggedIn() ? 'Book Now' : 'Login to Book'}
        </button>
      </div>
    `;
  },

  async loadEvents() {
    try {
      const params = new URLSearchParams({
        page: this.currentPage,
        limit: 12,
        ...(this.currentSearch && { search: this.currentSearch }),
        ...(this.currentCategory !== 'all' && { category: this.currentCategory })
      });

      const data = await API.get(`/events?${params}`);
      const grid = document.getElementById('events-grid');
      const paginationEl = document.getElementById('events-pagination');

      if (!grid) return;

      if (data.events.length === 0) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <div class="empty-state-icon">🔍</div>
            <h3 class="empty-state-title">No events found</h3>
            <p class="empty-state-text">Try adjusting your search or filters to find what you're looking for.</p>
          </div>
        `;
        if (paginationEl) paginationEl.innerHTML = '';
        return;
      }

      grid.innerHTML = data.events.map(e => this.renderEventCard(e)).join('');

      // Render pagination
      if (paginationEl && data.pagination.pages > 1) {
        let paginationHTML = '';
        paginationHTML += `<button class="pagination-btn" ${data.pagination.current <= 1 ? 'disabled' : ''} onclick="EventsPage.goToPage(${data.pagination.current - 1})">‹ Prev</button>`;
        for (let i = 1; i <= data.pagination.pages; i++) {
          paginationHTML += `<button class="pagination-btn ${i === data.pagination.current ? 'active' : ''}" onclick="EventsPage.goToPage(${i})">${i}</button>`;
        }
        paginationHTML += `<button class="pagination-btn" ${data.pagination.current >= data.pagination.pages ? 'disabled' : ''} onclick="EventsPage.goToPage(${data.pagination.current + 1})">Next ›</button>`;
        paginationEl.innerHTML = paginationHTML;
      }
    } catch (error) {
      const grid = document.getElementById('events-grid');
      if (grid) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column: 1 / -1;">
            <div class="empty-state-icon">⚠️</div>
            <h3 class="empty-state-title">Failed to load events</h3>
            <p class="empty-state-text">${error.message}</p>
            <button class="btn btn-primary" onclick="EventsPage.loadEvents()">Try Again</button>
          </div>
        `;
      }
    }
  },

  async loadEventDetail(eventId) {
    try {
      const data = await API.get(`/events/${eventId}`);
      const container = document.getElementById('event-detail-content');
      if (container) {
        container.innerHTML = this._renderEventDetailContent(data.event);
        this.attachTicketHandlers(data.event);
      }
    } catch (error) {
      Toast.show(error.message, 'error');
    }
  },

  attachSearchHandlers() {
    const searchInput = document.getElementById('event-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce((e) => {
        this.currentSearch = e.target.value;
        this.currentPage = 1;
        this.loadEvents();
      }, 400));
    }

    const filterBtns = document.querySelectorAll('[data-category]');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentCategory = btn.dataset.category;
        this.currentPage = 1;
        this.loadEvents();
      });
    });
  },

  attachTicketHandlers(event) {
    let selectedType = null;
    let quantity = 1;
    let price = 0;

    const options = document.querySelectorAll('.ticket-type-option:not(.sold-out)');
    const quantitySection = document.getElementById('quantity-section');
    const qtyValue = document.getElementById('qty-value');
    const totalEl = document.getElementById('booking-total');
    const bookBtn = document.getElementById('book-now-btn');

    const updateTotal = () => {
      if (totalEl) totalEl.textContent = price === 0 ? 'Free' : Utils.formatCurrency(price * quantity);
    };

    options.forEach(opt => {
      opt.addEventListener('click', () => {
        options.forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        selectedType = opt.dataset.type;
        price = parseFloat(opt.dataset.price);
        quantity = 1;
        if (qtyValue) qtyValue.textContent = '1';
        updateTotal();
        if (quantitySection) quantitySection.classList.remove('hidden');
      });
    });

    const minusBtn = document.getElementById('qty-minus');
    const plusBtn = document.getElementById('qty-plus');

    if (minusBtn) {
      minusBtn.addEventListener('click', () => {
        if (quantity > 1) {
          quantity--;
          if (qtyValue) qtyValue.textContent = quantity;
          updateTotal();
        }
      });
    }

    if (plusBtn) {
      plusBtn.addEventListener('click', () => {
        if (quantity < 10) {
          quantity++;
          if (qtyValue) qtyValue.textContent = quantity;
          updateTotal();
        }
      });
    }

    if (bookBtn) {
      bookBtn.addEventListener('click', async () => {
        if (!API.isLoggedIn()) {
          Toast.show('Please login to book tickets.', 'warning');
          window.location.hash = '#/login';
          return;
        }

        if (!selectedType) {
          Toast.show('Please select a ticket type.', 'warning');
          return;
        }

        bookBtn.disabled = true;
        bookBtn.innerHTML = '<span class="spinner"></span> Creating booking...';

        try {
          const data = await API.post('/bookings', {
            eventId: event._id,
            ticketType: selectedType,
            quantity
          });

          if (data.booking.paymentStatus === 'completed') {
            // Free ticket — go to dashboard
            Toast.show('Free tickets booked successfully!', 'success');
            window.location.hash = '#/dashboard';
          } else {
            // Go to checkout
            window.location.hash = `#/checkout/${data.booking._id}`;
          }
        } catch (error) {
          Toast.show(error.message, 'error');
        } finally {
          bookBtn.disabled = false;
          bookBtn.textContent = 'Book Now';
        }
      });
    }
  },

  goToPage(page) {
    this.currentPage = page;
    this.loadEvents();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};
