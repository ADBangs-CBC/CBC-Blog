import mongoose, { Schema, Document } from 'mongoose';

export interface IPost extends Document {
  title: string;
  content: string;
  author: {
    userId?: Schema.Types.ObjectId; // Link to User model
    name: string;
    avatarUrl: string;
  };
  category: string;
  tags: string[];
  imageUrl: string;
  createdAt: string;
  reactions: Map<string, number>;
  commentsCount: number;
  flags: {
    isFlagged: boolean;
    reason?: string;
    flaggedAt?: Date;
  };
}

const PostSchema: Schema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  author: {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    avatarUrl: { type: String, required: true },
  },
  category: { type: String, required: true },
  tags: [{ type: String }],
  imageUrl: { type: String },
  createdAt: { type: String, default: () => new Date().toISOString() },
  reactions: { type: Map, of: Number, default: {} },
  commentsCount: { type: Number, default: 0 },
  flags: {
    isFlagged: { type: Boolean, default: false },
    reason: String,
    flaggedAt: Date
  }
});

export default mongoose.model<IPost>('Post', PostSchema);
