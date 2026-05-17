const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM gallery_items ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

router.post('/', auth, async (req, res) => {
  try {
    const { image_url, caption, event_name } = req.body;
    if (!image_url) return res.status(400).json({ success: false, message: 'Image URL required.' });
    const [result] = await db.execute(
      'INSERT INTO gallery_items (image_url, caption, event_name) VALUES (?,?,?)',
      [image_url, caption || '', event_name || '']
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await db.execute('DELETE FROM gallery_items WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

module.exports = router;
