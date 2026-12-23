import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pillpath';

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('Fatal error: JWT_SECRET environment variable is required.');
    process.exit(1);
  }

  await connectDatabase(MONGODB_URI);
  console.log('Connected to MongoDB');

  const app = createApp();
  app.listen(PORT, () => {
    console.log(`PillPath API server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PillPath API server:', err);
  process.exit(1);
});
