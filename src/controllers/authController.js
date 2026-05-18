const { OAuth2Client } = require('google-auth-library');
const axios = require('axios');
const User = require('../models/User');
const OTP = require('../models/OTP');
const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/responseHelper');

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authService.authenticate(email, password);

    return successResponse(res, 'Login successful', {
      token: result.token,
      user: result.user,
      redirectUrl: result.redirectUrl
    });
  } catch (err) {
    return errorResponse(res, err.message, 401);
  }
};

/**
 * @desc    Send OTP for registration
 * @route   POST /api/auth/register/send-otp
 */
exports.sendOTP = async (req, res, next) => {
  try {
    const { email } = req.body;
    await authService.sendRegistrationOTP(email);

    return successResponse(res, 'OTP has been sent to your email');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Register new user
 * @route   POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const { full_name, email, password, otp_code } = req.body;
    const result = await authService.registerUser({
      full_name,
      email,
      password,
      otp_code
    });

    return successResponse(res, 'Registration successful', {
      token: result.token,
      user: result.user
    }, null, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request Forgot Password OTP
 * @route   POST /api/auth/forgot-password
 */
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return errorResponse(res, 'Email is required', 422, { email: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return errorResponse(res, 'Email account does not exist', 422, { email: 'Email does not exist' });
    }

    const otpCode = authService.generateOTP ? authService.generateOTP() : Math.floor(100000 + Math.random() * 900000).toString();
    const expiredAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    await OTP.create({
      email,
      otp_code: otpCode,
      otp_type: 'reset_password',
      expired_at: expiredAt
    });

    if (authService.sendOTPEmail) {
      await authService.sendOTPEmail(email, otpCode);
    }

    return successResponse(res, 'OTP has been sent to your email');
  } catch (error) {
    console.error('Forgot Password Error:', error);
    return errorResponse(res, 'Internal Server Error', 500);
  }
};

/**
 * @desc    Reset Password using OTP
 * @route   POST /api/auth/reset-password
 */
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const errors = {};
    if (!email) errors.email = 'Email is required';
    if (!otp) errors.otp = 'OTP is required';
    if (!newPassword) errors.newPassword = 'New Password is required';
    
    if (Object.keys(errors).length > 0) {
      return errorResponse(res, 'Validation failed', 422, errors);
    }

    const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return errorResponse(res, 'Password must be at least 8 characters, including numbers and special characters', 422, {
        newPassword: 'Password does not meet security requirements'
      });
    }

    const isValid = await authService.verifyOTP(email, otp, 'reset_password');
    if (!isValid) {
      return errorResponse(res, 'Invalid or expired OTP code', 422, {
        otp: 'Invalid or expired OTP'
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    user.password = await authService.hashPassword(newPassword);
    await user.save();

    return successResponse(res, 'Password has been updated successfully');
  } catch (error) {
    console.error('Reset Password Error:', error);
    return errorResponse(res, 'Internal Server Error', 500);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 */
exports.updateProfile = async (req, res) => {
  try {
    const { fullName, phone, dob, gender } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (fullName) user.full_name = fullName;
    if (phone) user.phone = phone;
    if (dob) user.dob = dob;
    if (gender) user.gender = gender;

    const updatedUser = await user.save();

    return successResponse(res, 'Profile updated successfully', {
      user: updatedUser
    });
  } catch (err) {
    console.error('Update Profile Error:', err);
    return errorResponse(res, 'Server error while updating profile', 500);
  }
};

/**
 * @desc    Upload user avatar
 * @route   POST /api/auth/profile/avatar
 */
exports.uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return errorResponse(res, 'Please upload an image file', 400);
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    // Update avatar URL
    user.avatar_url = req.file.path;
    await user.save();

    return successResponse(res, 'Avatar uploaded successfully', {
      avatarUrl: req.file.path,
      user
    });
  } catch (err) {
    console.error('Upload Avatar Error:', err);
    return errorResponse(res, 'Server error while uploading avatar', 500);
  }
};

/**
 * @desc    Google Social Login
 * @route   POST /api/auth/google
 */
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

exports.googleLogin = async (req, res) => {
  try {
    const { tokenId } = req.body; // access_token from frontend

    // Fetch user info using the access token
    const googleRes = await axios.get(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${tokenId}`);
    const { email, name, picture, sub } = googleRes.data;

    if (!email) {
      return errorResponse(res, 'Google account does not provide email', 400);
    }

    const result = await authService.socialAuthenticate({
      email,
      full_name: name,
      avatar_url: picture,
      provider: 'google',
      provider_id: sub
    });

    return successResponse(res, 'Google login successful', {
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    console.error('Google Login Error:', error.response?.data || error.message);
    return errorResponse(res, 'Google authentication failed', 401);
  }
};
