import { app } from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';
import mongoose from 'mongoose';

let server;

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down BazaarX API...`);
  if (server) {
    server.close(() => {
      console.log('HTTP server closed');
    });
  }
  await mongoose.connection.close(false);
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

const startServer = async () => {
  try {
    await connectDb();
    server = app.listen(env.port, () => {
      console.log(`BazaarX API running on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
