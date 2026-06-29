/**
 * Auth Module — Login & Registration Pages
 */
const AuthPages = {
  renderLogin() {
    return `
      <div class="auth-page">
        <div class="auth-card">
          <h1 class="auth-title">Welcome Back</h1>
          <p class="auth-subtitle">Sign in to your EventHub account</p>

          <form id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-email">Email Address</label>
              <input type="email" id="login-email" class="form-input" placeholder="you@example.com" required autocomplete="email">
            </div>

            <div class="form-group">
              <label class="form-label" for="login-password">Password</label>
              <input type="password" id="login-password" class="form-input" placeholder="Enter your password" required autocomplete="current-password">
            </div>

            <button type="submit" class="btn btn-primary btn-block btn-lg" id="login-btn">
              Sign In
            </button>
          </form>

          <div class="auth-footer">
            Don't have an account? <a href="#/register">Create one</a>
          </div>
        </div>
      </div>
    `;
  },

  renderRegister() {
    return `
      <div class="auth-page">
        <div class="auth-card">
          <h1 class="auth-title">Create Account</h1>
          <p class="auth-subtitle">Join EventHub and discover amazing events</p>

          <form id="register-form">
            <div class="form-group">
              <label class="form-label" for="register-name">Full Name</label>
              <input type="text" id="register-name" class="form-input" placeholder="John Doe" required autocomplete="name">
            </div>

            <div class="form-group">
              <label class="form-label" for="register-email">Email Address</label>
              <input type="email" id="register-email" class="form-input" placeholder="you@example.com" required autocomplete="email">
            </div>

            <div class="form-group">
              <label class="form-label" for="register-password">Password</label>
              <input type="password" id="register-password" class="form-input" placeholder="Min. 6 characters" required minlength="6" autocomplete="new-password">
            </div>

            <div class="form-group">
              <label class="form-label" for="register-role">I want to</label>
              <select id="register-role" class="form-select" required>
                <option value="attendee">Attend Events</option>
                <option value="organizer">Organize Events</option>
              </select>
            </div>

            <button type="submit" class="btn btn-primary btn-block btn-lg" id="register-btn">
              Create Account
            </button>
          </form>

          <div class="auth-footer">
            Already have an account? <a href="#/login">Sign in</a>
          </div>
        </div>
      </div>
    `;
  },

  attachLoginHandlers() {
    const form = document.getElementById('login-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('login-btn');
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Signing in...';

      try {
        const data = await API.post('/auth/login', { email, password });
        API.setAuth(data.token, data.user);
        Toast.show(`Welcome back, ${data.user.name}!`, 'success');
        window.location.hash = '#/';
      } catch (error) {
        Toast.show(error.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    });
  },

  attachRegisterHandlers() {
    const form = document.getElementById('register-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('register-btn');
      const name = document.getElementById('register-name').value.trim();
      const email = document.getElementById('register-email').value.trim();
      const password = document.getElementById('register-password').value;
      const role = document.getElementById('register-role').value;

      btn.disabled = true;
      btn.innerHTML = '<span class="spinner"></span> Creating account...';

      try {
        const data = await API.post('/auth/register', { name, email, password, role });
        API.setAuth(data.token, data.user);
        Toast.show(`Account created! Welcome, ${data.user.name}!`, 'success');
        window.location.hash = '#/';
      } catch (error) {
        Toast.show(error.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Create Account';
      }
    });
  }
};
