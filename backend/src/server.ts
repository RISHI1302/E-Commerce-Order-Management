import app from './app';
import dotenv from 'dotenv';
import prisma from './config/prisma';

dotenv.config();

const PORT = process.env.PORT || 5000;

const server = app.listen(Number(PORT), async () => {
  console.log(`Server listening on port ${PORT}`);
  try {
    await prisma.$connect();
    console.log('Connected to database');
  } catch (err) {
    console.error('Failed to connect to database', err);
  }
});

const shutdown = async () => {
  console.log('Shutting down');
  await prisma.$disconnect();
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
