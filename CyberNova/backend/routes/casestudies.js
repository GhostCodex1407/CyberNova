const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM case_studies WHERE published=1 ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

router.get('/admin/all', auth, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM case_studies ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM case_studies WHERE id=? AND published=1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const { title, industry, threat_type, summary, body, outcome, image_url, published } = req.body;
    const [result] = await db.execute(
      'INSERT INTO case_studies (title, industry, threat_type, summary, body, outcome, image_url, published) VALUES (?,?,?,?,?,?,?,?)',
      [title, industry || '', threat_type || '', summary || '', body, outcome || '', image_url || null, published ? 1 : 0]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const { title, industry, threat_type, summary, body, outcome, image_url, published } = req.body;
    await db.execute(
      'UPDATE case_studies SET title=?,industry=?,threat_type=?,summary=?,body=?,outcome=?,image_url=?,published=? WHERE id=?',
      [title, industry, threat_type, summary, body, outcome, image_url, published ? 1 : 0, req.params.id]
    );
    res.json({ success: true, message: 'Updated.' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.execute('DELETE FROM case_studies WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

module.exports = router;
