import mongoose from 'mongoose';

import { DB_URI, NODE_ENV } from '../config/env.js';

if (!DB_URI) {
  throw new Error(
    'Database URI is not defined in environment variables .env<development/production>.local file',
  );
}

const connectToDatabase = async () => {
  try {
    await mongoose.connect(DB_URI);
    console.log({
      message: 'Connected to MongoDB database URI',
      DB_URI,
      mode: NODE_ENV,
    });
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);

    process.exit(1);
  }
};

export default connectToDatabase;
