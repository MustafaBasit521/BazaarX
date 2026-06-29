import { app } from './app.js';
import { connectDb } from './config/db.js';
import { env } from './config/env.js';

const startServer = async () => {
  try {
    await connectDb();
    app.listen(env.port, () => {
      console.log(`BazaarX API running on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
