/**
 * Analytics Module — Charts and reports for organizers
 */
const AnalyticsPage = {
  charts: [],

  render(eventId) {
    return `
      <div class="page-container">
        <div class="section-header flex justify-between items-center flex-wrap gap-md">
          <div>
            <h1 class="section-title">Event Analytics</h1>
            <p class="section-subtitle" id="analytics-event-name">Loading...</p>
          </div>
          <div class="flex gap-md">
            <button class="btn btn-accent" id="export-csv-btn" onclick="AnalyticsPage.exportCSV('${eventId}')">📥 Export CSV</button>
            <a href="#/organizer" class="btn btn-secondary">← Back</a>
          </div>
        </div>

        <div id="analytics-stats" class="stats-grid mb-xl">
          ${Array(5).fill('<div class="stat-card"><div class="skeleton" style="height:80px;"></div></div>').join('')}
        </div>

        <div class="dashboard-grid" id="analytics-charts">
          <div class="chart-container">
            <h3 class="chart-title">📊 Sales Over Time</h3>
            <div class="chart-wrapper">
              <canvas id="sales-chart"></canvas>
            </div>
          </div>
          <div class="chart-container">
            <h3 class="chart-title">🥧 Revenue by Ticket Type</h3>
            <div class="chart-wrapper">
              <canvas id="revenue-chart"></canvas>
            </div>
          </div>
          <div class="chart-container">
            <h3 class="chart-title">🎫 Ticket Sales Breakdown</h3>
            <div class="chart-wrapper">
              <canvas id="tickets-chart"></canvas>
            </div>
          </div>
          <div class="chart-container">
            <h3 class="chart-title">📊 Check-In Status</h3>
            <div class="chart-wrapper">
              <canvas id="checkin-chart"></canvas>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async loadAnalytics(eventId) {
    try {
      const [analyticsData, checkInData] = await Promise.all([
        API.get(`/analytics/${eventId}`),
        API.get(`/analytics/${eventId}/checkins`)
      ]);

      const a = analyticsData.analytics;
      const c = checkInData.checkIns;

      // Update event name
      const nameEl = document.getElementById('analytics-event-name');
      if (nameEl) nameEl.textContent = a.eventTitle;

      // Update stats
      const statsEl = document.getElementById('analytics-stats');
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="stat-card">
            <div class="stat-card-icon">🎫</div>
            <div class="stat-card-value">${a.totalSold}</div>
            <div class="stat-card-label">Tickets Sold</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon">💰</div>
            <div class="stat-card-value">${Utils.formatCurrency(a.totalRevenue)}</div>
            <div class="stat-card-label">Total Revenue</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon">📋</div>
            <div class="stat-card-value">${a.totalBookings}</div>
            <div class="stat-card-label">Total Bookings</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon">✅</div>
            <div class="stat-card-value">${c.checkedIn}</div>
            <div class="stat-card-label">Checked In</div>
          </div>
          <div class="stat-card">
            <div class="stat-card-icon">📈</div>
            <div class="stat-card-value">${a.checkInRate}%</div>
            <div class="stat-card-label">Check-In Rate</div>
          </div>
        `;
      }

      // Render charts
      this.destroyCharts();
      this.renderSalesChart(a.salesTimeline);
      this.renderRevenueChart(a.revenueByType);
      this.renderTicketsChart(a.ticketBreakdown);
      this.renderCheckInChart(c);
    } catch (error) {
      Toast.show(error.message, 'error');
    }
  },

  renderSalesChart(timeline) {
    const ctx = document.getElementById('sales-chart');
    if (!ctx || typeof Chart === 'undefined') return;

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: timeline.map(t => t.date),
        datasets: [
          {
            label: 'Tickets Sold',
            data: timeline.map(t => t.count),
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#8b5cf6',
            pointBorderColor: '#fff',
            pointRadius: 4
          },
          {
            label: 'Revenue ($)',
            data: timeline.map(t => t.revenue),
            borderColor: '#06b6d4',
            backgroundColor: 'rgba(6, 182, 212, 0.1)',
            fill: true,
            tension: 0.4,
            yAxisID: 'y1',
            pointBackgroundColor: '#06b6d4',
            pointBorderColor: '#fff',
            pointRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          x: {
            ticks: { color: '#64748b' },
            grid: { color: 'rgba(148,163,184,0.1)' }
          },
          y: {
            ticks: { color: '#64748b' },
            grid: { color: 'rgba(148,163,184,0.1)' }
          },
          y1: {
            position: 'right',
            ticks: { color: '#64748b' },
            grid: { drawOnChartArea: false }
          }
        }
      }
    });
    this.charts.push(chart);
  },

  renderRevenueChart(revenueByType) {
    const ctx = document.getElementById('revenue-chart');
    if (!ctx || typeof Chart === 'undefined') return;

    const colors = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

    const chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: revenueByType.map(r => r.label),
        datasets: [{
          data: revenueByType.map(r => r.value),
          backgroundColor: colors.slice(0, revenueByType.length),
          borderColor: '#16162a',
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', padding: 16 }
          }
        }
      }
    });
    this.charts.push(chart);
  },

  renderTicketsChart(breakdown) {
    const ctx = document.getElementById('tickets-chart');
    if (!ctx || typeof Chart === 'undefined') return;

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: breakdown.map(t => t.type),
        datasets: [
          {
            label: 'Sold',
            data: breakdown.map(t => t.sold),
            backgroundColor: 'rgba(139, 92, 246, 0.8)',
            borderRadius: 6
          },
          {
            label: 'Remaining',
            data: breakdown.map(t => t.remaining),
            backgroundColor: 'rgba(6, 182, 212, 0.4)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#94a3b8' } }
        },
        scales: {
          x: {
            ticks: { color: '#64748b' },
            grid: { color: 'rgba(148,163,184,0.1)' }
          },
          y: {
            ticks: { color: '#64748b' },
            grid: { color: 'rgba(148,163,184,0.1)' }
          }
        }
      }
    });
    this.charts.push(chart);
  },

  renderCheckInChart(checkIns) {
    const ctx = document.getElementById('checkin-chart');
    if (!ctx || typeof Chart === 'undefined') return;

    const chart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: ['Checked In', 'Not Checked In'],
        datasets: [{
          data: [checkIns.checkedIn, checkIns.notCheckedIn],
          backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(100, 116, 139, 0.4)'],
          borderColor: '#16162a',
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', padding: 16 }
          }
        }
      }
    });
    this.charts.push(chart);
  },

  async exportCSV(eventId) {
    try {
      const result = await API.request(`/analytics/${eventId}/export`, { method: 'GET' });
      if (result.blob) {
        Utils.downloadBlob(result.blob, result.filename);
        Toast.show('CSV exported successfully!', 'success');
      }
    } catch (error) {
      Toast.show(error.message, 'error');
    }
  },

  destroyCharts() {
    this.charts.forEach(c => c.destroy());
    this.charts = [];
  }
};
