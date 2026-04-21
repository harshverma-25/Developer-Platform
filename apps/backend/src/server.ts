import dotenv from 'dotenv';
dotenv.config();
import app from './app';
import { connectDB } from './config/database';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`\n🚀 Developer Platform API`);
      console.log(`📡 Server running on http://localhost:${PORT}`);
      console.log(`🌿 Environment: ${process.env.NODE_ENV || 'development'}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
