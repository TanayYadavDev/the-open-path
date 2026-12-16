const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  accessibilityNeeds: user.accessibilityNeeds,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const pickAccessibilityNeeds = (source = {}) => {
  const needs = {};
  if (typeof source.usesWheelchair === 'boolean') needs.usesWheelchair = source.usesWheelchair;
  if (typeof source.needsRamp === 'boolean') needs.needsRamp = source.needsRamp;
  if (typeof source.avoidsStairs === 'boolean') needs.avoidsStairs = source.avoidsStairs;
  if (typeof source.needsLift === 'boolean') needs.needsLift = source.needsLift;
  if (typeof source.notes === 'string') needs.notes = source.notes.trim();
  return needs;
};

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, accessibilityNeeds } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      accessibilityNeeds: pickAccessibilityNeeds(accessibilityNeeds),
    });

    const token = generateToken(user);
    return res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    return res.status(200).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  return res.status(200).json({ user: sanitizeUser(req.user) });
};

/**
 * PUT /api/auth/me
 */
const updateMe = async (req, res, next) => {
  try {
    const payload = req.body.accessibilityNeeds || req.body;
    const updates = pickAccessibilityNeeds(payload);

    req.user.accessibilityNeeds = {
      ...(req.user.accessibilityNeeds ? req.user.accessibilityNeeds.toObject() : {}),
      ...updates,
    };

    await req.user.save();
    return res.status(200).json({ user: sanitizeUser(req.user) });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateMe,
};
