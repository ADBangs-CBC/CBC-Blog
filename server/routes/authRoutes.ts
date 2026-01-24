import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { generateOTP, sendOTPEmail, sendWelcomeEmail } from '../utils/emailService';

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Login (Credentials)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.provider !== 'local') {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isApproved && user.role !== 'user') {
        return res.status(403).json({ message: 'Account pending approval' });
    }

    const isMatch = await bcrypt.compare(password!, user.password!);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        isEmailVerified: user.isEmailVerified
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin Specific Login
router.post('/admin-login', async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email });
  
      if (!user || user.provider !== 'local' || !['admin', 'editor', 'moderator'].includes(user.role)) {
        return res.status(401).json({ message: 'Unauthorized: Staff access only' });
      }
  
      const isMatch = await bcrypt.compare(password!, user.password!);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
  
      const token = jwt.sign(
        { userId: user._id, role: user.role },
        JWT_SECRET,
        { expiresIn: '1d' } // Admin token expires sooner for security
      );
  
      res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatarUrl: user.avatarUrl
        }
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

// Register (Local)
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'user' } = req.body;

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Determine approval status
    // Users are auto-approved. Others need admin approval.
    const isApproved = role === 'user'; // Admin seeding handles the main admin

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Hash OTP for storage
    const saltOTP = await bcrypt.genSalt(10);
    const hashedOTP = await bcrypt.hash(otp, saltOTP);

    user = new User({
      name,
      email,
      password: hashedPassword,
      role: role as any,
      provider: 'local',
      isApproved,
      emailOTP: hashedOTP,
      emailOTPExpires: otpExpiry,
      isEmailVerified: false
    });

    await user.save();

    // Send OTP Email
    await sendOTPEmail(email, name, otp);

    const token = jwt.sign(
      { userId: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        isApproved: user.isApproved,
        isEmailVerified: user.isEmailVerified
      }
    });
  } catch (error) {
      console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Sync SSO User (Upsert)
router.post('/sso-sync', async (req, res) => {
    try {
        const { email, name, avatarUrl, provider, providerId } = req.body;
        
        let user = await User.findOne({ email });
        
        if (!user) {
            user = new User({
                email,
                name,
                avatarUrl,
                provider: provider || 'google',
                providerId,
                role: 'user', // Default to user
                isApproved: true
            });
            await user.save();
        } else {
            // Update info if needed
            if (avatarUrl && user.avatarUrl !== avatarUrl) {
                user.avatarUrl = avatarUrl;
                await user.save();
            }
        }

        const token = jwt.sign(
            { userId: user._id, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                avatarUrl: user.avatarUrl
            }
        });

    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get Current User
router.get('/me', async (req: any, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ message: 'No token provided' });
        
        const token = authHeader.split(' ')[1];
        const decoded: any = jwt.verify(token, JWT_SECRET);
        
        const user = await User.findById(decoded.userId).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        
        res.json(user);
    } catch (error) {
        res.status(401).json({ message: 'Invalid token' });
    }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({ message: 'Email already verified' });
        }

        if (!user.emailOTP || !user.emailOTPExpires) {
            return res.status(400).json({ message: 'No OTP found. Please request a new one.' });
        }

        // Check expiry
        if (new Date() > user.emailOTPExpires) {
            return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
        }

        // Verify OTP
        const isMatch = await bcrypt.compare(otp, user.emailOTP);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid OTP' });
        }

        // Update user
        user.isEmailVerified = true;
        user.emailOTP = undefined;
        user.emailOTPExpires = undefined;
        await user.save();

        // Send welcome email
        await sendWelcomeEmail(user.email, user.name);

        res.json({ message: 'Email verified successfully', isEmailVerified: true });
    } catch (error) {
        console.error('OTP Verification Error:', error);
        res.status(500).json({ message: 'Server error during OTP verification' });
    }
});

// Resend OTP
router.post('/resend-otp', async (req, res) => {
    try {
        const { email } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.isEmailVerified) {
            return res.status(400).json({ message: 'Email already verified' });
        }

        // Generate new OTP
        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        // Hash OTP
        const saltOTP = await bcrypt.genSalt(10);
        const hashedOTP = await bcrypt.hash(otp, saltOTP);

        user.emailOTP = hashedOTP;
        user.emailOTPExpires = otpExpiry;
        await user.save();

        // Send Email
        await sendOTPEmail(user.email, user.name, otp);

        res.json({ message: 'New OTP sent to your email' });
    } catch (error) {
        console.error('Resend OTP Error:', error);
        res.status(500).json({ message: 'Server error during OTP resend' });
    }
});

export default router;
