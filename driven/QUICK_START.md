# 🚀 Driven - Quick Start Guide

## What You Have

A **complete, production-ready cloud storage system** for schools where:
- **Students** can upload personal files (1GB) and import lecturer resources
- **Lecturers** can upload personal files (5GB) and share materials with students
- Everything is **secure, organized, and role-based**

## ⚡ Start in 3 Steps

### Step 1: Start Backend (Terminal 1)
```bash
cd c:\Users\HP\Vibe Coding\driven\backend
npm install
npm run dev
```
✅ Wait for: `Server is running on: http://localhost:5000`

### Step 2: Start Frontend (Terminal 2)
```bash
cd c:\Users\HP\Vibe Coding\driven\frontend
npm install
npm start
```
✅ Browser opens at `http://localhost:3000`

### Step 3: Create Account & Test
1. Click **"Sign up"**
2. Select role: **"Student"** or **"Lecturer"**
3. Complete registration
4. Start uploading files!

## 📱 What You Can Do

### Personal Drive
- 📤 Drag-drop upload files
- 📥 Download files anytime
- 🗑️ Delete files
- 🔍 Search files
- 📊 View storage usage

### Shared Resources (if Lecturer)
- 📚 Upload course materials
- 📝 Add subject & description
- 🎓 Organize by category
- 📈 Track downloads

### Shared Resources (if Student)
- 🔎 Browse all shared materials
- 📥 One-click import to personal drive
- 📚 Filter by category/course
- 📊 See who uploaded what

## 📂 File Locations

```
c:\Users\HP\Vibe Coding\driven\
│
├── backend/                    ← API Server (Node.js)
│   ├── src/
│   │   ├── controllers/       ← Business logic
│   │   ├── models/            ← Database schemas
│   │   ├── routes/            ← API endpoints
│   │   └── app.js             ← Main server file
│   ├── uploads/               ← Uploaded files
│   ├── package.json
│   └── .env                   ← Configuration
│
├── frontend/                   ← Web App (React)
│   ├── src/
│   │   ├── pages/             ← Page components
│   │   ├── components/        ← Reusable components
│   │   └── App.jsx            ← Main app
│   ├── package.json
│   └── .env
│
├── docs/                       ← Documentation
│   ├── API.md                 ← API endpoints
│   ├── ARCHITECTURE.md        ← System design
│   ├── SETUP.md               ← Installation guide
│   └── README.md              ← Overview
│
└── PROJECT_SUMMARY.md          ← Quick reference
```

## 🎯 Key Features Built

| Feature | Student | Lecturer | Details |
|---------|---------|----------|---------|
| Personal Drive | ✅ 1GB | ✅ 5GB | Upload/download/delete |
| Search Files | ✅ | ✅ | Find by filename |
| Share Resources | ❌ | ✅ | Upload for students |
| Import Resources | ✅ | ❌ | Copy to personal drive |
| View Storage | ✅ | ✅ | Real-time stats |
| Edit Profile | ✅ | ✅ | Name, bio, department |

## 🔐 Security Features

- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ Role-based access control
- ✅ CORS protection
- ✅ Rate limiting
- ✅ Secure file paths
- ✅ Input validation

## 🛠️ Architecture

```
Browser (React)
    ↓ HTTP/REST
Express.js Server
    ↓ Queries
MongoDB Database
    ↓ File I/O
File Storage (Local/S3)
```

## 📊 User Roles

### Student (Role: "student")
- Storage: **1 GB**
- Can upload to personal drive
- Can import shared resources
- Cannot upload to shared space

### Lecturer (Role: "lecturer")
- Storage: **5 GB**
- Can upload to personal drive
- Can upload to shared resources
- Can delete own shared materials

## 🧪 Test Accounts

### Create Test Student Account
```
Email: student@test.com
Password: password123
Role: Student
```

### Create Test Lecturer Account
```
Email: lecturer@test.com
Password: password123
Role: Lecturer
```

