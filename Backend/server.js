require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const bookingRoutes = require('./routes/bookings');
const paymentRoutes = require('./routes/payments');
const checkinRoutes = require('./routes/checkin');
const analyticsRoutes = require('./routes/analytics');
const adminRoutes = require('./routes/admin');

const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://unpkg.com', 'https://cdnjs.cloudflare.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com', 'https://cdn.jsdelivr.net', 'https://cdnjs.cloudflare.com'],
      fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com', 'https://cdnjs.cloudflare.com'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      connectSrc: ["'self'"],
      mediaSrc: ["'self'", 'blob:'],
      workerSrc: ["'self'", 'blob:']
    }
  }
}));

app.use(cors({
  origin: process.env.CORS_ORIGIN || true,
  credentials: true
}));
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX || 500),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
}));

app.use(express.json({ limit: process.env.JSON_LIMIT || '10mb' }));
app.use(express.urlencoded({ extended: true }));

const staticOptions = {
  maxAge: '1h',
  etag: true,
  lastModified: true,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html') || filePath.endsWith('.js')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
};
app.use(express.static(path.join(__dirname, '..', 'Frontend'), staticOptions));
app.use(express.static(path.join(__dirname, '..', 'Frontend', 'public'), staticOptions));

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/checkin', checkinRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin', adminRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Static pages routing for clean URLs
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'register.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'dashboard.html')));
app.get('/organizer', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'organizer.html')));
app.get('/checkin', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'checkin.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'admin.html')));
app.get('/create-event', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'create_event.html')));
app.get('/events', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'events.html')));
app.get('/events/:id', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'event_detail.html')));
app.get('/checkout/:id', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'checkout.html')));
app.get('/analytics/:id', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'analytics.html')));
app.get('/landing', (req, res) => res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'index.html')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'Frontend', 'public', 'index.html'));
});


app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 8080;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required. Add it to Backend/.env before starting the server.');
  }

  await connectDB();

  // Background task: Clean up expired pending reservations every 1 minute
  const Booking = require('./models/Booking');
  setInterval(async () => {
    try {
      const now = new Date();
      const result = await Booking.updateMany(
        {
          paymentStatus: 'pending',
          reservedUntil: { $lt: now }
        },
        {
          $set: { paymentStatus: 'failed' }
        }
      );
      if (result.modifiedCount > 0) {
        console.log(`[Expiry Cleanup] Cleaned up ${result.modifiedCount} expired booking reservations.`);
      }
    } catch (err) {
      console.error('[Expiry Cleanup Error]:', err);
    }
  }, 60000);

  app.listen(PORT, () => {
    console.log(`\nEventTora running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}\n`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = app;
