/**
 * Check-in Module — QR Scanner Page
 */
const CheckInPage = {
  scanner: null,

  render() {
    return `
      <div class="page-container">
        <div class="checkin-container">
          <div class="section-header text-center">
            <h1 class="section-title">QR Check-In</h1>
            <p class="section-subtitle">Scan attendee QR codes to validate entry</p>
          </div>

          <div class="card">
            <div class="card-body">
              <div id="scanner-wrapper" class="scanner-wrapper">
                <!-- html5-qrcode scanner renders here -->
              </div>

              <div class="flex gap-md justify-center mt-lg">
                <button class="btn btn-primary" id="start-scanner-btn" onclick="CheckInPage.startScanner()">
                  📷 Start Scanner
                </button>
                <button class="btn btn-secondary hidden" id="stop-scanner-btn" onclick="CheckInPage.stopScanner()">
                  ⏹ Stop Scanner
                </button>
              </div>

              <div id="checkin-result" class="hidden"></div>
            </div>
          </div>

          <div class="card mt-xl">
            <div class="card-header">
              <h3 class="card-title">Manual Check-In</h3>
            </div>
            <div class="card-body">
              <p class="text-secondary mb-md">Enter QR data manually if the scanner isn't available:</p>
              <div class="flex gap-md">
                <input type="text" class="form-input" id="manual-qr-input" placeholder="Paste QR code data here...">
                <button class="btn btn-primary" onclick="CheckInPage.manualCheckIn()">Check In</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async startScanner() {
    const startBtn = document.getElementById('start-scanner-btn');
    const stopBtn = document.getElementById('stop-scanner-btn');
    const resultEl = document.getElementById('checkin-result');

    try {
      if (typeof Html5Qrcode === 'undefined') {
        Toast.show('QR scanner library not loaded. Please refresh.', 'error');
        return;
      }

      this.scanner = new Html5Qrcode('scanner-wrapper');

      await this.scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0
        },
        async (decodedText) => {
          // Stop scanning after a successful read
          await this.stopScanner();
          await this.processCheckIn(decodedText);
        },
        (errorMessage) => {
          // Scan error (no QR detected) — ignore
        }
      );

      if (startBtn) startBtn.classList.add('hidden');
      if (stopBtn) stopBtn.classList.remove('hidden');
      if (resultEl) resultEl.classList.add('hidden');

      Toast.show('Scanner started! Point at a QR code.', 'info');
    } catch (error) {
      Toast.show(`Camera error: ${error.message || error}`, 'error');
    }
  },

  async stopScanner() {
    const startBtn = document.getElementById('start-scanner-btn');
    const stopBtn = document.getElementById('stop-scanner-btn');

    try {
      if (this.scanner) {
        await this.scanner.stop();
        this.scanner.clear();
        this.scanner = null;
      }
    } catch (e) {
      // Ignore stop errors
    }

    if (startBtn) startBtn.classList.remove('hidden');
    if (stopBtn) stopBtn.classList.add('hidden');
  },

  async manualCheckIn() {
    const input = document.getElementById('manual-qr-input');
    if (!input || !input.value.trim()) {
      Toast.show('Please enter QR data.', 'warning');
      return;
    }
    await this.processCheckIn(input.value.trim());
    input.value = '';
  },

  async processCheckIn(qrData) {
    const resultEl = document.getElementById('checkin-result');
    if (!resultEl) return;

    resultEl.classList.remove('hidden');
    resultEl.innerHTML = `
      <div style="text-align:center;padding:2rem;">
        <div class="spinner" style="width:32px;height:32px;border-top-color:var(--primary);"></div>
        <p class="text-secondary mt-md">Validating ticket...</p>
      </div>
    `;

    try {
      const data = await API.post('/checkin', { qrData });

      const ticket = data.ticket || {};
      const event = ticket.event || {};
      const attendee = ticket.attendee || {};

      resultEl.innerHTML = `
        <div class="checkin-result valid">
          <div class="checkin-result-icon">✅</div>
          <div class="checkin-result-text text-success">Check-In Successful!</div>
          <div class="checkin-result-details">
            <p><strong>Attendee:</strong> ${attendee.name || 'N/A'}</p>
            <p><strong>Event:</strong> ${event.title || 'N/A'}</p>
            <p><strong>Ticket:</strong> ${ticket.ticketType || 'N/A'}</p>
            <p><strong>Time:</strong> ${ticket.checkInTime ? Utils.formatDateTime(ticket.checkInTime) : 'Just now'}</p>
          </div>
          <button class="btn btn-primary mt-lg" onclick="CheckInPage.startScanner()">Scan Next</button>
        </div>
      `;

      Toast.show('Check-in successful!', 'success');
    } catch (error) {
      const isAlreadyUsed = error.message.includes('already checked in');
      const icon = isAlreadyUsed ? '⚠️' : '❌';
      const cls = isAlreadyUsed ? 'already_used' : 'invalid';
      const title = isAlreadyUsed ? 'Already Checked In' : 'Invalid Ticket';

      resultEl.innerHTML = `
        <div class="checkin-result ${cls}">
          <div class="checkin-result-icon">${icon}</div>
          <div class="checkin-result-text ${isAlreadyUsed ? 'text-warning' : 'text-error'}">${title}</div>
          <div class="checkin-result-details">
            <p>${error.message}</p>
          </div>
          <button class="btn btn-primary mt-lg" onclick="CheckInPage.startScanner()">Scan Next</button>
        </div>
      `;

      Toast.show(error.message, isAlreadyUsed ? 'warning' : 'error');
    }
  },

  cleanup() {
    this.stopScanner();
  }
};
