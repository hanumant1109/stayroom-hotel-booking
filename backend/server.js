require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const { testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Allow requests from file:// (origin "null"), localhost, and 127.0.0.1
app.use(
  cors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

app.use(express.json());

// Health check endpoint (reports server & MySQL status)
app.get('/api/health', async (_req, res) => {
  try {
    await testConnection();
    return res.json({
      success: true,
      server: 'running',
      database: 'connected'
    });
  } catch (err) {
    return res.status(503).json({
      success: false,
      server: 'running',
      database: 'disconnected',
      message: 'MySQL is not connected yet. Start MySQL in XAMPP and import backend/database/schema.sql.',
      code: err.code || 'DB_ERROR'
    });
  }
});

// Authentication & Registration API
app.use('/api/auth', authRoutes);

// Also serve static frontend files from the parent folder if visited via http://localhost:5000
app.use(express.static(path.join(__dirname, '..')));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[STAYROOM Backend Error]', err.code || '', err.message);

  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      success: false,
      message: 'Database connection refused. Please start MySQL in XAMPP Control Panel.'
    });
  }

  if (err.code === 'ER_BAD_DB_ERROR' || err.code === 'ER_NO_SUCH_TABLE') {
    return res.status(500).json({
      success: false,
      message: 'Database or table missing. Please import backend/database/schema.sql into XAMPP phpMyAdmin.'
    });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'An account with these details already exists.'
    });
  }

  return res.status(500).json({
    success: false,
    message: 'Internal server error.'
  });
});

app.listen(PORT, () => {
  console.log(`STAYROOM Node.js backend running at http://localhost:${PORT}`);
  testConnection()
    .then(() => console.log('MySQL database connection verified.'))
    .catch((err) => {
      console.warn(
        `MySQL not connected yet (${err.code || err.message}). Start XAMPP MySQL and import backend/database/schema.sql.`
      );
    });
});
