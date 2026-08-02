// Initialize App sidebar/footer components
App.init('home');

// Populate dynamic values
const events = getMockEvents();
document.getElementById('live-events-val').textContent = (events.length * 38) + '+';

// Render Hero Cards
const visual = document.getElementById('hero-visual-container');
if (events.length >= 3) {
  visual.innerHTML = `
    <div class="hero-visual-glow"></div>
    <div class="hero-visual-card card-a">
      <img src="${events[0].img}" alt="">
      <div class="hero-visual-card-body">
        <span class="badge badge-gold">${events[0].category}</span>
        <div class="hero-visual-card-title">${events[0].title}</div>
        <div class="hero-visual-card-meta">${Utils.formatDate(events[0].dateTime)}</div>
      </div>
    </div>
    <div class="hero-visual-card card-b">
      <img src="${events[2].img}" alt="">
      <div class="hero-visual-card-body">
        <span class="badge badge-lavender">${events[2].category}</span>
        <div class="hero-visual-card-title">${events[2].title}</div>
        <div class="hero-visual-card-meta">${Utils.formatDate(events[2].dateTime)}</div>
      </div>
    </div>
  `;
}

// Hero Search redirection to events list page
const form = document.getElementById('hero-search-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = document.getElementById('hero-search-input').value.trim();
    localStorage.setItem('eventera_search_query', query);
    window.location.hash = '#/events';
  });
}

// Populate Featured Event Grid
setTimeout(() => {
  const grid = document.getElementById('landing-events-grid');
  if (grid) {
    grid.innerHTML = events.slice(0, 3).map(e => `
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
            <div class="availability-bar"><div class="availability-bar-fill ${Utils.soldPct(e.ticketTypes) > 85 ? 'high' : ''}" style="width:${Utils.soldPct(e.ticketTypes)}%;"></div></div>
            <div class="availability-label">${Utils.soldPct(e.ticketTypes)}% claimed</div>
          </div>
          <div class="event-card-footer">
            <div class="event-card-organizer">
              <div class="avatar">${Utils.initials(e.organizer.name)}</div>
              <div class="event-card-organizer-name">${e.organizer.name}</div>
            </div>
            <div class="event-card-price">
              <span class="from">from</span>
              ${Utils.formatCurrency(Utils.minPrice(e.ticketTypes))}
            </div>
          </div>
        </div>
      </a>
    `).join('');
  }
}, 250);
