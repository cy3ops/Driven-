# Driven - Setup Instructions

## Prerequisites

- **Node.js** v16 or higher
- **MongoDB** v4.4 or higher
- **npm** v8 or higher
- **Git** (optional, for cloning)

## Installation Steps

### 1. Backend Setup

#### Step 1.1: Navigate to Backend Directory
```bash
cd driven/backend
```

#### Step 1.2: Install Dependencies
```bash
npm install
```

#### Step 1.3: Create Environment Configuration
Copy the example environment file and edit it:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/driven
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRY=7d
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
CORS_ORIGIN=http://localhost:3000
STUDENT_STORAGE_LIMIT=1073741824
LECTURER_STORAGE_LIMIT=5368709120
```

#### Step 1.4: Start MongoDB

**Windows:**
```bash
mongod
```

**macOS/Linux:**
```bash
brew services start mongodb-community
# or
sudo systemctl start mongod
```

#### Step 1.5: Start Backend Server
```bash
npm run dev
```

You should see:
```
╔════════════════════════════════════════════════════════════════╗
║                    DRIVEN - Backend Server                      ║
║                                                                  ║
║  Server is running on: http://localhost:5000              ║
║  Environment: development                                    ║
║  Database: mongodb://localhost:27017/driven                ║
╚════════════════════════════════════════════════════════════════╝
```

### 2. Frontend Setup

#### Step 2.1: Open New Terminal and Navigate to Frontend
```bash
cd driven/frontend
```

#### Step 2.2: Install Dependencies
```bash
npm install
```

#### Step 2.3: Create Environment Configuration
```bash
cp .env.example .env
```

The default values should work if backend is running on port 5000.

#### Step 2.4: Start Frontend Development Server
```bash
npm start
```

The application will open at `http://localhost:3000`

## First Time Usage

### 1. Register a New Account
- Click "Sign up" on the login page
- Choose role: "Student" or "Lecturer"
- Fill in required information
- Create account

### 2. Login
- Use your registered email and password
- You'll be redirected to the dashboard

### 3. Start Using Driven
- **Personal Drive**: Upload files to your personal storage
- **Shared Resources** (Lecturers): Upload materials for students
- **Shared Resources** (Students): Browse and import lecturer materials

## Development

### Backend Development
```bash
# In backend directory
npm run dev
```

The backend runs in development mode with automatic restart on file changes (nodemon).

### Frontend Development
```bash
# In frontend directory
npm start
```

The frontend runs with hot reload enabled.

### Building for Production

#### Backend Build
Backend runs directly with Node.js:
```bash
NODE_ENV=production npm start
```

#### Frontend Build
```bash
npm run build
```

This creates an optimized production build in the `build` directory.

## Troubleshooting

### MongoDB Connection Error
**Problem:** `Error connecting to MongoDB`

**Solution:**
1. Ensure MongoDB is running:
   ```bash
   # Windows
   mongod
   
   # macOS/Linux
   brew services start mongodb-community
   ```

2. Check connection string in `.env`
3. Verify MongoDB port (default: 27017)

### Port Already in Use
**Problem:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solution:**
1. Kill the process using the port:
   ```bash
   # Windows
   netstat -ano | findstr :5000
   taskkill /PID <PID> /F
   
   # macOS/Linux
   lsof -ti:5000 | xargs kill -9
   ```

2. Or use a different port by changing `PORT` in `.env`

### CORS Error
**Problem:** `Access to XMLHttpRequest blocked by CORS`

**Solution:**
1. Verify `CORS_ORIGIN` in backend `.env` matches frontend URL
2. Ensure backend is running before starting frontend
3. Check if API endpoints are correct in frontend `.env`

### File Upload Issues
**Problem:** Files won't upload or storage errors

**Solution:**
1. Check storage limits for your role:
   - Student: 1GB
   - Lecturer: 5GB

2. Verify file size doesn't exceed `MAX_FILE_SIZE` in `.env`

3. Ensure `uploads` directory has write permissions:
   ```bash
   # macOS/Linux
   chmod -R 755 backend/uploads
   ```

### Authentication Issues
**Problem:** Token expired or login not working

**Solution:**
1. Clear browser localStorage:
   ```javascript
   // Open developer console (F12)
   localStorage.clear()
   ```

2. Refresh page and try logging in again

3. Check JWT_SECRET in backend `.env`

## Database Management

### View MongoDB Data
```bash
# Connect to MongoDB
mongo

# Use the driven database
use driven

# View users
db.users.find()

# View files
db.files.find()

# View shared resources
db.sharedresources.find()
```

### Reset Database
```bash
# Connect to MongoDB
mongo

# Use the driven database
use driven

# Drop all collections
db.dropDatabase()
```

## API Testing

### Using cURL
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "password": "password123",
    "role": "student"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Using Postman
1. Import API collection (see API.md for endpoints)
2. Set `base_url` variable to `http://localhost:5000/api`
3. Set `token` variable after login
4. Test endpoints

## Docker Deployment (Optional)

### Create Dockerfile for Backend
```dockerfile
FROM node:16

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

### Build and Run
```bash
docker build -t driven-backend .
docker run -p 5000:5000 -e MONGODB_URI=mongodb://host.docker.internal:27017/driven driven-backend
```

## Performance Tips

1. **Increase Node.js memory** if handling large files:
   ```bash
   NODE_OPTIONS=--max-old-space-size=4096 npm start
   ```

2. **Enable compression** in production

3. **Use CDN** for frontend assets

4. **Configure MongoDB indexes** for large datasets

5. **Implement caching** with Redis

## Security Checklist

Before going to production:
- [ ] Change JWT_SECRET to a strong random string
- [ ] Update CORS_ORIGIN to your domain
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Use MongoDB Atlas instead of local MongoDB
- [ ] Configure AWS S3 for file storage
- [ ] Set up rate limiting
- [ ] Enable security headers
- [ ] Regular backups
- [ ] Monitor error logs

## Support

For issues and questions:
1. Check the troubleshooting section above
2. Review error logs in terminal
3. Check MongoDB connection
4. Verify environment variables
5. See API documentation for endpoint details

---

**Last Updated:** May 2026
**Version:** 1.0.0-beta
