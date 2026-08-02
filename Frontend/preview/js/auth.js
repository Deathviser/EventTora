let isRegisterMode = false;

function renderAuthCard() {
  const container = document.getElementById('auth-card-container');
  if (!container) return;

  container.innerHTML = `
    <div class="auth-logo">
      <a href="#/home" class="sidebar-logo-mark" style="width:44px; height:44px; font-size:19px; border-radius: var(--radius-sm); display:flex; align-items:center; justify-content:center; text-decoration:none;">ET</a>
    </div>
    <h1 class="auth-title">${isRegisterMode ? 'Create your account' : 'Welcome back'}</h1>
    <p class="auth-sub">${isRegisterMode ? 'Join EventEra and start discovering events worth showing up for.' : 'Sign in to manage your tickets and events.'}</p>

    ${isRegisterMode ? `
      <div class="role-select" id="role-select">
        <div class="role-option selected" data-role="attendee" id="role-attendee">
          <i class="ti ti-ticket"></i><span>Attend events</span>
        </div>
        <div class="role-option" data-role="organizer" id="role-organizer">
          <i class="ti ti-layout-dashboard"></i><span>Organize events</span>
        </div>
      </div>
    ` : ''}

    <form id="auth-form" style="display:flex; flex-direction:column; gap:12px;">
      ${isRegisterMode ? `
        <div class="field">
          <input type="text" id="auth-name" placeholder=" " required>
          <label>Full name</label>
        </div>
      ` : ''}
      <div class="field">
        <input type="email" id="auth-email" placeholder=" " required>
        <label>Email address</label>
      </div>
      <div class="field">
        <input type="password" id="auth-password" placeholder=" " required minlength="6">
        <label>Password</label>
      </div>
      <button type="submit" class="btn btn-primary btn-block btn-lg" id="auth-submit">
        ${isRegisterMode ? 'Create account' : 'Sign in'}
      </button>
    </form>

    <div class="auth-footer" style="margin-top:16px;">
      ${isRegisterMode
        ? `Already have an account? <a href="#" id="toggle-auth-mode">Sign in</a>`
        : `New to EventEra? <a href="#" id="toggle-auth-mode">Create one</a>`}
    </div>
  `;

  // Set up toggle trigger
  document.getElementById('toggle-auth-mode').addEventListener('click', (e) => {
    e.preventDefault();
    isRegisterMode = !isRegisterMode;
    renderAuthCard();
  });

  // Role Option Selection script
  if (isRegisterMode) {
    let selectedRole = 'attendee';
    const optAttendee = document.getElementById('role-attendee');
    const optOrganizer = document.getElementById('role-organizer');

    optAttendee.addEventListener('click', () => {
      optAttendee.classList.add('selected');
      optOrganizer.classList.remove('selected');
      selectedRole = 'attendee';
    });

    optOrganizer.addEventListener('click', () => {
      optOrganizer.classList.add('selected');
      optAttendee.classList.remove('selected');
      selectedRole = 'organizer';
    });
  }

  // Initialize inputs floating labels
  document.querySelectorAll('.field input').forEach(input => {
    input.addEventListener('blur', () => {
      if (input.value.trim() !== "") input.classList.add('has-value');
      else input.classList.remove('has-value');
    });
  });

  // Handle submit
  const form = document.getElementById('auth-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('auth-submit');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Please wait...';

    const email = document.getElementById('auth-email').value.trim();
    const name = isRegisterMode ? document.getElementById('auth-name').value.trim() : 'Demo User';
    const role = isRegisterMode ? document.querySelector('.role-option.selected').dataset.role : 'attendee';

    setTimeout(() => {
      const normalizedEmail = email.trim().toLowerCase();
      const mockUsers = getMockUsers();
      const existingUser = mockUsers.find(u => u.email.trim().toLowerCase() === normalizedEmail);

      if (isRegisterMode) {
        if (existingUser) {
          Toast.show('An account with this email already exists.', 'error');
          btn.disabled = false;
          btn.textContent = 'Create account';
          return;
        }

        // Create new mock user and append to list
        const newMockUser = {
          _id: 'u' + (mockUsers.length + 1),
          name: name,
          email: normalizedEmail,
          role: role === 'attendee' ? 'user' : role
        };
        mockUsers.push(newMockUser);
        saveMockUsers(mockUsers);

        // Login as the new user
        saveMockUser(newMockUser);
        Toast.show('Account created — welcome to EventEra!', 'success');
      } else {
        // Sign in mode: Verify credentials
        if (!existingUser) {
          Toast.show('Invalid email or password.', 'error');
          btn.disabled = false;
          btn.textContent = 'Sign in';
          return;
        }

        // Login as the existing user
        saveMockUser(existingUser);
        Toast.show(`Welcome back, ${existingUser.name.split(' ')[0]}!`, 'success');
      }
      
      setTimeout(() => {
        window.location.hash = '#/home';
      }, 1000);
    }, 700);
  });
}

// Initial render
renderAuthCard();
