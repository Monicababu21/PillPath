import User from '../models/User.js';
import { signAuthToken } from '../middleware/auth.js';
import { validateLoginInput, validateRegisterInput } from '../utils/validators.js';

export async function registerUser(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateRegisterInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: 'Please correct the highlighted registration fields.',
        errors,
      });
    }

    const existingUser = await User.findOne({ email: sanitized.email });
    if (existingUser) {
      return res.status(409).json({
        message: 'An account with this email address already exists.',
        errors: { email: 'This email address is already registered.' },
      });
    }

    const user = await User.create(sanitized);
    const token = signAuthToken(user._id);

    return res.status(201).json({
      message: 'Account created successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateLoginInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        message: 'Please provide both a valid email and password.',
        errors,
      });
    }

    const user = await User.findOne({ email: sanitized.email }).select('+password');
    if (!user) {
      return res.status(401).json({
        message: 'Invalid email address or password.',
      });
    }

    const isPasswordMatch = await user.comparePassword(sanitized.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        message: 'Invalid email address or password.',
      });
    }

    const token = signAuthToken(user._id);
    return res.status(200).json({
      message: 'Logged in successfully.',
      token,
      user: user.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function getCurrentUser(req, res) {
  return res.status(200).json({
    user: req.user.toJSON(),
  });
}
