# Quick Start Guide - CBC Blog (Node.js Backend)

## Prerequisites
- Node.js v18+ installed
- MongoDB installed and running (or MongoDB Atlas account)
- Git (optional)

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm install
```

If the installation fails due to network issues, try again or use:
```bash
npm install --legacy-peer-deps
```

### 2. Set Up MongoDB

**Option A: Local MongoDB**
- Install MongoDB from https://www.mongodb.com/try/download/community
- Start MongoDB service:
  ```bash
  # Windows
  net start MongoDB
  
  # macOS/Linux
  sudo systemctl start mongod
  ```

**Option B: MongoDB Atlas (Cloud)**
- Create free account at https://www.mongodb.com/cloud/atlas
- Create a cluster
- Get connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/cbc-blog`)

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/cbc-blog
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cbc-blog

# Server Port
PORT=5000

# Frontend API URL (for Next.js)
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Seed the Database

Populate MongoDB with sample blog posts:
```bash
npm run seed
```

You should see:
```
Connected to MongoDB
Cleared existing posts
Sample posts inserted successfully
Database seeding completed
```

### 5. Start the Backend Server

```bash
npm run server
```

You should see:
```
Connected to MongoDB
Server running on port 5000
```

### 6. Start the Frontend (New Terminal)

Open a new terminal window and run:
```bash
npm run dev
```

You should see:
```
▲ Next.js 15.3.3
- Local:        http://localhost:9002
```

### 7. Access the Application

- **Frontend**: http://localhost:9002
- **Admin Panel**: http://localhost:9002/admin
- **API Health Check**: http://localhost:5000/health

## Testing the API

### Test with curl or Postman:

**Get all posts:**
```bash
curl http://localhost:5000/api/posts
```

**Get dashboard stats:**
```bash
curl http://localhost:5000/api/posts/stats
```

**Health check:**
```bash
curl http://localhost:5000/health
```

## Common Issues & Solutions

### Issue: "Cannot connect to MongoDB"
**Solution**: 
- Ensure MongoDB is running
- Check MONGODB_URI in .env file
- For Atlas, ensure IP is whitelisted

### Issue: "Port 5000 already in use"
**Solution**: 
- Change PORT in .env to another port (e.g., 5001)
- Or kill the process using port 5000

### Issue: "Module not found" errors
**Solution**: 
- Run `npm install` again
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### Issue: Frontend can't connect to backend
**Solution**: 
- Ensure backend is running on port 5000
- Check NEXT_PUBLIC_API_URL in .env
- Verify CORS is enabled in server/index.ts

## Development Workflow

### Making Changes to Backend:
1. Edit files in `server/` directory
2. Nodemon will auto-reload the server
3. Check terminal for any errors

### Making Changes to Frontend:
1. Edit files in `src/` directory
2. Next.js will hot-reload automatically
3. Refresh browser if needed

### Adding New API Endpoints:
1. Add route in `server/routes/postRoutes.ts`
2. Update frontend API calls in `src/lib/actions.ts` or `src/lib/mock-data.ts`

## Production Deployment

### Backend:
```bash
npm run server:build
npm run server:start
```

### Frontend:
```bash
npm run build
npm start
```

## Project Structure
```
CBC-Blog/
├── server/              # Backend (Express + MongoDB)
│   ├── models/         # Mongoose schemas
│   ├── routes/         # API routes
│   ├── uploads/        # Uploaded images
│   ├── index.ts        # Server entry point
│   └── seed.ts         # Database seeding
├── src/                # Frontend (Next.js)
│   ├── app/           # Next.js pages
│   ├── components/    # React components
│   └── lib/           # Utilities & API calls
└── .env               # Environment variables
```

## Need Help?

Check these files for more information:
- `MIGRATION_SUMMARY.md` - Complete migration details
- `BACKEND_README.md` - Backend API documentation
- `README.md` - Original project README

## Success Checklist
- [ ] Dependencies installed
- [ ] MongoDB running
- [ ] .env file created
- [ ] Database seeded
- [ ] Backend server running (port 5000)
- [ ] Frontend running (port 9002)
- [ ] Can access http://localhost:9002
- [ ] Can see blog posts on homepage
- [ ] Admin panel accessible

## Unique Admin Credential:

# Main Admin
Email: admin-portal@cbc.com
Password: admin123

# Editor
Email: ctso@cbc.com
Password: admin123

# Moderator
Email: mod001@cbc.com
Password: mod001

# User
Email: user@test.com
Password: user123

If all items are checked, you're ready to develop! 🎉
