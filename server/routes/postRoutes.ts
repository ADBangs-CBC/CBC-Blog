import mongoose from 'mongoose';
import express from 'express';
import multer from 'multer';
import path from 'path';
import Post from '../models/Post';
import Comment from '../models/Comment';
import { authenticate, authorize, grantPermission } from '../middleware/auth';

const router = express.Router();

// Multer setup for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'server/uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}_${file.originalname}`);
  }
});

const upload = multer({ storage });

// GET dashboard stats (Admin/Editor/Moderator only)
router.get('/stats', authenticate, authorize(['admin', 'editor', 'moderator']), async (req: any, res: any) => {
  try {
    const posts = await Post.find();
    const totalPosts = posts.length;
    let totalComments = 0;
    let totalReactions = 0;

    posts.forEach(post => {
      totalComments += post.commentsCount || 0;
      if (post.reactions) {
        post.reactions.forEach((count: number) => {
          totalReactions += count;
        });
      }
    });

    const formattedReactions = totalReactions > 1000 
      ? `${(totalReactions / 1000).toFixed(1)}k` 
      : totalReactions.toString();

    res.json({
      totalPosts,
      totalComments,
      totalReactions: formattedReactions
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// GET all comments (Admin/Moderator)
router.get('/all-comments', authenticate, grantPermission('comments:moderate'), async (req: any, res: any) => {
  try {
    const comments = await Comment.find().populate('postId', 'title');
    // ... (logic remains similar, but flattened for admin view)
    // Simplify specifically for admin view
    const allComments = [];
    for (const comment of comments) {
        const post = comment.postId as any;
        if (!post) continue; 
        
        allComments.push({
            ...comment.toObject(),
            id: comment._id,
            postId: post._id,
            postTitle: post.title
        });
        
        // Flatten replies too?
        if (comment.replies && comment.replies.length > 0) {
            for (const reply of comment.replies) {
                allComments.push({
                    ...reply,
                    id: reply.id,
                    postId: post._id,
                    postTitle: post.title,
                    parentId: comment._id,
                    isReply: true
                });
            }
        }
    }
    
    allComments.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json(allComments);
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// GET all posts (Public) with Pagination
router.get('/', async (req: express.Request, res: express.Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 12; // 12 posts per page
    const skip = (page - 1) * limit;

    const posts = await Post.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
    
    const total = await Post.countDocuments();

    res.json({
        posts: posts.map((p: any) => ({ ...p.toObject(), id: p._id })),
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        }
    });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// GET single post (Public)
router.get('/:id', async (req: any, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ ...post.toObject(), id: post._id });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE post (Admin/Editor)
router.post('/', authenticate, grantPermission('posts:create'), upload.single('imageFile'), async (req: any, res) => {
  try {
    const postData = JSON.parse(req.body.data || '{}');
    let imageUrl = postData.imageUrl;

    if (req.file) {
      imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    const post = new Post({
      ...postData,
      imageUrl,
      tags: postData.tags || [],
      author: {
          userId: req.user.userId, // Use authenticated user
          name: postData.author.name, // Still allow name override or fetch from User model? Let's trust client name or fetch.
                                      // ideally fetch from DB to be secure.
          avatarUrl: postData.author.avatarUrl
      },
      reactions: {},
      commentsCount: 0,
      flags: { isFlagged: false }
    });

    const newPost = await post.save();
    res.status(201).json({ ...newPost.toObject(), id: newPost._id });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

// UPDATE post (Admin/Editor)
router.patch('/:id', authenticate, grantPermission('posts:edit_all'), upload.single('imageFile'), async (req: any, res) => {
  try {
    const postData = JSON.parse(req.body.data || '{}');
    if (req.file) {
      postData.imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }

    // Check ownership if editor? Admin can edit all. Editor can edit own?
    // For simplicity, allow all editors to edit.

    const post = await Post.findByIdAndUpdate(req.params.id, postData, { new: true });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json({ ...post.toObject(), id: post._id });
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE post (Admin only)
router.delete('/:id', authenticate, grantPermission('posts:delete'), async (req: express.Request, res: express.Response) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    await Comment.deleteMany({ postId: req.params.id });
    res.json({ message: 'Post deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// FLAG Post (Authenticated)
router.post('/:id/flag', authenticate, async (req: any, res) => {
    try {
        const { reason } = req.body;
        const post = await Post.findById(req.params.id);
        if(!post) return res.status(404).json({message: 'Post not found'});
        
        post.flags = {
            isFlagged: true,
            reason: reason || 'Flagged by user',
            flaggedAt: new Date()
        };
        await post.save();
        
        // Use AI (mock) to verify?
        // In a real scenario, trigger AI verification here.
        
        res.json({ message: 'Post flagged for review' });
    } catch (err: any) {
        res.status(500).json({ message: err.message });
    }
});

// COMMENTS ROUTES

// GET comments (Public)
router.get('/:id/comments', async (req: any, res) => {
  try {
    const comments = await Comment.find({ postId: req.params.id }).sort({ createdAt: 1 });
    res.json(comments.map((c: any) => ({ ...c.toObject(), id: c._id })));
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// ADD comment (Authenticated)
router.post('/:id/comments', authenticate, async (req: any, res) => {
  try {
    const { text, parentId, author } = req.body; // author from body or req.user?
    // Use req.user to enforce identity, but frontend sends author object currently
    
    // Enforce identity from database using token
    const User = (await import('../models/User')).default;
    const dbUser = await User.findById(req.user.userId);
    if (!dbUser) return res.status(404).json({ message: 'User not found' });

    const commentAuthor = {
        userId: dbUser._id,
        name: dbUser.name,
        avatarUrl: dbUser.avatarUrl || `https://placehold.co/100x100/72b8f2/ffffff?text=${dbUser.name.substring(0,2).toUpperCase()}`
    };

    if (parentId) {
      const parentComment = await Comment.findById(parentId);
      if (!parentComment) return res.status(404).json({ message: 'Parent comment not found' });
      
      const newReply = {
        id: new mongoose.Types.ObjectId().toString(),
        author: commentAuthor,
        text,
        createdAt: new Date().toISOString(),
        reactions: {},
        replies: [],
        flags: { isFlagged: false }
      };
      
      parentComment.replies.push(newReply);
      await parentComment.save();
      await Post.findByIdAndUpdate(req.params.id, { $inc: { commentsCount: 1 } });
      
      return res.status(201).json(newReply);
    } else {
      const comment = new Comment({
        postId: req.params.id,
        author: commentAuthor,
        text,
        reactions: {},
        replies: [],
        flags: { isFlagged: false }
      });
      
      const newComment = await comment.save();
      await Post.findByIdAndUpdate(req.params.id, { $inc: { commentsCount: 1 } });
      
      res.status(201).json({ ...newComment.toObject(), id: newComment._id });
    }
  } catch (err: any) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE comment (Admin/Moderator or Owner)
router.delete('/:postId/comments/:commentId', authenticate, grantPermission('comments:moderate'), async (req: any, res) => {
  try {
    const { postId, commentId } = req.params;
    const userRole = req.user.role;
    const userId = req.user.userId;

    // TODO: Check ownership if not admin/mod
    // For now assuming Admin/Mod can delete any. 
    // Implementing strict Ownership requires fetching comment first.

    if (['admin', 'moderator'].includes(userRole)) {
         const comment = await Comment.findByIdAndDelete(commentId);
        if (!comment) {
            // Check replies
            const parentComment = await Comment.findOne({ "replies.id": commentId });
            if (parentComment) {
                parentComment.replies = parentComment.replies.filter((r: any) => r.id !== commentId);
                await parentComment.save();
            } else {
                return res.status(404).json({ message: 'Comment not found' });
            }
        }
    } else {
        // Regular user delete logic
         return res.status(403).json({ message: 'Not authorized to delete comments' });
    }
    
    await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: -1 } });
    
    res.json({ message: 'Comment deleted' });
  } catch (err: any) {
    res.status(500).json({ message: err.message });
  }
});

// REACTION (Authenticated)
router.post('/reactions', authenticate, async (req: any, res) => {
    try {
        const { emoji, docPath } = req.body;
        const parts = docPath.split('/');
        
        if (parts[0] === 'posts' && parts.length === 2) {
            const post = await Post.findById(parts[parts.length - 1]);
             if (!post) return res.status(404).json({ message: 'Post not found' });
             
             const currentCount = post.reactions.get(emoji) || 0;
             post.reactions.set(emoji, currentCount + 1);
             await post.save();
             return res.json({ success: true });
        } else if (parts.includes('comments')) {
             const commentId = parts[parts.length - 1];
             const comment = await Comment.findById(commentId);
             if (!comment) return res.status(404).json({ message: 'Comment not found' });
             
             const currentCount = comment.reactions.get(emoji) || 0;
             comment.reactions.set(emoji, currentCount + 1);
             await comment.save();
             return res.json({ success: true });
        }
        res.status(400).json({ message: 'Invalid docPath' });
    } catch (err: any) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
