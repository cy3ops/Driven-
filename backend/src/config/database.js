const mongoose = require('mongoose');
const dns = require('dns');
const env = require('./env');

const connectDB = async () => {
  const primaryUri = env.MONGODB_URI;
  const fallbackUri = process.env.MONGODB_FALLBACK_URI || 'mongodb://127.0.0.1:27017/driven';

  const connectWithUri = async (uri) => {
    if (uri.startsWith('mongodb+srv://') && env.DNS_SERVERS) {
      dns.setServers(env.DNS_SERVERS.split(',').map((server) => server.trim()));
    }

    return mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  };

  try {
    const conn = await connectWithUri(primaryUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Primary MongoDB connection failed: ${error.message}`);

    if (primaryUri !== fallbackUri) {
      try {
        console.log(`Attempting fallback MongoDB connection to ${fallbackUri}`);
        const conn = await connectWithUri(fallbackUri);
        console.log(`Fallback MongoDB Connected: ${conn.connection.host}`);
        return conn;
      } catch (fallbackError) {
        console.error(`Fallback MongoDB connection failed: ${fallbackError.message}`);
      }
    }

    process.exit(1);
  }
};

module.exports = connectDB;
