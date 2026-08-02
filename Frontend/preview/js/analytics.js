App.init('organizer');

// Parse URL parameter
const params = new URLSearchParams(window.location.search);
const eventId = params.get('id');

const chartsList = [];

const destroyCharts = () => {
  chartsList.forEach(c => c.destroy());
  chartsList.length = 0;
};

if (!eventId) {
  const titleEl = document.getElementById('analytics-title');
  if (titleEl) titleEl.textContent = 'No Event Specified';
} else {
  API.getEvent(eventId).then(e => {
    if (!e) {
      const titleEl = document.getElementById('analytics-title');
      if (titleEl) titleEl.textContent = 'Event Not Found';
      return;
    }

    const titleEl = document.getElementById('analytics-title');
    if (titleEl) titleEl.textContent = e.title;

    // Calculate statistics values
    const sold = e.ticketTypes.reduce((s, t) => s + t.sold, 0);
    const revenue = e.ticketTypes.reduce((s, t) => s + t.sold * t.price, 0);
    const checkedIn = Math.round(sold * 0.81);
    const checkinRate = sold > 0 ? 81 : 0;

    const soldEl = document.getElementById('val-sold');
    if (soldEl) soldEl.textContent = sold;

    const revEl = document.getElementById('val-revenue');
    if (revEl) revEl.textContent = Utils.formatCurrency(revenue);

    const checkEl = document.getElementById('val-checkin');
    if (checkEl) checkEl.textContent = checkedIn;

    const rateEl = document.getElementById('val-rate');
    if (rateEl) rateEl.textContent = `${checkinRate}%`;

    // Render Charts using Chart.js
    if (typeof Chart !== 'undefined') {
      destroyCharts();

      const gold = '#d4a23a', lavender = '#9c8fd9', muted = '#6b6558';
      Chart.defaults.color = muted;
      Chart.defaults.font.family = "'JetBrains Mono', monospace";
      Chart.defaults.font.size = 10.5;

      // Chart 1: Sales over Time
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const salesChartEl = document.getElementById('sales-chart');
      if (salesChartEl) {
        chartsList.push(new Chart(salesChartEl, {
          type: 'line',
          data: { 
            labels: days, 
            datasets: [{ 
              data: [12, 19, 14, 28, 41, 63, 38], 
              borderColor: gold, 
              backgroundColor: 'rgba(212,162,58,0.12)', 
              fill: true, 
              tension: 0.4, 
              pointRadius: 0, 
              borderWidth: 2 
            }] 
          },
          options: { 
            responsive: true, 
            maintainAspectRatio: false, 
            plugins: { legend: { display: false } }, 
            scales: { 
              x: { grid: { color: 'rgba(212,162,58,0.06)' } }, 
              y: { grid: { color: 'rgba(212,162,58,0.06)' } } 
            } 
          }
        }));
      }

      // Chart 2: Revenue by Tier
      const revChartEl = document.getElementById('revenue-chart');
      if (revChartEl) {
        chartsList.push(new Chart(revChartEl, {
          type: 'doughnut',
          data: { 
            labels: e.ticketTypes.map(t => t.type), 
            datasets: [{ 
              data: e.ticketTypes.map(t => t.sold * t.price), 
              backgroundColor: [gold, lavender, '#6fbf8b'], 
              borderColor: '#15130f', 
              borderWidth: 3 
            }] 
          },
          options: { 
            responsive: true, 
            maintainAspectRatio: false, 
            plugins: { legend: { position: 'bottom', labels: { padding: 14, boxWidth: 10 } } } 
          }
        }));
      }

      // Chart 3: Tickets breakdown by Tier
      const tixChartEl = document.getElementById('tickets-chart');
      if (tixChartEl) {
        chartsList.push(new Chart(tixChartEl, {
          type: 'bar',
          data: { 
            labels: e.ticketTypes.map(t => t.type), 
            datasets: [
              { label: 'Sold', data: e.ticketTypes.map(t => t.sold), backgroundColor: gold, borderRadius: 4 },
              { label: 'Remaining', data: e.ticketTypes.map(t => t.capacity - t.sold), backgroundColor: 'rgba(156,143,217,0.35)', borderRadius: 4 }
            ] 
          },
          options: { 
            responsive: true, 
            maintainAspectRatio: false, 
            plugins: { legend: { labels: { boxWidth: 10 } } }, 
            scales: { 
              x: { grid: { display: false } }, 
              y: { grid: { color: 'rgba(212,162,58,0.06)' } } 
            } 
          }
        }));
      }

      // Chart 4: Checkin rate status pie
      const checkinChartEl = document.getElementById('checkin-chart');
      if (checkinChartEl) {
        chartsList.push(new Chart(checkinChartEl, {
          type: 'doughnut',
          data: { 
            labels: ['Checked in', 'Not yet'], 
            datasets: [{ 
              data: [checkinRate, 100 - checkinRate], 
              backgroundColor: ['#6fbf8b', 'rgba(107,101,88,0.3)'], 
              borderColor: '#15130f', 
              borderWidth: 3 
            }] 
          },
          options: { 
            responsive: true, 
            maintainAspectRatio: false, 
            cutout: '70%', 
            plugins: { legend: { position: 'bottom', labels: { padding: 14, boxWidth: 10 } } } 
          }
        }));
      }
    }
  });
}
