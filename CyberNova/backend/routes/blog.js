const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/blog  – public
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let query = 'SELECT * FROM blog_articles WHERE published = 1';
    const params = [];
    if (category) { query += ' AND category = ?'; params.push(category); }
    query += ' ORDER BY created_at DESC';
    const [rows] = await db.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/blog/admin/all  – admin: all including unpublished
router.get('/admin/all', auth, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM blog_articles ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// GET /api/blog/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM blog_articles WHERE id = ? AND published = 1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Article not found.' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// POST /api/blog  – admin
router.post('/', auth, async (req, res) => {
  try {
    const { title, category, author, content, excerpt, image_url, published } = req.body;
    if (!title || !content) return res.status(400).json({ success: false, message: 'Title and content required.' });
    const [result] = await db.execute(
      'INSERT INTO blog_articles (title, category, author, content, excerpt, image_url, published) VALUES (?,?,?,?,?,?,?)',
      [title, category || 'General', author || 'CyberNova Team', content, excerpt || '', image_url || null, published ? 1 : 0]
    );
    res.status(201).json({ success: true, id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// PUT /api/blog/:id  – admin
router.put('/:id', auth, async (req, res) => {
  try {
    const { title, category, author, content, excerpt, image_url, published } = req.body;
    await db.execute(
      'UPDATE blog_articles SET title=?, category=?, author=?, content=?, excerpt=?, image_url=?, published=? WHERE id=?',
      [title, category, author, content, excerpt, image_url, published ? 1 : 0, req.params.id]
    );
    res.json({ success: true, message: 'Article updated.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

// DELETE /api/blog/:id  – admin
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.execute('DELETE FROM blog_articles WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Article deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
});

module.exports = router;
