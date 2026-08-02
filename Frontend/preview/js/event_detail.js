App.init('events');

// Parse URL ID parameter
const params = new URLSearchParams(window.location.search);
const eventId = params.get('id');

const wrapper = document.getElementById('detail-wrapper');

if (!eventId) {
  if (wrapper) {
    wrapper.innerHTML = `
      <div class="empty-state">
        <i class="ti ti-alert-circle"></i>
        <div class="empty-state-title">No Event Specified</div>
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

    document.title = `${e.title} — EventTora`;

    if (wrapper) {
      wrapper.innerHTML = `
        <a href="#/events" class="btn btn-ghost btn-sm" style="margin-bottom:var(--sp-5);"><i class="ti ti-arrow-left"></i> Back to events</a>

        <div class="event-detail-hero">
          <img src="${e.img}" alt="${e.title}">
          <div class="event-detail-hero-overlay">
            <div>
              <span class="badge badge-lavender"><i class="ti ${Utils.getCategoryIcon(e.category)}"></i> ${e.category}</span>
              <h1 style="font-size:30px; margin-top:14px; max-width:24ch; line-height:1.2;">${e.title}</h1>
            </div>
          </div>
        </div>

        <div class="event-detail-grid">
          <div>
            <div class="detail-meta-row"><i class="ti ti-calendar"></i> ${Utils.formatDateTime(e.dateTime)}</div>
            <div class="detail-meta-row"><i class="ti ti-map-pin"></i> ${e.venue}</div>
            <div class="detail-meta-row"><i class="ti ti-user-circle"></i> Hosted by ${e.organizer.name}</div>

            <h3 style="margin-top:var(--sp-8); margin-bottom:var(--sp-3); font-size:16px;">About this event</h3>
            <p class="text-secondary" style="font-size:14px; line-height:1.75; white-space: pre-line;">${e.description}</p>
          </div>

          <div class="booking-panel">
            <div class="card" style="padding:var(--sp-6);">
              <div class="eyebrow" style="margin-bottom:var(--sp-4);">Get tickets</div>
              <div id="ticket-tiers">
                ${e.ticketTypes.map((t, i) => `
                  <div class="ticket-tier ${i === 0 ? 'selected' : ''}" data-type="${t.type}" data-price="${t.price}">
                    <div>
                      <div class="ticket-tier-name">${t.type}</div>
                      <div class="text-muted" style="font-size:11px;">${t.capacity - t.sold} left</div>
                    </div>
                    <div class="ticket-tier-price">${Utils.formatCurrency(t.price)}</div>
                  </div>
                `).join('')}
              </div>
              <div class="flex items-center justify-between" style="margin:var(--sp-5) 0;">
                <span class="text-secondary" style="font-size:13px;">Quantity</span>
                <div class="qty-stepper">
                  <button id="qty-minus" type="button" aria-label="Decrease"><i class="ti ti-minus"></i></button>
                  <span id="qty-value">1</span>
                  <button id="qty-plus" type="button" aria-label="Increase"><i class="ti ti-plus"></i></button>
                </div>
              </div>
              <div class="ticket-divider" style="margin:var(--sp-4) 0;"></div>
              <div class="flex items-center justify-between" style="margin-bottom:var(--sp-5);">
                <span style="font-size:13.5px; font-weight:600;">Total</span>
                <span class="font-display text-gold" style="font-size:19px;" id="total-price">${Utils.formatCurrency(e.ticketTypes[0].price)}</span>
              </div>
              <button class="btn btn-primary btn-block btn-lg" id="book-btn">Book tickets</button>
            </div>
          </div>
        </div>
      `;

      // Attach dynamic ticket handler scripts
      let qty = 1;
      let selectedPrice = e.ticketTypes[0].price;
      let selectedType = e.ticketTypes[0].type;

      document.querySelectorAll('.ticket-tier').forEach(tier => {
        tier.addEventListener('click', () => {
          document.querySelectorAll('.ticket-tier').forEach(t => t.classList.remove('selected'));
          tier.classList.add('selected');
          selectedPrice = parseFloat(tier.dataset.price);
          selectedType = tier.dataset.type;
          updateTotal();
        });
      });

      const updateTotal = () => {
        document.getElementById('total-price').textContent = Utils.formatCurrency(selectedPrice * qty);
      };

      document.getElementById('qty-minus').addEventListener('click', () => {
        if (qty > 1) {
          qty--;
          document.getElementById('qty-value').textContent = qty;
          updateTotal();
        }
      });

      document.getElementById('qty-plus').addEventListener('click', () => {
        qty++;
        document.getElementById('qty-value').textContent = qty;
        updateTotal();
      });

      document.getElementById('book-btn').addEventListener('click', () => {
        // Show attendee details modal
        let attendeeFormHTML = `
          <h3 class="font-display" style="font-size:18px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; text-align: left;">
            🎫 Attendee Details
          </h3>
          <p class="text-secondary" style="font-size:13px; margin-bottom:20px; text-align: left;">Please provide the attendee details to complete the registration.</p>
          <form id="modal-attendee-form" style="display:flex; flex-direction:column; gap:16px; text-align: left;">
        `;

        for (let i = 0; i < qty; i++) {
          attendeeFormHTML += `
            <div style="border: 1px solid var(--border); border-radius: var(--radius); padding: var(--sp-4); background: rgba(255,255,255,0.02);">
              <h4 style="font-size:13.5px; margin-bottom: 12px; color: var(--gold);">Attendee ${i + 1}</h4>
              <div class="field">
                <input type="text" class="attendee-name" required placeholder=" ">
                <label>Full name</label>
              </div>
              <div style="display:grid; grid-template-columns: 1fr 1.2fr; gap:10px; margin-top:12px;">
                <div class="field" style="margin-bottom:0;">
                  <input type="number" class="attendee-age" min="1" max="120" required placeholder=" ">
                  <label>Age</label>
                </div>
                <div class="field" style="margin-bottom:0; display: flex; flex-direction: column; justify-content: flex-end;">
                  <select class="attendee-gender" required style="width:100%; background: var(--surface); color: var(--text-primary); border: 1px solid var(--border); border-radius: var(--radius); padding: 12px var(--sp-3); font-size:13px;">
                    <option value="" disabled selected>Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Others">Others</option>
                  </select>
                </div>
              </div>
            </div>
          `;
        }

        attendeeFormHTML += `
            <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:8px;">Proceed to Payment</button>
          </form>
        `;

        Modal.show(attendeeFormHTML);

        // Ensure floating labels remain aligned correctly
        document.querySelectorAll('.field input').forEach(input => {
          input.addEventListener('blur', () => {
            if (input.value.trim() !== "") input.classList.add('has-value');
            else input.classList.remove('has-value');
          });
        });

        // Attendee form submit handler
        document.getElementById('modal-attendee-form').addEventListener('submit', (evt) => {
          evt.preventDefault();
          
          const names = document.querySelectorAll('.attendee-name');
          const ages = document.querySelectorAll('.attendee-age');
          const genders = document.querySelectorAll('.attendee-gender');
          
          let isValid = true;
          const attendees = [];

          for (let i = 0; i < qty; i++) {
            const nameVal = names[i].value.trim();
            const ageVal = parseInt(ages[i].value);
            const genderVal = genders[i].value;

            if (!nameVal || isNaN(ageVal) || !genderVal) {
              isValid = false;
              break;
            }
            attendees.push({ name: nameVal, age: ageVal, gender: genderVal });
          }

          if (!isValid) {
            Toast.show('Please fill in all details for all attendees.', 'error');
            return;
          }

          // Save temporary attendee details and redirect to checkout page
          localStorage.setItem('temp_attendees', JSON.stringify(attendees));
          Modal.hide();
          window.location.href = `checkout.html?id=${e._id}&type=${encodeURIComponent(selectedType)}&qty=${qty}`;
        });
      });
    }
  });
}
