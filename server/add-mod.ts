import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User';

dotenv.config();

async function addModerator() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    
    const hashedPassword = await bcrypt.hash('mod001', 10);
    
    await User.findOneAndUpdate(
      { email: 'mod001@cbc.com' },
      {
        name: 'Main Moderator',
        email: 'mod001@cbc.com',
        password: hashedPassword,
        role: 'moderator',
        isApproved: true,
        isEmailVerified: true,
        avatarUrl: 'https://placehold.co/100x100/f59e0b/ffffff?text=MO',
        permissions: ['comments:moderate']
      },
      { upsert: true, new: true }
    );
    
    console.log('✅ Moderator mod001@cbc.com created/updated');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

addModerator();
