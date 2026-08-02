App.init('checkin');

const checkinLog = [];

const simulateBtn = document.getElementById('simulate-scan-btn');
const manualBtn = document.getElementById('manual-checkin-btn');
const manualInput = document.getElementById('manual-code');
const resultEl = document.getElementById('checkin-result');
const logEl = document.getElementById('checkin-log');
const logCountEl = document.getElementById('log-count');

if (manualInput) {
  // Handle floating labels
  manualInput.addEventListener('blur', () => {
    if (manualInput.value.trim() !== "") manualInput.classList.add('has-value');
    else manualInput.classList.remove('has-value');
  });
}

if (simulateBtn) {
  simulateBtn.addEventListener('click', () => {
    // Simulate 80% scan success rate
    const success = Math.random() > 0.2;
    processCheckIn(success);
  });
}

if (manualBtn && manualInput) {
  manualBtn.addEventListener('click', () => {
    const code = manualInput.value.trim().toUpperCase();
    if (!code) {
      Toast.show('Enter a reference code first.', 'warning');
      return;
    }
    processCheckIn(Math.random() > 0.25, code);
    manualInput.value = '';
    manualInput.classList.remove('has-value');
  });
}

function processCheckIn(success, ref) {
  const events = getMockEvents();
  const randomEvent = events[Math.floor(Math.random() * events.length)];
  const reference = ref || `ET-${Math.floor(1000 + Math.random() * 8999)}-${['VVG', 'LQT', 'KWX', 'PMD'][Math.floor(Math.random() * 4)]}`;
  const now = new Date();

  if (resultEl) {
    if (success) {
      resultEl.innerHTML = `
        <div class="checkin-result valid">
          <div class="checkin-result-icon"><i class="ti ti-circle-check"></i></div>
          <div class="checkin-result-title">Check-in successful</div>
          <div class="checkin-result-detail">${randomEvent.title} · ${reference}</div>
        </div>
      `;
      Toast.show('Check-in successful', 'success');
    } else {
      const alreadyUsed = Math.random() > 0.5;
      resultEl.innerHTML = `
        <div class="checkin-result ${alreadyUsed ? 'warning' : 'invalid'}">
          <div class="checkin-result-icon"><i class="ti ti-${alreadyUsed ? 'alert-triangle' : 'circle-x'}"></i></div>
          <div class="checkin-result-title">${alreadyUsed ? 'Already checked in' : 'Invalid ticket'}</div>
          <div class="checkin-result-detail">${reference} ${alreadyUsed ? 'was scanned earlier today.' : 'could not be validated.'}</div>
        </div>
      `;
      Toast.show(alreadyUsed ? 'Already checked in' : 'Invalid ticket', alreadyUsed ? 'warning' : 'error');
    }
  }

  // Add to log
  checkinLog.unshift({ ref: reference, ok: success, time: now });
  renderLogList();
}

function renderLogList() {
  if (logCountEl) logCountEl.textContent = `${checkinLog.length} scans`;
  if (!logEl) return;
  
  if (checkinLog.length === 0) {
    logEl.innerHTML = `
      <div class="empty-state" style="border:none; padding:var(--sp-8);">
        <i class="ti ti-history"></i>
        <div class="empty-state-text">No scans yet this session.</div>
      </div>
    `;
    return;
  }

  logEl.innerHTML = checkinLog.slice(0, 8).map(item => `
    <div class="checkin-log-item">
      <span class="checkin-log-dot ${item.ok ? 'ok' : 'fail'}"></span>
      <span class="text-mono">${item.ref}</span>
      <span class="checkin-log-time">${item.time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
    </div>
  `).join('');
}

// Initialize Log List
renderLogList();
