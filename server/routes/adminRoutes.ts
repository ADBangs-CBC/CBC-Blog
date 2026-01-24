import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// Get all staff users (Admin only)
router.get('/users', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const users = await User.find({ role: { $in: ['admin', 'editor', 'moderator'] } }).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error fetching staff' });
    }
});

// Create new staff member (Admin only)
router.post('/users', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { name, email, password, role, permissions } = req.body;

        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({
            name,
            email,
            password: hashedPassword,
            role,
            permissions: permissions || [],
            isApproved: true,
            isEmailVerified: true // Staff creators skip OTP for simplicity in this demo, or we could trigger it
        });

        await user.save();
        res.status(201).json({ message: 'Staff member created successfully', userId: user._id });
    } catch (error) {
        res.status(500).json({ message: 'Server error creating staff' });
    }
});

// Update staff member permissions/role (Admin only)
router.patch('/users/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const { role, permissions, isApproved } = req.body;
        
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (role) user.role = role;
        if (permissions) user.permissions = permissions;
        if (isApproved !== undefined) user.isApproved = isApproved;

        await user.save();
        res.json({ message: 'User updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error updating staff' });
    }
});

// Delete staff member (Admin only)
router.delete('/users/:id', authenticate, authorize(['admin']), async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User removed successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error deleting staff' });
    }
});

export default router;
