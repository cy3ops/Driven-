const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/database');
const env = require('./config/env');
const { createUploadDirectory } = require('./utils/fileHelper');

const maskMongoUri = (uri) => {
  try {
    const parsed = new URL(uri);
    if (parsed.password) parsed.password = '****';
    return parsed.toString();
  } catch (error) {
    return uri ? 'configured' : 'not configured';
  }
};

// Connect to database
connectDB();

// Create uploads directory
createUploadDirectory();

// Initialize express app
const app = express();

/* =========================
   SECURITY MIDDLEWARE
========================= */

// FIXED CORS (THIS IS YOUR MAIN ERROR FIX)
app.use(cors({
  origin: true,   // allows all frontend origins (fixes Vercel issue)
  credentials: true
}));

app.use(helmet());

/* =========================
   RATE LIMITING
========================= */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later',
});

app.use('/api/', limiter);

/* =========================
   BODY PARSER
========================= */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

/* =========================
   STATIC FILES
========================= */
app.use('/uploads', express.static(env.UPLOAD_DIR));

/* =========================
   ROUTES
========================= */
const authRoutes = require('./routes/authRoutes');
const fileRoutes = require('./routes/fileRoutes');
const sharedResourceRoutes = require('./routes/sharedResourceRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/drive', fileRoutes);
app.use('/api/shared', sharedResourceRoutes);

/* =========================
   HEALTH CHECK
========================= */
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

/* =========================
   ROOT TEST ROUTE (optional but useful)
========================= */
app.get('/', (req, res) => {
  res.json({ message: 'Backend API is running' });
});

/* =========================
   404 HANDLER
========================= */
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

/* =========================
   ERROR HANDLER
========================= */
app.use((err, req, res, next) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    message,
    error: env.NODE_ENV === 'development' ? err : {},
  });
});

/* =========================
   START SERVER
========================= */
app.listen(env.PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                    DRIVEN - Backend Server                      ║
║                                                                  ║
║  Server is running on: http://localhost:${env.PORT}              ║
║  Environment: ${env.NODE_ENV}                                    ║
║  Database: ${maskMongoUri(env.MONGODB_URI)}                        ║
╚════════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;