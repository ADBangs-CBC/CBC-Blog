# CBC Blog - Full Stack Blog Platform

A modern, full-stack blog platform built with **Next.js**, **Node.js/Express**, and **MongoDB**. Features a rich content management system, comment system with nested replies, reaction system, and comprehensive admin dashboard.

![Tech Stack](https://img.shields.io/badge/Next.js-15.3.3-black?style=for-the-badge&logo=next.js)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-green?style=for-the-badge&logo=mongodb)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)

## 🚀 Features

### Content Management
- ✅ Create, edit, and delete blog posts
- ✅ Rich text content with HTML support
- ✅ Image upload and management
- ✅ Category and tag system
- ✅ Author attribution with avatars

### Engagement
- ✅ Comment system with nested replies
- ✅ Emoji reaction system for posts and comments
- ✅ Real-time comment counts
- ✅ Reaction aggregation

### Admin Dashboard
- ✅ Dashboard with key statistics
- ✅ Analytics with charts and graphs
- ✅ Comment management
- ✅ Post management interface

### Technical Features
- ✅ RESTful API architecture
- ✅ MongoDB with Mongoose ODM
- ✅ File upload with Multer
- ✅ Server-side rendering with Next.js
- ✅ TypeScript throughout
- ✅ Responsive design with Tailwind CSS

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** v18 or higher
- **MongoDB** (local installation or MongoDB Atlas account)
- **npm** or **yarn** package manager

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd CBC-Blog
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Set Up Environment Variables

Create a `.env` file in the root directory:

```env
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/cbc-blog
# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cbc-blog

# Backend Server Port
PORT=5000

# Frontend API URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Start MongoDB

**Local MongoDB:**
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

**MongoDB Atlas:**
- Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Get your connection string
- Update `MONGODB_URI` in `.env`

### 5. Seed the Database

Populate the database with sample blog posts:
```bash
npm run seed
```

## 🚀 Running the Application

### Development Mode

You need to run both the backend and frontend servers:

**Terminal 1 - Backend Server:**
```bash
npm run server
```
Backend will run on `http://localhost:5000`

**Terminal 2 - Frontend Server:**
```bash
npm run dev
```
Frontend will run on `http://localhost:9002`

### Production Mode

**Build and run backend:**
```bash
npm run server:build
npm run server:start
```

**Build and run frontend:**
```bash
npm run build
npm start
```

## 📁 Project Structure

```
CBC-Blog/
├── server/                    # Backend (Express + MongoDB)
│   ├── models/               # Mongoose schemas
│   │   ├── Post.ts          # Post model
│   │   └── Comment.ts       # Comment model
│   ├── routes/              # API routes
│   │   └── postRoutes.ts   # All post/comment/reaction endpoints
│   ├── uploads/             # Uploaded images
│   ├── index.ts             # Express server entry point
│   ├── seed.ts              # Database seeding script
│   └── tsconfig.json        # Backend TypeScript config
│
├── src/                      # Frontend (Next.js)
│   ├── app/                 # Next.js app directory
│   │   ├── admin/          # Admin dashboard pages
│   │   ├── posts/          # Blog post pages
│   │   └── page.tsx        # Homepage
│   ├── components/          # React components
│   │   ├── admin/          # Admin-specific components
│   │   └── ui/             # Reusable UI components
│   └── lib/                 # Utilities and helpers
│       ├── api.ts          # API client utilities
│       ├── actions.ts      # Server actions
│       ├── mock-data.ts    # Data fetching functions
│       └── types.ts        # TypeScript types
│
├── .env                     # Environment variables
├── nodemon.json             # Nodemon configuration
├── package.json             # Dependencies and scripts
└── README.md                # This file
```

## 🔌 API Endpoints

### Posts
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create new post (with file upload)
- `PATCH /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `GET /api/posts/stats` - Get dashboard statistics
- `GET /api/posts/all-comments` - Get all comments

### Comments
- `GET /api/posts/:id/comments` - Get comments for a post
- `POST /api/posts/:id/comments` - Add comment (supports replies)
- `DELETE /api/posts/:postId/comments/:commentId` - Delete comment

### Reactions
- `POST /api/posts/reactions` - Toggle reaction on post/comment

## 🗄️ Database Schema

### Post Model
```typescript
{
  title: String,
  content: String,
  author: {
    name: String,
    avatarUrl: String
  },
  category: String,
  tags: [String],
  imageUrl: String,
  createdAt: String,
  reactions: Map<String, Number>,
  commentsCount: Number
}
```

### Comment Model
```typescript
{
  postId: ObjectId,
  author: {
    name: String,
    avatarUrl: String
  },
  text: String,
  createdAt: String,
  reactions: Map<String, Number>,
  replies: [Comment]
}
```

## 📜 Available Scripts

```bash
# Frontend
npm run dev              # Start Next.js dev server
npm run build            # Build for production
npm start                # Start production server

# Backend
npm run server           # Start Express dev server (with nodemon)
npm run server:build     # Build backend TypeScript
npm run server:start     # Start production backend

# Database
npm run seed             # Seed database with sample data

# Other
npm run lint             # Run ESLint
npm run typecheck        # Run TypeScript type checking
```

## 🎨 Tech Stack

### Frontend
- **Next.js 15.3.3** - React framework with SSR
- **React 18** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Radix UI** - Accessible components
- **Recharts** - Data visualization
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **Multer** - File upload handling
- **TypeScript** - Type safety
- **CORS** - Cross-origin resource sharing

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/cbc-blog` |
| `PORT` | Backend server port | `5000` |
| `NEXT_PUBLIC_API_URL` | Frontend API endpoint | `http://localhost:5000/api` |

### Ports

- **Frontend**: `9002`
- **Backend**: `5000`

## 🐛 Troubleshooting

### Cannot connect to MongoDB
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- For Atlas, verify IP whitelist

### Port already in use
- Change `PORT` in `.env`
- Or kill the process: `npx kill-port 5000`

### Module not found errors
- Run `npm install` again
- Clear cache: `rm -rf node_modules package-lock.json && npm install`

### Frontend can't connect to backend
- Ensure backend is running on port 5000
- Verify `NEXT_PUBLIC_API_URL` in `.env`
- Check browser console for CORS errors

## 📚 Documentation

- **[QUICKSTART.md](./QUICKSTART.md)** - Quick setup guide
- **[MIGRATION_SUMMARY.md](./MIGRATION_SUMMARY.md)** - Migration from Firebase details
- **[server/BACKEND_README.md](./server/BACKEND_README.md)** - Backend API documentation
- **[CLEANUP_SUMMARY.md](./CLEANUP_SUMMARY.md)** - Firebase cleanup details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [MongoDB](https://www.mongodb.com/)
- UI components from [Radix UI](https://www.radix-ui.com/)
- Icons from [Lucide](https://lucide.dev/)

## 📧 Contact

For questions or support, please open an issue in the repository.

---

**Made with ❤️ by CyberBiz Clinic 2026**
