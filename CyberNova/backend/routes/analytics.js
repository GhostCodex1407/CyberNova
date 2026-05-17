const express = require('express');
const router = express.Router();
const db = require('../config/db');
const auth = require('../middleware/auth');

// GET /api/analytics/top-types  – admin: most frequent issue types
router.get('/top-types', auth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT issue_type, COUNT(*) AS count
       FROM service_requests
       GROUP BY issue_type
       ORDER BY count DESC
       LIMIT 10`
    );
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

// GET /api/analytics/by-region  – admin: requests per country
router.get('/by-region', auth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT COALESCE(country, 'Unknown') AS country, COUNT(*) AS count
       FROM service_requests
       GROUP BY country
       ORDER BY count DESC`
    );
    res.json({ success: true, data: rows });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

// GET /api/analytics/summary  – admin: dashboard KPIs
router.get('/summary', auth, async (req, res) => {
  try {
    const [[{ total }]]      = await db.execute('SELECT COUNT(*) AS total FROM service_requests');
    const [[{ pending }]]    = await db.execute("SELECT COUNT(*) AS pending FROM service_requests WHERE status='pending'");
    const [[{ this_week }]]  = await db.execute(
      "SELECT COUNT(*) AS this_week FROM service_requests WHERE submitted_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
    );
    const [[{ blog_count }]] = await db.execute('SELECT COUNT(*) AS blog_count FROM blog_articles');
    const [[{ test_count }]] = await db.execute("SELECT COUNT(*) AS test_count FROM testimonials WHERE approved=0");

    res.json({ success: true, data: { total, pending, this_week, blog_count, pending_testimonials: test_count } });
  } catch (err) { res.status(500).json({ success: false, message: 'Server error.' }); }
});

module.exports = router;
