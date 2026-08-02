/**
 * API utility - centralized fetch wrapper, JWT handling, and shared helpers.
 */
const API = {
  baseURL: '/api',

  getToken() {
    return localStorage.getItem('ems_token');
  },

  getUser() {
    try {
      const user = localStorage.getItem('ems_user');
      return user ? this.normalizeUser(JSON.parse(user)) : null;
    } catch (error) {
      this.clearAuth();
      return null;
    }
  },

  isLoggedIn() {
    return Boolean(this.getToken());
  },

  setAuth(token, user) {
    localStorage.setItem('ems_token', token);
    localStorage.setItem('ems_user', JSON.stringify(this.normalizeUser(user)));
  },

  clearAuth() {
    localStorage.removeItem('ems_token');
    localStorage.removeItem('ems_user');
  },

  normalizeRole(role) {
    const roleMap = {
      attendee: 'user'
    };
    return roleMap[role] || role || 'guest';
  },

  normalizeUser(user) {
    if (!user) return null;
    return {
      ...user,
      role: this.normalizeRole(user.role)
    };
  },

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    const token = this.getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      const response = await fetch(url, {
        ...options,
        headers
      });

      const contentType = response.headers.get('content-type') || '';

      if (contentType.includes('text/csv')) {
        if (!response.ok) throw new Error('Failed to download file');
        const blob = await response.blob();
        return { blob, filename: this._getFilename(response) };
      }

      const data = contentType.includes('application/json')
        ? await response.json()
        : {};

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          this.clearAuth();
          if (window.location.pathname !== '/login') {
            Toast.show(data.error || 'Session expired or account deactivated. Please login again.', 'warning');
            window.location.href = '/login';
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

const Toast = {
  show(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = {
      success: '<i class="ti ti-circle-check"></i>',
      error: '<i class="ti ti-circle-x"></i>',
      warning: '<i class="ti ti-alert-triangle"></i>',
      info: '<i class="ti ti-info-circle"></i>'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()" aria-label="Close">&times;</button>
    `;

    container.appendChild(toast);
    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, duration);
  }
};

const Modal = {
  show(content) {
    const overlay = document.getElementById('modal-overlay');
    const modalContent = document.getElementById('modal-content');
    if (!overlay || !modalContent) return;
    modalContent.innerHTML = content;
    overlay.classList.add('active');
  },

  hide() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('active');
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

    document.getElementById('modal-confirm-btn')?.addEventListener('click', () => {
      Modal.hide();
      onConfirm();
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('modal-close')?.addEventListener('click', () => Modal.hide());
  document.getElementById('modal-overlay')?.addEventListener('click', (event) => {
    if (event.target === event.currentTarget) Modal.hide();
  });
});

const Utils = {
  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  },

  formatTime(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  formatDateTime(dateStr) {
    return `${this.formatDate(dateStr)} at ${this.formatTime(dateStr)}`;
  },

  formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(Number(amount) || 0);
  },

  getEventImage(event) {
    if (event.image && event.image.trim() !== '' && !event.image.includes('placeholder') && !event.image.includes('images.unsplash.com/photo-1540575467063-178a50c2df87')) {
      return event.image;
    }
    const category = (event.category || '').toLowerCase();
    const images = {
      conference: 'https://unsplash.com/photos/6vAjp0pscX0/download',
      concert: 'https://unsplash.com/photos/bn-D2bCvpik/download',
      workshop: 'https://unsplash.com/photos/YF4rmfroznc/download',
      seminar: 'https://unsplash.com/photos/ckVjMurwKIs/download',
      sports: 'https://unsplash.com/photos/0NaQQsLWLkA/download',
      exhibition: 'https://unsplash.com/photos/irBDwv8f93Q/download',
      meetup: 'https://unsplash.com/photos/AFZNRDDxJBQ/download',
      festival: 'https://unsplash.com/photos/FUmDe-Bx1LA/download'
    };
    return images[category] || 'https://unsplash.com/photos/6vAjp0pscX0/download';
  },

  getCategoryEmoji(category) {
    const icons = {
      conference: '<i class="ti ti-microphone-2"></i>',
      concert: '<i class="ti ti-music"></i>',
      workshop: '<i class="ti ti-tools"></i>',
      seminar: '<i class="ti ti-book"></i>',
      sports: '<i class="ti ti-ball-football"></i>',
      exhibition: '<i class="ti ti-palette"></i>',
      meetup: '<i class="ti ti-users"></i>',
      festival: '<i class="ti ti-confetti"></i>',
      other: '<i class="ti ti-calendar-event"></i>'
    };
    return icons[category] || icons.other;
  },

  getStatusBadge(status) {
    const badges = {
      draft: 'badge-warning',
      published: 'badge-success',
      unpublished: 'badge-info',
      sold_out: 'badge-error',
      completed: 'badge-success',
      cancelled: 'badge-error',
      pending: 'badge-warning',
      failed: 'badge-error',
      refunded: 'badge-info',
      checked_in: 'badge-success',
      not_checked_in: 'badge-warning'
    };
    return badges[status] || 'badge-info';
  },

  truncate(text, maxLength = 100) {
    if (!text || text.length <= maxLength) return text;
    return `${text.substring(0, maxLength)}...`;
  },

  escapeHTML(value = '') {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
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
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  },

  async copyText(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  },

  initials(name = 'User') {
    return name
      .trim()
      .split(/\s+/)
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2) || 'U';
  }
};
