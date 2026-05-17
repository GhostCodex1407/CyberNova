const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/testimonials  – public: approved only
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT id, client_name, company, rating, message, submitted_at FROM testimonials WHERE approved=1 ORDER BY submitted_at DESC'
    );
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

// POST /api/testimonials  – public: submit
router.post('/', async (req, res) => {
  try {
    const { client_name, company, rating, message } = req.body;
    if (!client_name || !rating || !message)
      return res.status(400).json({ success: false, message: 'Name, rating and message are required.' });
    if (rating < 1 || rating > 5)
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5.' });
    await db.execute(
      'INSERT INTO testimonials (client_name, company, rating, message) VALUES (?,?,?,?)',
      [client_name, company || null, rating, message]
    );
    res.status(201).json({ success: true, message: 'Thank you! Your testimonial is pending review.' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

// GET /api/testimonials/admin/all  – admin: all pending + approved
router.get('/admin/all', auth, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM testimonials ORDER BY submitted_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

// PATCH /api/testimonials/:id/approve  – admin
router.patch('/:id/approve', auth, async (req, res) => {
  try {
    await db.execute('UPDATE testimonials SET approved=1 WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Testimonial approved.' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

// DELETE /api/testimonials/:id  – admin
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.execute('DELETE FROM testimonials WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

module.exports = router;
