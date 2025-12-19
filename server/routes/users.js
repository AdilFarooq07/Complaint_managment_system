const express = require('express');
const router = express.Router();
const { getDb } = require('../config/database');
const { auth, adminOnly, staffOrAdmin } = require('../middleware/auth');

// Get all users (admin and staff only)
router.get('/', [auth, staffOrAdmin], (req, res) => {
  const db = getDb();

  db.all('SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC', (err, users) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }
    res.json(users);
  });
});

// Get users for assignment (staff and admin)
router.get('/assignable', [auth, staffOrAdmin], (req, res) => {
  const db = getDb();

  db.all('SELECT id, name, email, role FROM users WHERE role IN ("admin", "staff") ORDER BY name', (err, users) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }
    res.json(users);
  });
});

module.exports = router;

