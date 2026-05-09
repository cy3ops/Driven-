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

const allowedOrigins = env.CORS_ORIGIN.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
};

// Connect to database
connectDB();

// Create uploads directory
createUploadDirectory();

// Initialize express app
const app = express();

// Security middleware
app.use(helmet());
app.use(cors(corsOptions));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
});

app.use('/api/', limiter);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Static files
app.use('/uploads', express.static(env.UPLOAD_DIR));

// Routes
const authRoutes = require('./routes/authRoutes');
const fileRoutes = require('./routes/fileRoutes');
const sharedResourceRoutes = require('./routes/sharedResourceRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/drive', fileRoutes);
app.use('/api/shared', sharedResourceRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    message,
    error: env.NODE_ENV === 'development' ? err : {},
  });
});

// Start server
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
