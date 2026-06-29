/**
 * API Utility — Centralized Fetch wrapper with JWT injection and error handling
 */
const API = {
  baseURL: '/api',

  // Get stored JWT token
  getToken() {
    return localStorage.getItem('ems_token');
  },

  // Get stored user
  getUser() {
    const user = localStorage.getItem('ems_user');
    return user ? JSON.parse(user) : null;
  },

  // Check if user is logged in
  isLoggedIn() {
    return !!this.getToken();
  },

  // Store auth data
  setAuth(token, user) {
    localStorage.setItem('ems_token', token);
    localStorage.setItem('ems_user', JSON.stringify(user));
  },

  // Clear auth data
  clearAuth() {
    localStorage.removeItem('ems_token');
    localStorage.removeItem('ems_user');
  },

  // Core fetch wrapper
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    // Inject JWT token if available
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      // Handle non-JSON responses (like CSV downloads)
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('text/csv')) {
        if (!response.ok) throw new Error('Failed to download file');
        const blob = await response.blob();
        return { blob, filename: this._getFilename(response) };
      }

      const data = await response.json();

      if (!response.ok) {
        // Handle 401 — redirect to login
        if (response.status === 401) {
          this.clearAuth();
          if (window.location.hash !== '#/login') {
            Toast.show('Session expired. Please login again.', 'warning');
            window.location.hash = '#/login';
          }
        }
        throw new Error(data.error || `Request failed with status ${response.status}`);
      }

      return data;
    } catch (error) {
      if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        throw new Error('Network error. Please check your connection and ensure the server is running.');
      }
      throw error;
    }
  },

  _getFilename(response) {
    const disposition = response.headers.get('content-disposition');
    if (disposition) {
      const match = disposition.match(/filename="?([^"]+)"?/);
      if (match) return match[1];
    }
    return 'export.csv';
  },

  // Convenience methods
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  },

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body)
    });
  },

  patch(endpoint, body) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body)
    });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};

/**
 * Toast Notification System
 */
const Toast = {
  show(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toast-container');
    const icons = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type]}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, duration);
  }
};

/**
 * Modal System
 */
const Modal = {
  show(content) {
    const overlay = document.getElementById('modal-overlay');
    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = content;
    overlay.classList.add('active');
  },

  hide() {
    const overlay = document.getElementById('modal-overlay');
    overlay.classList.remove('active');
  },

  confirm(title, message, onConfirm) {
    this.show(`
      <h3 style="margin-bottom: 1rem;">${title}</h3>
      <p style="color: var(--text-secondary); margin-bottom: 1.5rem;">${message}</p>
      <div style="display: flex; gap: 0.75rem; justify-content: flex-end;">
        <button class="btn btn-secondary" onclick="Modal.hide()">Cancel</button>
        <button class="btn btn-danger" id="modal-confirm-btn">Confirm</button>
      </div>
    `);

    document.getElementById('modal-confirm-btn').addEventListener('click', () => {
      Modal.hide();
      onConfirm();
    });
  }
};

// Modal close handlers
document.getElementById('modal-close')?.addEventListener('click', Modal.hide);
document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) Modal.hide();
});

/**
 * Utility functions
 */
const Utils = {
  formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  formatTime(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  formatDateTime(dateStr) {
    return `${this.formatDate(dateStr)} at ${this.formatTime(dateStr)}`;
  },

  formatCurrency(amount) {
    return `$${parseFloat(amount).toFixed(2)}`;
  },

  getCategoryEmoji(category) {
    const emojis = {
      conference: '🎤',
      concert: '🎵',
      workshop: '🔧',
      seminar: '📚',
      sports: '⚽',
      exhibition: '🎨',
      meetup: '🤝',
      festival: '🎪',
      other: '📋'
    };
    return emojis[category] || '📋';
  },

  getStatusBadge(status) {
    const badges = {
      draft: 'badge-warning',
      published: 'badge-success',
      unpublished: 'badge-info',
      cancelled: 'badge-error',
      pending: 'badge-warning',
      completed: 'badge-success',
      failed: 'badge-error',
      refunded: 'badge-info',
      checked_in: 'badge-success',
      not_checked_in: 'badge-warning'
    };
    return badges[status] || 'badge-info';
  },

  truncate(text, maxLength = 100) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  },

  debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  },

  downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};
