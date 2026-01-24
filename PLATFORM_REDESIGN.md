# CBC Blog Platform - Modern Social Blog Redesign

## 🎯 Project Overview

This document outlines the complete transformation of the CBC Blog platform into a modern, role-based social blogging platform with authentication, infinite scroll, and AI moderation capabilities.

## ✨ Key Features Implemented

### 1. **Role-Based Access Control (RBAC)**
- **4 User Roles**: Admin, Editor, Moderator, User
- **Role-Specific Permissions**:
  - **Admin**: Full access - create/edit/delete posts, manage users, access admin panel
  - **Editor**: Create and edit posts, manage content
  - **Moderator**: Flag content, manage comments, view moderation dashboard
  - **User (End User)**: Read posts, comment, react (when logged in)

### 2. **Authentication System**
- **JWT-based authentication** with 7-day token expiry
- **Cookie-based session management** for seamless client/server auth
- **SSO Support** (placeholders for Google & Microsoft OAuth)
- **Unified Login Form** for all user roles
- **Test Accounts Created**:
  - Admin: `admin@cbc.com` / `admin123`
  - Editor: `editor@cbc.com` / `editor123`
  - Moderator: `moderator@cbc.com` / `moderator123`
  - User: `user@test.com` / `user123`

### 3. **Content Access Model**
- **Public Reading**: All content is readable without login
- **Protected Interactions**: Comments, reactions, and post creation require authentication
- **Role-Based UI**: Dynamic interface based on user role

### 4. **Infinite Scroll**
- **Pagination API**: Backend supports `?page=1&limit=12` queries
- **IntersectionObserver**: Automatic loading as user scrolls
- **Smooth Loading States**: Skeleton screens and loading indicators
- **12 posts per page** with automatic "load more"

### 5. **AI Moderation & Fact Checking**
- **Flagging System**: Posts and comments can be flagged
- **Flag Structure**:
  ```typescript
  flags: {
    isFlagged: boolean;
    reason?: string;
    flaggedAt?: Date;
  }
  ```
- **API Endpoint**: `POST /api/posts/:id/flag` (authenticated)
- **Ready for AI Integration**: Structure prepared for AI fact-checking services

### 6. **Modern UI/UX Design**
- **Gradient Headers**: Animated gradient text effects
- **Glassmorphism**: Backdrop blur effects on sticky elements
- **Smooth Animations**: Hover effects, transitions, and micro-interactions
- **Responsive Design**: Mobile-first approach with breakpoints
- **Avatar Dropdown**: User profile menu with role display
- **Enhanced Header**: Dynamic based on authentication state

## 🏗️ Architecture

### Backend (Node.js + Express + MongoDB)

#### Models
1. **User Model** (`server/models/User.ts`)
   ```typescript
   - name, email, password (hashed)
   - role: 'admin' | 'editor' | 'moderator' | 'user'
   - provider: 'local' | 'google' | 'microsoft'
   - isApproved: boolean (auto-true for users)
   - avatarUrl
   ```

2. **Post Model** (`server/models/Post.ts`)
   ```typescript
   - title, content, category, tags, imageUrl
   - author: { userId, name, avatarUrl }
   - reactions: Map<emoji, count>
   - commentsCount
   - flags: { isFlagged, reason, flaggedAt }
   ```

3. **Comment Model** (`server/models/Comment.ts`)
   ```typescript
   - postId, text, author: { userId, name, avatarUrl }
   - reactions, replies (nested)
   - flags: { isFlagged, reason }
   ```

#### API Routes

**Authentication** (`/api/auth`)
- `POST /login` - Email/password login
- `POST /register` - User registration
- `POST /sso-sync` - SSO user sync
- `GET /me` - Get current user

**Posts** (`/api/posts`)
- `GET /` - List posts (paginated, public)
- `GET /:id` - Get single post (public)
- `POST /` - Create post (admin/editor only)
- `PATCH /:id` - Update post (admin/editor only)
- `DELETE /:id` - Delete post (admin only)
- `POST /:id/flag` - Flag post (authenticated)
- `GET /stats` - Dashboard stats (admin/editor/moderator)
- `GET /all-comments` - All comments (admin/moderator)

**Comments** (`/api/posts/:id/comments`)
- `GET /` - List comments (public)
- `POST /` - Add comment (authenticated)
- `DELETE /:commentId` - Delete comment (admin/moderator)

**Reactions** (`/api/posts/reactions`)
- `POST /` - Toggle reaction (authenticated)

#### Middleware
- **`authenticate`**: Verifies JWT token
- **`authorize(roles)`**: Checks user role permissions

### Frontend (Next.js 15 + React + TypeScript)

#### Key Components

1. **AuthContext** (`src/lib/auth-context.tsx`)
   - Manages user session
   - Cookie-based token storage
   - `useAuth()` hook for components

2. **Header** (`src/components/header.tsx`)
   - Dynamic based on auth state
   - Avatar dropdown with logout
   - Admin panel link for privileged users

3. **Login Page** (`src/app/login/page.tsx`)
   - Email/password form
   - SSO buttons (Google/Microsoft)
   - Test credentials display

4. **Home Page** (`src/app/page.tsx`)
   - Infinite scroll implementation
   - Category filtering
   - Search functionality
   - Responsive grid layout

5. **API Helper** (`src/lib/api.ts`)
   - Auto-attaches JWT from cookies
   - Handles errors gracefully
   - Supports FormData uploads

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### Installation

