import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect, getJwtSecret } from '../middleware/auth.js';

const router = express.Router();

function generateToken(userId) {
  return jwt.sign(
    { id: userId },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// @route   POST /api/auth/register
// @desc    Register a new user (student or club_head)
// @access  Public
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, studentId, department, year, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, campus email, and password'
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists'
      });
    }

    const userRole = role === 'admin' ? 'student' : (role || 'student'); // Disallow arbitrary public admin registration

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      password,
      role: userRole,
      studentId: studentId || `STU-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      department: department || 'Computer Science & Engineering',
      year: year || '1st Year',
      phone: phone || '',
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(name)}`
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/login
// @desc    Login with email & password
// @access  Public
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. Check your email or password.'
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/demo-login
// @desc    1-Click Demo Login for Student, Club Head, or Admin
// @access  Public
router.post('/demo-login', async (req, res, next) => {
  try {
    const { role = 'student' } = req.body;

    let targetEmail = 'alex@campus.edu';
    if (role === 'admin') targetEmail = 'admin@eventsphere.edu';
    if (role === 'club_head') targetEmail = 'clubhead@campus.edu';

    let user = await User.findOne({ email: targetEmail });

    // Fallback if demo user wasn't seeded yet
    if (!user) {
      const demoNames = {
        student: 'Alex Morgan',
        club_head: 'Aarav Sharma (GDSC Lead)',
        admin: 'Dr. Sarah Sterling'
      };
      user = await User.create({
        name: demoNames[role] || 'Demo User',
        email: targetEmail,
        password: 'Password123!',
        role: role,
        studentId: role === 'student' ? 'STU-2024-8812' : `FAC-${new Date().getFullYear()}-001`,
        department: role === 'admin' ? 'Campus Administration' : 'Computer Science & Engineering',
        year: role === 'student' ? '3rd Year' : 'Faculty / Staff',
        phone: '+1 (555) 203-9182',
        avatar:
          role === 'admin'
            ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200'
            : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200'
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/auth/me
// @desc    Get currently authenticated user
// @access  Private
router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('joinedClubs', 'name shortName logo category memberCount')
      .populate('bookmarkedEvents', 'title category date venue banner price isFree');

    res.json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/auth/profile
// @desc    Update current user profile
// @access  Private
router.put('/profile', protect, async (req, res, next) => {
  try {
    const allowedFields = ['name', 'phone', 'department', 'year', 'bio', 'avatar'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    });

    res.json({
      success: true,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/auth/bookmark/:eventId
// @desc    Toggle event bookmark
// @access  Private
router.post('/bookmark/:eventId', protect, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const user = await User.findById(req.user._id);

    const isBookmarked = user.bookmarkedEvents.some(
      (id) => id.toString() === eventId
    );

    if (isBookmarked) {
      user.bookmarkedEvents = user.bookmarkedEvents.filter(
        (id) => id.toString() !== eventId
      );
    } else {
      user.bookmarkedEvents.push(eventId);
    }

    await user.save();

    res.json({
      success: true,
      bookmarked: !isBookmarked,
      bookmarkedEvents: user.bookmarkedEvents
    });
  } catch (error) {
    next(error);
  }
});

export default router;