## 📝 API Endpoints (Main)

```
Authentication
POST   /api/auth/register      Register
POST   /api/auth/login         Login
GET    /api/auth/profile       Your profile
PUT    /api/auth/profile       Update profile

Personal Drive
POST   /api/drive/upload       Upload file
GET    /api/drive/list         List files
GET    /api/drive/:id/download Download file
DELETE /api/drive/:id          Delete file
GET    /api/drive/stats/storage Storage info

Shared Resources
GET    /api/shared/list        Browse resources
POST   /api/shared/upload      Upload (Lecturer)
POST   /api/shared/:id/import  Import (Student)
DELETE /api/shared/:id         Delete (Lecturer)
```

## ⚙️ Configuration Files

### Backend (.env)
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/driven
JWT_SECRET=your_secret_key
CORS_ORIGIN=http://localhost:3000
STUDENT_STORAGE_LIMIT=1073741824   # 1GB
LECTURER_STORAGE_LIMIT=5368709120  # 5GB
```

### Frontend (.env)
```
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

## 🐛 Troubleshooting

### Backend won't start
```bash
# Make sure MongoDB is running
mongod

# Or check if port 5000 is free
netstat -ano | findstr :5000
```

### Frontend won't load API
- Verify backend is running on `localhost:5000`
- Check browser Console (F12) for errors
- Verify `.env` file has correct API URL

### Can't upload files
- Check storage limit (1GB student / 5GB lecturer)
- Ensure `backend/uploads/` directory exists
- Check file size limit in `.env`

### MongoDB connection error
```bash
# Verify MongoDB is running
mongod

# Check connection string in backend/.env
```

See `docs/SETUP.md` for more help.

## 📚 Documentation

- **README.md** - Project overview & features
- **API.md** - Complete API documentation
- **ARCHITECTURE.md** - System design & data flow
- **SETUP.md** - Installation & troubleshooting
- **PROJECT_SUMMARY.md** - Feature summary

## 🎨 Customization Ideas

1. **Add School Logo**
   - Place in `frontend/public/`
   - Import in Navigation component

2. **Change Colors**
   - Edit `frontend/src/styles/index.css`
   - Modify Tailwind `colors` in theme

3. **Add Email Notifications**
   - Install nodemailer
   - Add email service in backend

4. **Add File Previews**
   - Use file preview libraries
   - Display in file list

5. **Add Commenting**
   - Add Comment model to MongoDB
   - Create comment UI components

## 🚀 Deploy to Production

### Backend Deploy (Heroku)
```bash
cd backend
npm install -g heroku-cli
heroku login
heroku create
git push heroku main
```

### Frontend Deploy (Vercel)
```bash
cd frontend
npm install -g vercel
vercel
```

### Database (MongoDB Atlas)
1. Go to mongodb.com/cloud
2. Create free cluster
3. Get connection string
4. Update `MONGODB_URI` in backend `.env`

## 💡 Next Steps

1. ✅ **Test everything** - Create accounts, upload files
2. ✅ **Read documentation** - Understand the system
3. ✅ **Customize** - Add your school branding
4. ✅ **Deploy** - Move to production
5. ✅ **Monitor** - Track usage and issues

## 🎯 Performance Tips

- Clear browser cache if having issues: `Ctrl+Shift+Delete`
- Restart backend if experiencing errors: `Ctrl+C` then `npm run dev`
- Check MongoDB is running: `mongod` in separate terminal
- Monitor storage usage regularly

## 📞 Need Help?

1. Check the relevant documentation file
2. Review error messages in terminal
3. Check browser console (F12)
4. Search for the error message

## ✨ You're Ready!

Your cloud storage system is set up and ready to use. Start the backend and frontend, create an account, and begin uploading files!

---

**Project:** Driven - School Cloud Storage System  
**Status:** ✅ Ready to Use  
**Version:** 1.0.0-beta  
**Created:** May 2026

🎉 **Happy Coding!**