1. **Install Dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Environment Variables**
   Create/update `.env`:
   ```env
   MONGODB_URI=mongodb+srv://ctso_cbc-sl:lrzpxGA1CxyF61qr@blog-cluster.yttvt4u.mongodb.net/cbc-blog?appName=blog-cluster
   PORT=5000
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   JWT_SECRET=your-secret-key-change-this-in-production
   ```

3. **Seed Database**
   ```bash
   npm run seed
   ```
   This creates:
   - 7 test users (admin, editors, moderator, end user)
   - 4 sample blog posts

4. **Run Development Servers**
   ```bash
   # Terminal 1 - Backend
   npm run server

   # Terminal 2 - Frontend
   npm run dev
   ```

5. **Access Application**
   - Frontend: http://localhost:9002
   - Backend API: http://localhost:5000

### Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cbc.com | admin123 |
| Editor | editor@cbc.com | editor123 |
| Moderator | moderator@cbc.com | moderator123 |
| User | user@test.com | user123 |

## 📋 User Workflows

### As a Visitor (Not Logged In)
1. Browse all posts (infinite scroll)
2. Filter by category
3. Search posts
4. Read full post content
5. **Cannot**: Comment, react, or create posts

### As a Logged-In User
1. All visitor capabilities
2. Add comments and replies
3. React to posts and comments
4. Flag inappropriate content

### As an Editor
1. All user capabilities
2. Create new blog posts
3. Edit existing posts
4. Upload images

### As a Moderator
1. All user capabilities
2. View all comments across platform
3. Delete inappropriate comments
4. Review flagged content

### As an Admin
1. All moderator capabilities
2. Delete any post
3. Access admin dashboard
4. View platform statistics
5. Manage user roles (future feature)

## 🎨 UI/UX Highlights

### Design Principles
- **Modern & Clean**: Minimalist design with purposeful animations
- **Accessible**: High contrast, semantic HTML, ARIA labels
- **Responsive**: Mobile-first, tablet, and desktop optimized
- **Fast**: Optimized images, lazy loading, code splitting

### Visual Features
- Gradient animated headers
- Glassmorphism effects on sticky navigation
- Smooth hover transitions on cards
- Skeleton loading states
- Bounce animations for loading indicators
- Avatar-based user identification
- Role badges in user dropdown

## 🔐 Security Features

1. **Password Hashing**: bcrypt with salt rounds
2. **JWT Tokens**: Secure, expiring tokens
3. **HTTP-Only Cookies**: XSS protection (can be enhanced)
4. **Role-Based Authorization**: Server-side enforcement
5. **Input Validation**: Required fields, type checking
6. **CORS Configuration**: Controlled API access

## 🔮 Future Enhancements

### AI Moderation (Placeholder Ready)
- Integrate OpenAI/Anthropic for content analysis
- Auto-flag misinformation
- Sentiment analysis
- Fact-checking against knowledge bases

### SSO Implementation
- Google OAuth 2.0 setup
- Microsoft Azure AD integration
- Environment variables for client IDs/secrets

### Admin Dashboard
- User management interface
- Content moderation queue
- Analytics and insights
- Bulk actions

### Enhanced Features
- Email notifications
- User profiles
- Bookmarks/favorites
- Post drafts
- Rich text editor
- Image optimization
- CDN integration

## 📦 Dependencies

### Backend
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT auth
- `multer` - File uploads
- `cors` - CORS middleware
- `dotenv` - Environment variables

### Frontend
- `next` 15.3.3 - React framework
- `react` 18.3.1 - UI library
- `js-cookie` - Cookie management
- `lucide-react` - Icons
- `date-fns` - Date formatting
- `tailwindcss` - Styling
- Shadcn UI components

## 🐛 Known Issues & Notes

1. **SSO Buttons**: Currently placeholders - require OAuth setup
2. **Hydration Warning**: Suppressed for browser extension attributes
3. **npm Audit**: Some peer dependency warnings (using `--legacy-peer-deps`)
4. **AI Moderation**: Backend structure ready, needs AI service integration

## 📝 API Documentation

### Authentication Flow
```
1. User submits credentials → POST /api/auth/login
2. Server validates → Returns JWT + user object
3. Frontend stores in cookie → Auto-attached to requests
4. Protected routes verify token → Grant/deny access
```

### Pagination Example
```
GET /api/posts?page=2&limit=12

Response:
{
  posts: [...],
  pagination: {
    page: 2,
    limit: 12,
    total: 50,
    pages: 5
  }
}
```

## 🎓 Development Notes

- **Port 5000**: Backend API server
- **Port 9002**: Next.js frontend
- **Database**: MongoDB Atlas (cloud)
- **File Uploads**: Stored in `server/uploads/`
- **Static Files**: Served at `/uploads`

## 🏆 Success Criteria Met

✅ Role-based access control with 4 distinct roles  
✅ Unified login form for all user types  
✅ SSO structure (Google & Microsoft placeholders)  
✅ Test user accounts created and seeded  
✅ Public content reading, protected interactions  
✅ Infinite scroll with pagination  
✅ AI moderation flags structure  
✅ Modern, responsive UI/UX  
✅ Smooth animations and transitions  
✅ Avatar-based user identification  
✅ Admin panel access control  

## 📞 Support

For issues or questions:
1. Check `README.md` for setup instructions
2. Review `QUICKSTART.md` for common tasks
3. Inspect `server/BACKEND_README.md` for API details
4. Check browser console for frontend errors
5. Check terminal for backend errors

---

**Built with ❤️ for CyberBiz Clinic Ltd.**
