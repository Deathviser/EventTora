App.applyTheme(); // Load saved theme

// Initialize State Management object
const formState = {
  eventTitle: '',
  eventDescription: '',
  eventType: '',
  eventDate: '',
  eventTime: '',
  eventVenue: '',
  eventCapacity: '',
  minPrice: '',
  maxPrice: '',
  ticketTiers: [],
  eventImage: '',
  qrImageUrl: ''
};

const form = document.getElementById('createEventForm');
const eventTypeGrid = document.getElementById('eventTypeGrid');
const qrEmpty = document.getElementById('qrEmpty');
const qrPreview = document.getElementById('qrPreview');
const addTierBtn = document.getElementById('addTierBtn');
const ticketTiersContainer = document.getElementById('ticketTiers');

// Setup input float labels class helper
const setupInputListeners = (el) => {
  el.addEventListener('input', () => {
    if (el.value.trim() !== "") el.classList.add('has-value');
    else el.classList.remove('has-value');
  });
  el.addEventListener('blur', () => {
    if (el.value.trim() !== "") el.classList.add('has-value');
    else el.classList.remove('has-value');
  });
};

document.querySelectorAll('.field input, .field textarea').forEach(setupInputListeners);

// Initialize event type selection options
eventTypeGrid.querySelectorAll('.event-type-option').forEach(option => {
  option.addEventListener('click', () => {
    eventTypeGrid.querySelectorAll('.event-type-option').forEach(o => o.classList.remove('selected'));
    option.classList.add('selected');
    formState.eventType = option.dataset.type;
    document.getElementById('eventType').value = option.dataset.type;
    generateQRPreview();
  });
});

const addTicketTier = (name = '', price = 0, capacity = 100) => {
  const row = document.createElement('div');
  row.className = 'tier-row';
  row.innerHTML = `
    <div class="field" style="margin-bottom:0;">
      <input type="text" placeholder=" " value="${name}" class="tier-name" required>
      <label>Tier name</label>
    </div>
    <div class="field" style="margin-bottom:0;">
      <input type="number" placeholder=" " value="${price}" min="0" class="tier-price" required>
      <label>Price ($)</label>
    </div>
    <div class="field" style="margin-bottom:0;">
      <input type="number" placeholder=" " value="${capacity}" min="1" class="tier-capacity" required>
      <label>Capacity</label>
    </div>
    <button type="button" class="btn btn-danger btn-icon" onclick="this.parentElement.remove(); generateQRPreview();" style="align-self:center; height:45px; width:45px;">✕</button>
  `;
  ticketTiersContainer.appendChild(row);

  row.querySelectorAll('.field input').forEach(input => {
    input.classList.add('has-value');
    setupInputListeners(input);
    input.addEventListener('input', generateQRPreview);
  });
};

// Add general ticket tier row by default
addTicketTier('General', 0, 100);

addTierBtn.addEventListener('click', (e) => {
  e.preventDefault();
  addTicketTier('', 0, 100);
});

// Form value changes events to update preview
const updatePreviewOnInput = (id, stateKey) => {
  const element = document.getElementById(id);
  if (element) {
    element.addEventListener('input', (e) => {
      formState[stateKey] = e.target.value;
      generateQRPreview();
    });
  }
};

updatePreviewOnInput('eventTitle', 'eventTitle');
updatePreviewOnInput('eventDescription', 'eventDescription');
updatePreviewOnInput('eventVenue', 'eventVenue');
updatePreviewOnInput('minPrice', 'minPrice');
updatePreviewOnInput('maxPrice', 'maxPrice');

const dateInput = document.getElementById('eventDate');
if (dateInput) {
  dateInput.addEventListener('change', (e) => {
    formState.eventDate = e.target.value;
    generateQRPreview();
  });
}

const timeInput = document.getElementById('eventTime');
if (timeInput) {
  timeInput.addEventListener('change', (e) => {
    formState.eventTime = e.target.value;
    generateQRPreview();
  });
}

