App.init('events');

const searchInput = document.getElementById('listing-search');
const categorySelect = document.getElementById('filter-category');
const sortSelect = document.getElementById('filter-sort');

// Retrieve search query if passed from home page
const passedQuery = localStorage.getItem('eventera_search_query');
if (passedQuery) {
  searchInput.value = passedQuery;
  localStorage.removeItem('eventera_search_query');
}

// Add field active styling class helper
if (searchInput && categorySelect && sortSelect) {
  [searchInput, categorySelect, sortSelect].forEach(el => {
    el.classList.add('has-value');
    if (el.tagName === 'SELECT') {
      el.addEventListener('change', () => renderGrid());
    }
  });

  searchInput.addEventListener('input', Utils.debounce(() => renderGrid(), 250));
}

function renderGrid() {
  const grid = document.getElementById('events-grid');
  if (!grid) return;

  const searchVal = searchInput.value.toLowerCase().trim();
  const categoryVal = categorySelect.value;
  const sortVal = sortSelect.value;

  const allEvents = getMockEvents();
  let events = allEvents.filter(e => {
    const matchSearch = !searchVal || e.title.toLowerCase().includes(searchVal) || e.venue.toLowerCase().includes(searchVal);
    const matchCat = categoryVal === 'all' || e.category === categoryVal;
    return matchSearch && matchCat;
  });

  // Update listings count subtitle
  document.getElementById('listings-count').textContent = `${events.length} live listings across festivals, talks, workshops and more.`;

  // Sorting
  if (sortVal === 'date') events.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  if (sortVal === 'price-low') events.sort((a, b) => Utils.minPrice(a.ticketTypes) - Utils.minPrice(b.ticketTypes));
  if (sortVal === 'price-high') events.sort((a, b) => Utils.minPrice(b.ticketTypes) - Utils.minPrice(a.ticketTypes));

  if (events.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <i class="ti ti-mood-empty"></i>
        <div class="empty-state-title">No events match</div>
        <div class="empty-state-text">Try a different search term or clear the category filter.</div>
      </div>
    `;
    return;
  }

  grid.innerHTML = events.map(e => {
    const pct = Utils.soldPct(e.ticketTypes);
    const minP = Utils.minPrice(e.ticketTypes);
    return `
      <a href="#/events/${e._id}" class="event-card card-hover">
        <div class="event-card-media">
          <img src="${e.img}" alt="${e.title}" loading="lazy">
          <div class="event-card-gradient"></div>
          <div class="event-card-date-badge">
            <div class="month">${Utils.monthShort(e.dateTime)}</div>
            <div class="day">${Utils.dayNum(e.dateTime)}</div>
          </div>
          <div class="event-card-category"><i class="ti ${Utils.getCategoryIcon(e.category)}"></i> ${e.category}</div>
          <div class="event-card-overlay-text">
            <div class="venue"><i class="ti ti-map-pin"></i> ${e.venue}</div>
          </div>
        </div>
        <div class="event-card-body">
          <div class="event-card-title">${e.title}</div>
          <div>
            <div class="availability-bar"><div class="availability-bar-fill ${pct > 85 ? 'high' : ''}" style="width:${pct}%;"></div></div>
            <div class="availability-label">${pct}% claimed</div>
          </div>
          <div class="event-card-footer">
            <div class="event-card-organizer">
              <div class="avatar">${Utils.initials(e.organizer.name)}</div>
              <div class="event-card-organizer-name">${e.organizer.name}</div>
            </div>
            <div class="event-card-price">
              <span class="from">from</span>
              ${Utils.formatCurrency(minP)}
            </div>
          </div>
        </div>
      </a>
    `;
  }).join('');
}

// Initial render
renderGrid();
