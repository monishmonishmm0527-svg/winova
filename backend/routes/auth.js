const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); // Or require('bcrypt') depending on your package.json
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Maps directly to your Mongoose Schema file

// ── 1. REGISTRATION ENDPOINT ────────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, role, password } = req.body;

    // Check if the user already exists in your collection
    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists.' });
    }

    // Generate Salt and Hash the raw input password string
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create the record matching your schema structure (password -> passwordHash)
    const newUser = new User({
      firstName,
      lastName,
      email: email.toLowerCase().trim(),
      phone,
      role,
      passwordHash: hashedPassword // Saved securely into your Mongo column string!
    });

    const savedUser = await newUser.save();

    // Create immediate validation token string
    const token = jwt.sign(
      { id: savedUser._id, role: savedUser.role },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '1d' }
    );

    res.status(201).json({
      token,
      user: {
        id: savedUser._id,
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
        email: savedUser.email,
        role: savedUser.role
      }
    });

  } catch (err) {
    console.error('Registration Route Error:', err);
    res.status(500).json({ message: 'Internal server error during registration pipeline.' });
  }
});

// ── 2. LOGIN ENDPOINT ───────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Look up the unique document via clean matching lowercase email strings
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // 💡 THE ESSENTIAL FIX: Run decryption match against 'passwordHash' instead of 'password'
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // Sign Auth confirmation token payload string
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '1d' }
    );

    // Send uniform structured response data back upstream to React modal client
    res.json({
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error('Login Route Error:', err);
    res.status(500).json({ message: 'Internal server error during login validation.' });
  }
});

// ── 3. LIST ALL USERS ──────────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({}, '-passwordHash -__v').lean();
    res.json(users);
  } catch (err) {
    console.error('Get Users Route Error:', err);
    res.status(500).json({ message: 'Unable to load users.' });
  }
});

// ── 4. DELETE USER ─────────────────────────────────────────────────────────
router.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const removed = await User.findByIdAndDelete(id);
    if (!removed) {
      return res.status(404).json({ message: 'User not found.' });
    }
    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    console.error('Delete User Route Error:', err);
    res.status(500).json({ message: 'Unable to delete user.' });
  }
});

module.exports = router;