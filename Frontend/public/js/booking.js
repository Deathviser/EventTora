/**
 * Booking & Checkout Module
 */
const BookingPage = {
  async renderCheckout(bookingId) {
    return `
      <div class="page-container narrow">
        <div class="section-header text-center">
          <h1 class="section-title">Checkout</h1>
          <p class="section-subtitle">Complete your payment to confirm your tickets</p>
        </div>
        <div id="checkout-content">
          <div class="loading-screen">
            <div class="loader-container">
              <div class="loader-ring"><div></div><div></div><div></div><div></div></div>
              <p class="loader-text">Loading booking details...</p>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  async loadCheckout(bookingId) {
    try {
      const data = await API.get(`/bookings/${bookingId}`);
      const booking = data.booking;
      const event = booking.eventId;
      const container = document.getElementById('checkout-content');

      if (!container) return;

      if (booking.paymentStatus === 'completed') {
        container.innerHTML = this._renderPaymentSuccess(booking);
        return;
      }

      if (booking.paymentStatus === 'failed') {
        container.innerHTML = `
          <div class="payment-success">
            <div class="payment-success-icon">❌</div>
            <h2 class="text-error" style="font-size:1.4rem;font-weight:800;">Payment Failed</h2>
            <p class="text-secondary mt-md">This booking's payment has failed. Please create a new booking.</p>
            <a href="#/events/${event._id || event}" class="btn btn-primary mt-lg">Back to Event</a>
          </div>
        `;
        return;
      }

      container.innerHTML = `
        <div class="checkout-summary">
          <h3 style="margin-bottom: var(--space-lg);">📋 Order Summary</h3>
          <div class="checkout-item">
            <span class="checkout-item-label">Event</span>
            <span class="checkout-item-value">${event.title || 'Event'}</span>
          </div>
          <div class="checkout-item">
            <span class="checkout-item-label">Date</span>
            <span class="checkout-item-value">${event.dateTime ? Utils.formatDateTime(event.dateTime) : 'N/A'}</span>
          </div>
          <div class="checkout-item">
            <span class="checkout-item-label">Ticket Type</span>
            <span class="checkout-item-value">${booking.ticketType}</span>
          </div>
          <div class="checkout-item">
            <span class="checkout-item-label">Quantity</span>
            <span class="checkout-item-value">${booking.quantity}</span>
          </div>
          <div class="checkout-item">
            <span class="checkout-item-label">Booking Ref</span>
            <span class="checkout-item-value" style="font-family:monospace;">${booking.bookingReference}</span>
          </div>
          <div class="checkout-total">
            <span>Total</span>
            <span>${Utils.formatCurrency(booking.totalAmount)}</span>
          </div>
        </div>

        <h3 style="margin-bottom: var(--space-lg);">💳 Payment Method</h3>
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

        <button class="btn btn-primary btn-block btn-lg" id="pay-now-btn">
          Pay ${Utils.formatCurrency(booking.totalAmount)}
        </button>

        <p class="text-center text-muted mt-md" style="font-size:0.8rem;">
          🔒 This is a simulated payment for demo purposes. No real charges will be made.
        </p>
      `;

      this.attachCheckoutHandlers(booking);
    } catch (error) {
      Toast.show(error.message, 'error');
    }
  },

  _renderPaymentSuccess(booking) {
    return `
      <div class="payment-success">
        <div class="payment-success-icon">🎉</div>
        <h2 class="payment-success-title">Payment Successful!</h2>
        <p class="text-secondary">Your tickets have been confirmed and QR codes generated.</p>
        <p class="text-muted mt-sm" style="font-family:monospace;">Ref: ${booking.bookingReference}</p>
        <div class="flex gap-md justify-center mt-xl">
          <a href="#/dashboard" class="btn btn-primary">View My Tickets</a>
          <a href="#/events" class="btn btn-secondary">Browse More Events</a>
        </div>
      </div>
    `;
  },

  attachCheckoutHandlers(booking) {
    let selectedMethod = 'mock_card';

    // Payment method selection
    const methods = document.querySelectorAll('.payment-method');
    methods.forEach(m => {
      m.addEventListener('click', () => {
        methods.forEach(el => el.classList.remove('selected'));
        m.classList.add('selected');
        selectedMethod = m.dataset.method;
      });
    });

    // Pay button
    const payBtn = document.getElementById('pay-now-btn');
    if (payBtn) {
      payBtn.addEventListener('click', async () => {
        payBtn.disabled = true;
        const container = document.getElementById('checkout-content');

        // Show processing animation
        container.innerHTML = `
          <div class="payment-processing">
            <div class="spinner" style="width:48px;height:48px;border-width:3px;border-top-color:var(--primary);"></div>
            <h3 class="mt-lg">Processing Payment...</h3>
            <p class="text-secondary mt-sm">Please wait while we process your payment.</p>
          </div>
        `;

        try {
          const data = await API.post('/payments', {
            bookingId: booking._id,
            method: selectedMethod
          });

          container.innerHTML = this._renderPaymentSuccess(data.booking);
          Toast.show('Payment successful! Your tickets are ready.', 'success');
        } catch (error) {
          container.innerHTML = `
            <div class="payment-success">
              <div class="payment-success-icon">❌</div>
              <h2 class="text-error" style="font-size:1.4rem;font-weight:800;">Payment Failed</h2>
              <p class="text-secondary mt-md">${error.message}</p>
              <p class="text-muted mt-sm">The simulated payment has a 90% success rate. Please try again.</p>
              <button class="btn btn-primary mt-xl" onclick="window.location.hash='#/checkout/${booking._id}'; window.location.reload();">
                Try Again
              </button>
            </div>
          `;
          Toast.show('Payment failed. Please try again.', 'error');
        }
      });
    }
  }
};
