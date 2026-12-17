const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

const ALLOWED_ROLES = new Set(['user', 'staff', 'admin']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signAuthToken(user) {
  const secret = process.env.JWT_SECRET || 'stayroom_satara_dev_secret_change_me';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      staffId: user.staff_id || null
    },
    secret,
    { expiresIn }
  );
}

function formatUserResponse(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile || '',
    role: row.role,
    staffId: row.staff_id || '',
    createdAt: row.created_at
  };
}

/**
 * POST /api/auth/register
 * Registers a new customer ('user'), staff ('staff'), or admin ('admin').
 */
router.post('/register', async (req, res, next) => {
  try {
    const rawName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const mobile = typeof req.body.mobile === 'string' ? req.body.mobile.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const role = typeof req.body.role === 'string' ? req.body.role.trim().toLowerCase() : 'user';
    const staffId = typeof req.body.staffId === 'string' ? req.body.staffId.trim() : '';

    if (!ALLOWED_ROLES.has(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account role specified.'
      });
    }

    if (!rawName || rawName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required (at least 2 characters).'
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.'
      });
    }

    if (role === 'staff' && !staffId) {
      return res.status(400).json({
        success: false,
        message: 'Staff ID is required for staff registration.'
      });
    }

    const [existingEmail] = await pool.execute(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    if (existingEmail.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    if (role === 'staff') {
      const [existingStaff] = await pool.execute(
        'SELECT id FROM users WHERE staff_id = ? LIMIT 1',
        [staffId]
      );
      if (existingStaff.length > 0) {
        return res.status(409).json({
          success: false,
          message: 'This Staff ID is already registered.'
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const dbStaffId = role === 'staff' ? staffId : null;
    const dbMobile = mobile || null;

    const [insertResult] = await pool.execute(
      `INSERT INTO users (full_name, email, mobile, password_hash, role, staff_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [rawName, email, dbMobile, passwordHash, role, dbStaffId]
    );

    const [rows] = await pool.execute(
      'SELECT id, full_name, email, mobile, role, staff_id, created_at FROM users WHERE id = ? LIMIT 1',
      [insertResult.insertId]
    );
    const createdUser = rows[0];
    const token = signAuthToken(createdUser);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: formatUserResponse(createdUser)
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/auth/login
 * Authenticates an existing user, staff member, or admin.
 */
router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const role = typeof req.body.role === 'string' ? req.body.role.trim().toLowerCase() : '';
    const staffId = typeof req.body.staffId === 'string' ? req.body.staffId.trim() : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    if (role && !ALLOWED_ROLES.has(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid account role specified.'
      });
    }

    const [rows] = await pool.execute(
      `SELECT id, full_name, email, mobile, password_hash, role, staff_id, is_active, created_at
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const user = rows[0];

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'This account is inactive. Please contact administrator.'
      });
    }

    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This account is registered under the "${user.role}" portal, not "${role}".`
      });
    }

    if (role === 'staff' && staffId && user.staff_id && user.staff_id.toLowerCase() !== staffId.toLowerCase()) {
      return res.status(401).json({
        success: false,
        message: 'Staff ID does not match this account.'
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = signAuthToken(user);

    return res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: formatUserResponse(user)
    });
  } catch (err) {
    return next(err);
  }
});

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile from MySQL.
 */
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, full_name, email, mobile, role, staff_id, created_at FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.'
      });
    }

    return res.json({
      success: true,
      user: formatUserResponse(rows[0])
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
