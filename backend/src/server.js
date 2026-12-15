import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';
import { initModels } from './models/index.js';

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    await connectDB();
    await initModels();
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });
    server.on('error', (error) => {
      console.error('Server error:', error.message);
      process.exit(1);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
