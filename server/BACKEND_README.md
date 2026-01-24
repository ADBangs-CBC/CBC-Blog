# CBC Blog - Node.js & Express Backend Migration

This project has been migrated from Firebase to a Node.js/Express backend with MongoDB.

## Backend Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)

### Environment Variables

Create a `.env` file in the root directory with the following:

```env
MONGODB_URI=mongodb://localhost:27017/cbc-blog
PORT=5000
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Installation

```bash
npm install
```

### Running the Backend

Development mode with auto-reload:
```bash
npm run server
```

Build for production:
```bash
npm run server:build
npm run server:start
```

### Running the Frontend

```bash
npm run dev
```

The frontend will run on `http://localhost:9002` and the backend API on `http://localhost:5000`.

## API Endpoints

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post (with file upload)
- `PATCH /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `GET /api/posts/stats` - Get dashboard statistics
- `GET /api/posts/all-comments` - Get all comments across all posts

### Comments
- `GET /api/posts/:id/comments` - Get comments for a post
- `POST /api/posts/:id/comments` - Add comment to a post
- `DELETE /api/posts/:postId/comments/:commentId` - Delete a comment

### Reactions
- `POST /api/posts/reactions` - Toggle reaction on post or comment

## Database Models

### Post Model
- title: String
- content: String
- author: { name, avatarUrl }
- category: String
- tags: String[]
- imageUrl: String
- createdAt: String (ISO)
- reactions: Map<String, Number>
- commentsCount: Number

### Comment Model
- postId: ObjectId (ref: Post)
- author: { name, avatarUrl }
- text: String
- createdAt: String (ISO)
- reactions: Map<String, Number>
- replies: Array (nested comments)

## Migration Notes

All Firebase-related code has been removed and replaced with:
- MongoDB/Mongoose for database
- Express.js for API routes
- Multer for file uploads
- CORS for cross-origin requests

The frontend now uses the `fetchApi` utility to communicate with the Express backend instead of Firebase SDK.
