require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const rateLimit = require('express-rate-limit');

const app = express();

// ── Rate Limiting ─────────────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { success: false, message: 'Too many requests. Please try again later.' }
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: { success: false, message: 'Too many form submissions. Please try again later.' }
});

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api/', apiLimiter);

// ── Serve Static Frontend ─────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/requests',     contactLimiter, require('./routes/requests'));
app.use('/api/blog',         require('./routes/blog'));
app.use('/api/casestudies',  require('./routes/casestudies'));
app.use('/api/testimonials', require('./routes/testimonials'));
app.use('/api/gallery',      require('./routes/gallery'));
app.use('/api/analytics',    require('./routes/analytics'));
app.use('/api/ai',           require('./routes/ai'));

// ── SPA Fallback ──────────────────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🛡️  CyberNova Server running at http://localhost:${PORT}`);
  console.log(`📋  Admin Panel:  http://localhost:${PORT}/admin/login.html`);
  console.log(`🌐  Environment:  ${process.env.NODE_ENV || 'development'}\n`);
});
