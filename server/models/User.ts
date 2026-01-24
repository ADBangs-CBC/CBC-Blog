import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'admin' | 'editor' | 'moderator' | 'user';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string; // Optional for SSO users
  avatarUrl?: string;
  role: UserRole;
  provider: 'local' | 'google' | 'microsoft';
  providerId?: string;
  isApproved: boolean; // For editor/moderator/admin (except main admin)
  isEmailVerified: boolean; // Email verification status
  emailVerificationToken?: string; // Token for email verification link
  emailVerificationExpires?: Date; // Token expiry time
  emailOTP?: string; // OTP for email verification
  emailOTPExpires?: Date; // OTP expiry time
  permissions: string[]; // Specific privileges (e.g., 'posts:create', 'comments:delete')
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },
  avatarUrl: { type: String },
  role: { 
    type: String, 
    enum: ['admin', 'editor', 'moderator', 'user'], 
    default: 'user' 
  },
  provider: { 
    type: String, 
    enum: ['local', 'google', 'microsoft'], 
    default: 'local' 
  },
  providerId: { type: String },
  isApproved: { type: Boolean, default: false }, // Users are approved by default? Instructions say "other roles can be based on admin approval, with exception of end users". So end users = true.
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationToken: { type: String },
  emailVerificationExpires: { type: Date },
  emailOTP: { type: String },
  emailOTPExpires: { type: Date },
  permissions: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

// Pre-save hook to set approved status for end users
UserSchema.pre('save', function(next) {
  if (this.role === 'user') {
    this.isApproved = true;
  }
  next();
});

export default mongoose.model<IUser>('User', UserSchema);
