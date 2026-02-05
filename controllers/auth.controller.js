import mongoose from 'mongoose';
import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/env.js';
import jwt from 'jsonwebtoken';

export const signUp = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // create user logic
    const { name, email, password } = req.body;

    // check if user exists
    const existingUser = await User.findOne({ email }).session(session);

    if (existingUser) {
      const error = new Error('User already exists');
      error.statusCode = 409;
      throw error;
    }

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // create new user
    const newUsers = await User.create(
      [
        {
          name,
          email,
          password: hashedPassword,
        },
      ],
      { session },
    );

    const token = jwt.sign(
      { userId: newUsers[0]._id, email: newUsers.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN },
    );

    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: newUsers[0]._id,
        name: newUsers[0].name,
        email: newUsers[0].email,
      },
      token,
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const signIn = async (req, res, next) => {
  try {
  } catch (error) {}
};

export const signOut = async (req, res, next) => {
  try {
  } catch (error) {}
};
