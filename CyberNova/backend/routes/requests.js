const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// POST /api/requests  – public: submit service request
router.post('/', async (req, res) => {
  try {
    const { full_name, company, email, phone, country, issue_type, description, urgency } = req.body;
    if (!full_name || !email || !issue_type || !description)
      return res.status(400).json({ success: false, message: 'Required fields missing.' });

    await db.execute(
      `INSERT INTO service_requests (full_name, company, email, phone, country, issue_type, description, urgency)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [full_name, company || null, email, phone || null, country || null, issue_type, description, urgency || 'medium']
    );

    res.status(201).json({ success: true, message: 'Service request submitted successfully. Our team will be in touch within 24 hours.' });
  } catch (err) {
    console.error('Request submit error:', err);
    res.status(500).json({ success: false, message: 'Failed to submit request. Please try again.' });
  }
});

// GET /api/requests  – admin: get all or filtered
router.get('/', auth, async (req, res) => {
  try {
    const { type, status, country } = req.query;
    let query = 'SELECT * FROM service_requests WHERE 1=1';
    const params = [];

    if (type)    { query += ' AND issue_type = ?';  params.push(type); }
    if (status)  { query += ' AND status = ?';       params.push(status); }
    if (country) { query += ' AND country = ?';      params.push(country); }

    query += ' ORDER BY submitted_at DESC';
    const [rows] = await db.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Fetch requests error:', err);
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PATCH /api/requests/:id/status  – admin: update status
router.patch('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'in_review', 'resolved'];
    if (!valid.includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status.' });

    await db.execute('UPDATE service_requests SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Status updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/requests/:id  – admin
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.execute('DELETE FROM service_requests WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Request deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
