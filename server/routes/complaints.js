const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { getDb } = require('../config/database');
const { auth, adminOnly, staffOrAdmin } = require('../middleware/auth');

// Get all complaints (filtered by role)
router.get('/', auth, (req, res) => {
  const db = getDb();
  const { status, category, priority } = req.query;
  let query = '';
  let params = [];

  if (req.user.role === 'admin' || req.user.role === 'staff') {
    query = `
      SELECT c.*, u.name as user_name, u.email as user_email,
             a.name as assigned_name
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN users a ON c.assigned_to = a.id
    `;
    
    const conditions = [];
    if (status) {
      conditions.push('c.status = ?');
      params.push(status);
    }
    if (category) {
      conditions.push('c.category = ?');
      params.push(category);
    }
    if (priority) {
      conditions.push('c.priority = ?');
      params.push(priority);
    }
    
    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }
    
    query += ' ORDER BY c.created_at DESC';
  } else {
    query = `
      SELECT c.*, u.name as user_name, u.email as user_email,
             a.name as assigned_name
      FROM complaints c
      LEFT JOIN users u ON c.user_id = u.id
      LEFT JOIN users a ON c.assigned_to = a.id
      WHERE c.user_id = ?
    `;
    params.push(req.user.id);
    
    if (status) {
      query += ' AND c.status = ?';
      params.push(status);
    }
    if (category) {
      query += ' AND c.category = ?';
      params.push(category);
    }
    if (priority) {
      query += ' AND c.priority = ?';
      params.push(priority);
    }
    
    query += ' ORDER BY c.created_at DESC';
  }

  db.all(query, params, (err, complaints) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }
    res.json(complaints);
  });
});

// Get complaint by ID
router.get('/:id', auth, (req, res) => {
  const db = getDb();
  const { id } = req.params;

  db.get(`
    SELECT c.*, u.name as user_name, u.email as user_email,
           a.name as assigned_name
    FROM complaints c
    LEFT JOIN users u ON c.user_id = u.id
    LEFT JOIN users a ON c.assigned_to = a.id
    WHERE c.id = ?
  `, [id], (err, complaint) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }

    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Check if user has access
    if (req.user.role !== 'admin' && req.user.role !== 'staff' && complaint.user_id !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(complaint);
  });
});

// Create complaint
router.post('/', [
  auth,
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent'])
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, category, priority = 'medium' } = req.body;
    const db = getDb();

    db.run(`
      INSERT INTO complaints (user_id, title, description, category, priority)
      VALUES (?, ?, ?, ?, ?)
    `, [req.user.id, title, description, category, priority], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      db.get(`
        SELECT c.*, u.name as user_name, u.email as user_email
        FROM complaints c
        LEFT JOIN users u ON c.user_id = u.id
        WHERE c.id = ?
      `, [this.lastID], (err, complaint) => {
        if (err) {
          return res.status(500).json({ message: 'Server error' });
        }
        res.status(201).json(complaint);
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update complaint
router.put('/:id', [
  auth,
  body('status').optional().isIn(['pending', 'in_progress', 'resolved', 'closed']),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent'])
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const db = getDb();

    // Check if complaint exists and user has access
    db.get('SELECT * FROM complaints WHERE id = ?', [id], (err, complaint) => {
      if (err) {
        return res.status(500).json({ message: 'Server error' });
      }

      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found' });
      }

      // Check permissions
      const canUpdate = req.user.role === 'admin' || 
                       req.user.role === 'staff' || 
                       (req.user.id === complaint.user_id && !req.body.status && !req.body.assigned_to);

      if (!canUpdate) {
        return res.status(403).json({ message: 'Access denied' });
      }

      // Build update query
      const updates = [];
      const params = [];

      if (req.body.title !== undefined) {
        updates.push('title = ?');
        params.push(req.body.title);
      }
      if (req.body.description !== undefined) {
        updates.push('description = ?');
        params.push(req.body.description);
      }
      if (req.body.category !== undefined) {
        updates.push('category = ?');
        params.push(req.body.category);
      }
      if (req.body.status !== undefined && (req.user.role === 'admin' || req.user.role === 'staff')) {
        updates.push('status = ?');
        params.push(req.body.status);
      }
      if (req.body.priority !== undefined) {
        updates.push('priority = ?');
        params.push(req.body.priority);
      }
      if (req.body.assigned_to !== undefined && (req.user.role === 'admin' || req.user.role === 'staff')) {
        updates.push('assigned_to = ?');
        params.push(req.body.assigned_to);
      }
      if (req.body.resolution !== undefined && (req.user.role === 'admin' || req.user.role === 'staff')) {
        updates.push('resolution = ?');
        params.push(req.body.resolution);
      }

      updates.push('updated_at = CURRENT_TIMESTAMP');
      params.push(id);

      db.run(`UPDATE complaints SET ${updates.join(', ')} WHERE id = ?`, params, (err) => {
        if (err) {
          return res.status(500).json({ message: 'Server error' });
        }

        db.get(`
          SELECT c.*, u.name as user_name, u.email as user_email,
                 a.name as assigned_name
          FROM complaints c
          LEFT JOIN users u ON c.user_id = u.id
          LEFT JOIN users a ON c.assigned_to = a.id
          WHERE c.id = ?
        `, [id], (err, updatedComplaint) => {
          if (err) {
            return res.status(500).json({ message: 'Server error' });
          }
          res.json(updatedComplaint);
        });
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete complaint (admin only)
router.delete('/:id', [auth, adminOnly], (req, res) => {
  const db = getDb();
  const { id } = req.params;

  db.run('DELETE FROM complaints WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    res.json({ message: 'Complaint deleted successfully' });
  });
});

// Get statistics
router.get('/stats/overview', auth, (req, res) => {
  const db = getDb();
  let query = '';

  if (req.user.role === 'admin' || req.user.role === 'staff') {
    query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed,
        SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent
      FROM complaints
    `;
  } else {
    query = `
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as in_progress,
        SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END) as resolved,
        SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed,
        SUM(CASE WHEN priority = 'urgent' THEN 1 ELSE 0 END) as urgent
      FROM complaints
      WHERE user_id = ?
    `;
  }

  const params = req.user.role === 'user' ? [req.user.id] : [];

  db.get(query, params, (err, stats) => {
    if (err) {
      return res.status(500).json({ message: 'Server error' });
    }
    res.json(stats);
  });
});

module.exports = router;

