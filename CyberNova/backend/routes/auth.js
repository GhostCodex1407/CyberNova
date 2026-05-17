const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  console.log('📥 Login request received:', req.body.username);
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ success: false, message: 'Username and password are required.' });

    const [rows] = await db.execute(
      'SELECT * FROM admin_users WHERE username = ?', [username]
    );

    if (rows.length === 0)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const admin = rows[0];
    const isValid = await bcrypt.compare(password, admin.password_hash);

    if (!isValid)
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    res.json({ success: true, token, username: admin.username });
    console.log('✅ Login successful for:', admin.username);
  } catch (err) {
    console.error('❌ Auth error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/auth/verify  – validate token still active
router.get('/verify', require('../middleware/auth'), (req, res) => {
  res.json({ success: true, admin: req.admin });
});

module.exports = router;
