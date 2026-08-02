App.init('events');

const params = new URLSearchParams(window.location.search);
const eventId = params.get('id');
const ticketType = params.get('type');
const qty = parseInt(params.get('qty')) || 1;

const wrapper = document.getElementById('checkout-wrapper');

if (!eventId || !ticketType) {
  if (wrapper) {
    wrapper.innerHTML = `
      <div class="empty-state">
        <i class="ti ti-alert-circle"></i>
        <div class="empty-state-title">Invalid Checkout Session</div>
        <a href="#/events" class="btn btn-primary btn-sm mt-4">Back to events</a>
      </div>
    `;
  }
} else {
  API.getEvent(eventId).then(e => {
    if (!e) {
      if (wrapper) {
        wrapper.innerHTML = `
          <div class="empty-state">
            <i class="ti ti-alert-circle"></i>
            <div class="empty-state-title">Event Not Found</div>
            <a href="#/events" class="btn btn-primary btn-sm mt-4">Back to events</a>
          </div>
        `;
      }
      return;
    }

    const tt = e.ticketTypes.find(t => t.type === ticketType);
    const price = tt ? tt.price : 0;
    const totalAmount = price * qty;

    if (wrapper) {
      wrapper.innerHTML = `
        <h2 style="margin-bottom:var(--sp-6);">Checkout</h2>
        <div class="checkout-summary">
          <h3 style="margin-bottom: var(--sp-4);">📋 Order Summary</h3>
          <div class="checkout-item">
            <span class="checkout-item-label">Event</span>
            <span class="checkout-item-value">${e.title}</span>
          </div>
          <div class="checkout-item">
            <span class="checkout-item-label">Date & Time</span>
            <span class="checkout-item-value">${Utils.formatDateTime(e.dateTime)}</span>
          </div>
          <div class="checkout-item">
            <span class="checkout-item-label">Ticket Type</span>
            <span class="checkout-item-value">${ticketType}</span>
          </div>
          <div class="checkout-item">
            <span class="checkout-item-label">Quantity</span>
            <span class="checkout-item-value">${qty}</span>
          </div>
          <div class="checkout-total">
            <span>Total</span>
            <span>${Utils.formatCurrency(totalAmount)}</span>
          </div>
        </div>

        <h3 style="margin-bottom: var(--sp-4);">💳 Payment Method</h3>
        <div class="payment-methods" id="payment-methods">
          <div class="payment-method selected" data-method="mock_card">
            <div class="payment-method-icon">💳</div>
            <div class="payment-method-name">Card</div>
          </div>
          <div class="payment-method" data-method="mock_upi">
            <div class="payment-method-icon">📱</div>
            <div class="payment-method-name">UPI</div>
          </div>
          <div class="payment-method" data-method="mock_wallet">
            <div class="payment-method-icon">👛</div>
            <div class="payment-method-name">Wallet</div>
          </div>
        </div>

        <button class="btn btn-primary btn-block btn-lg" id="pay-btn">
          Pay ${Utils.formatCurrency(totalAmount)}
        </button>

        <p class="text-center text-muted" style="font-size:12px; margin-top:20px;">
          🔒 This is a simulated checkout page. No real transactions will be processed.
        </p>
      `;

      // Select payment method click handlers
      const methods = document.querySelectorAll('.payment-method');
      methods.forEach(m => {
        m.addEventListener('click', () => {
          methods.forEach(el => el.classList.remove('selected'));
          m.classList.add('selected');
        });
      });

      // Pay button click handler
      document.getElementById('pay-btn').addEventListener('click', () => {
        const payBtn = document.getElementById('pay-btn');
        payBtn.disabled = true;
        payBtn.innerHTML = `<span class="spinner"></span> Processing payment...`;

        setTimeout(() => {
          // Increment sold count in mock database
          const events = getMockEvents();
          const activeEv = events.find(item => item._id === e._id);
          if (activeEv) {
            const ticket = activeEv.ticketTypes.find(t => t.type === ticketType);
            if (ticket) {
              ticket.sold += qty;
              saveMockEvents(events);
            }
          }

          // Simulate adding ticket to dashboard bookings
          Toast.show('Payment successful! Booking confirmed. 🎉', 'success');
          setTimeout(() => {
            window.location.href = 'dashboard.html';
          }, 1500);
        }, 1500);
      });
    }
  });
}
