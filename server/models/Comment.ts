import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
  postId: mongoose.Types.ObjectId;
  author: {
    userId?: Schema.Types.ObjectId;
    name: string;
    avatarUrl: string;
  };
  text: string;
  createdAt: string;
  reactions: Map<string, number>;
  flags: {
    isFlagged: boolean;
    reason?: string;
  };
  replies: any[];
}

const CommentSchema: Schema = new Schema({
  postId: { type: Schema.Types.ObjectId, ref: 'Post', required: true },
  author: {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    avatarUrl: { type: String, required: true },
  },
  text: { type: String, required: true },
  createdAt: { type: String, default: () => new Date().toISOString() },
  reactions: { type: Map, of: Number, default: {} },
  flags: {
    isFlagged: { type: Boolean, default: false },
    reason: String
  },
  replies: [
    {
      id: { type: String, required: true },
      author: {
        userId: { type: Schema.Types.ObjectId, ref: 'User' },
        name: { type: String, required: true },
        avatarUrl: { type: String, required: true },
      },
      text: { type: String, required: true },
      createdAt: { type: String, default: () => new Date().toISOString() },
      reactions: { type: Map, of: Number, default: {} },
      flags: {
        isFlagged: { type: Boolean, default: false },
        reason: String
      },
      replies: { type: Array, default: [] }
    }
  ]
});

export default mongoose.model<IComment>('Comment', CommentSchema);