function generateQRPreview() {
  if (!formState.eventTitle || !formState.eventType || !formState.eventDate || !formState.eventTime) {
    qrPreview.style.display = 'none';
    qrEmpty.style.display = 'flex';
    return;
  }

  qrEmpty.style.display = 'none';
  qrPreview.style.display = 'block';

  // Prepare QR data
  const eventId = 'event_' + Date.now();
  const qrData = {
    eventId: eventId,
    title: formState.eventTitle,
    type: formState.eventType,
    date: formState.eventDate,
    time: formState.eventTime,
    venue: formState.eventVenue,
    priceRange: `$${formState.minPrice || 0} - $${formState.maxPrice || 0}`
  };

  // Generate QR Code using QR Server API
  const qrCodeContainer = document.getElementById('qrCode');
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(JSON.stringify(qrData))}&color=0b0a08&bgcolor=ffffff`;
  
  qrCodeContainer.innerHTML = `<img src="${qrImageUrl}" alt="Event QR Code" />`;
  formState.qrImageUrl = qrImageUrl;

  // Update event details display
  document.getElementById('qrEventInfo').innerHTML = `
    <div class="qr-event-info-row"><span>Title:</span><strong>${formState.eventTitle}</strong></div>
    <div class="qr-event-info-row"><span>Type:</span><strong>${formState.eventType}</strong></div>
    <div class="qr-event-info-row"><span>Date:</span><strong>${Utils.formatDate(formState.eventDate)}</strong></div>
    <div class="qr-event-info-row"><span>Time:</span><strong>${Utils.formatTime(formState.eventDate + 'T' + formState.eventTime)}</strong></div>
    <div class="qr-event-info-row"><span>Venue:</span><strong>${formState.eventVenue || 'N/A'}</strong></div>
    <div class="qr-event-info-row"><span>Price:</span><strong>$${formState.minPrice || 0} - $${formState.maxPrice || 0}</strong></div>
  `;
}

// Download QR Code
document.getElementById('downloadQrBtn').addEventListener('click', () => {
  if (formState.qrImageUrl) {
    const link = document.createElement('a');
    link.href = formState.qrImageUrl;
    link.download = `${formState.eventTitle}-qr-code.png`;
    link.target = '_blank';
    link.click();
    Toast.show('QR code download opened!', 'success');
  } else {
    Toast.show('QR code not ready.', 'error');
  }
});

// Form Submission
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const tiers = [];
  document.querySelectorAll('.tier-row').forEach(row => {
    const name = row.querySelector('.tier-name').value.trim();
    const price = parseFloat(row.querySelector('.tier-price').value) || 0;
    const capacity = parseInt(row.querySelector('.tier-capacity').value) || 100;
    if (name) {
      tiers.push({ type: name, price, capacity, sold: 0 });
    }
  });

  if (tiers.length === 0) {
    Toast.show('Please add at least one ticket tier.', 'error');
    return;
  }

  const minP = parseFloat(document.getElementById('minPrice').value || 0);
  const maxP = parseFloat(document.getElementById('maxPrice').value || 0);
  if (maxP < minP) {
    Toast.show('Max price must be greater than or equal to min price.', 'error');
    return;
  }

  // Collect complete event details
  const newEvent = {
    title: document.getElementById('eventTitle').value.trim(),
    description: document.getElementById('eventDescription').value.trim(),
    dateTime: `${document.getElementById('eventDate').value}T${document.getElementById('eventTime').value}`,
    venue: document.getElementById('eventVenue').value.trim(),
    category: formState.eventType,
    img: document.getElementById('eventImage').value.trim() || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
    organizer: { name: API.getUser()?.name || 'Sarah Organizer' },
    status: 'published',
    ticketTypes: tiers
  };

  const submitBtn = document.getElementById('submitBtn');
  submitBtn.disabled = true;
  document.getElementById('submitText').innerHTML = '<span class="spinner"></span> Creating...';

  setTimeout(() => {
    API.createEvent(newEvent).then(() => {
      Toast.show('Event created successfully! 🎉', 'success');
      setTimeout(() => {
        window.location.href = 'organizer.html#/organizer';
      }, 1500);
    });
  }, 800);
});
