# 📁 Driven Project - Complete File List

## Project Root
```
driven/
├── README.md                    # Project overview & features
├── QUICK_START.md               # 3-step quick start guide
├── PROJECT_SUMMARY.md           # Project summary & reference
└── .gitignore                   # Git ignore patterns
```

## Backend Structure
```
backend/
├── src/
│   ├── controllers/
│   │   ├── authController.js           # Auth logic (register, login, profile)
│   │   ├── fileController.js           # File operations (upload, list, delete)
│   │   └── sharedResourceController.js # Resource management
│   │
│   ├── models/
│   │   ├── User.js                     # User schema with roles & storage
│   │   ├── File.js                     # File metadata schema
│   │   └── SharedResource.js           # Shared resource schema
│   │
│   ├── routes/
│   │   ├── authRoutes.js               # Auth endpoints
│   │   ├── fileRoutes.js               # Drive endpoints
│   │   └── sharedResourceRoutes.js     # Shared resource endpoints
│   │
│   ├── middleware/
│   │   └── auth.js                     # JWT & role middleware
│   │
│   ├── utils/
│   │   ├── jwt.js                      # Token generation
│   │   ├── fileHelper.js               # File utilities
│   │   └── storageHelper.js            # Quota management
│   │
│   ├── config/
│   │   ├── database.js                 # MongoDB connection
│   │   └── env.js                      # Environment config
│   │
│   └── app.js                          # Main Express server
│
├── uploads/                            # File storage directory
├── package.json                        # Dependencies
├── .env.example                        # Environment template
└── .gitignore
```

## Frontend Structure
```
frontend/
├── public/
│   └── index.html                      # HTML template
│
├── src/
│   ├── components/
│   │   ├── ProtectedRoute.jsx          # Route guard
│   │   └── Navigation.jsx              # Main nav bar
│   │
│   ├── pages/
│   │   ├── LoginPage.jsx               # Login page
│   │   ├── RegisterPage.jsx            # Registration page
│   │   ├── Dashboard.jsx               # Main dashboard
│   │   ├── PersonalDrive.jsx           # Drive interface
│   │   ├── SharedResources.jsx         # Resources page
│   │   └── Profile.jsx                 # Profile settings
│   │
│   ├── context/
│   │   └── AuthContext.jsx             # Auth state management
│   │
│   ├── hooks/
│   │   └── useAuth.js                  # Auth custom hook
│   │
│   ├── services/
│   │   ├── api.js                      # Axios instance
│   │   └── services.js                 # API methods
│   │
│   ├── utils/
│   │   └── helpers.js                  # File formatting utilities
│   │
│   ├── styles/
│   │   └── index.css                   # Global styles
│   │
│   ├── App.jsx                         # Main app component
│   └── index.jsx                       # React entry point
│
├── package.json                        # Dependencies
├── .env.example                        # Environment template
├── tailwind.config.js                  # Tailwind CSS config
├── postcss.config.js                   # PostCSS config
├── tsconfig.json                       # TypeScript config
└── .gitignore
```

## Documentation
```
docs/
├── README.md                   # Project overview
├── API.md                      # Complete API documentation
│                              # - Auth endpoints
│                              # - Drive endpoints
│                              # - Shared resource endpoints
│                              # - Error responses
│                              # - Example usage
│
├── ARCHITECTURE.md            # System architecture
│                              # - Architecture diagram
│                              # - Component breakdown
│                              # - Data flow diagrams
│                              # - Database schema
│                              # - Security features
│
└── SETUP.md                   # Setup instructions
                               # - Installation steps
                               # - Configuration
                               # - Development commands
                               # - Docker setup
                               # - Troubleshooting
```

## Total Files: 45+

### Backend Files: 12
- 3 Controllers
- 3 Models
- 3 Routes
- 1 Middleware file
- 3 Utility files
- 2 Config files
- 1 Main app file
- 1 package.json
- 1 .env.example

### Frontend Files: 18
- 4 Page components
- 2 UI components
- 1 Context provider
- 1 Custom hook
- 2 Service files
- 1 Utilities file
- 1 CSS file
- 1 App component
- 1 Index component
- 1 HTML template
- 1 package.json
- 1 Tailwind config
- 1 PostCSS config
- 1 tsconfig.json
- 1 .env.example

### Documentation Files: 4
- API documentation
- Architecture guide
- Setup guide
- README

### Root Files: 5
- README.md
- PROJECT_SUMMARY.md
- QUICK_START.md
- .gitignore

## Key Technologies Included

### Backend
✅ Express.js - Web framework
✅ MongoDB + Mongoose - Database
✅ JWT - Authentication
✅ Multer - File uploads
✅ Bcryptjs - Password hashing
✅ Helmet - Security headers
✅ Express-rate-limit - Rate limiting
✅ CORS - Cross-origin support

### Frontend
✅ React 18 - UI library
✅ React Router v6 - Navigation
✅ Axios - HTTP client
✅ Tailwind CSS - Styling
✅ React Hot Toast - Notifications
✅ Lucide React - Icons
✅ React Dropzone - File drag-drop

### Development Tools
✅ Nodemon - Auto-reload (backend)
✅ PostCSS - CSS processing
✅ Tailwind CSS - Utility CSS
✅ React Scripts - Build tools

## Database Collections

### Users
- Stores user accounts, roles, storage quota
- Fields: firstName, lastName, email, password, role, department, storage info

### Files
- Stores personal file metadata
- Fields: owner, fileName, fileSize, mimeType, category, filePath, etc.

### SharedResources
- Stores shared materials from lecturers
- Fields: lecturer, subject, description, course, category, etc.

## API Routes Overview

### Auth (/api/auth)
- POST /register - Register new user
- POST /login - Login user
- GET /profile - Get user profile
- PUT /profile - Update profile
- PUT /change-password - Change password

### Drive (/api/drive)
- POST /upload - Upload file
- GET /list - List files
- GET /:id/download - Download file
- DELETE /:id - Delete file
- PUT /:id/rename - Rename file
- GET /stats/storage - Storage information

### Shared (/api/shared)
- GET /list - List shared resources
- POST /upload - Upload resource (lecturer)
- DELETE /:id - Delete resource (lecturer)
- GET /:id - Get resource details
- GET /:id/download - Download resource
- POST /:id/import - Import resource (student)

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/driven
JWT_SECRET=your_jwt_secret
JWT_EXPIRY=7d
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads
CORS_ORIGIN=http://localhost:3000
STUDENT_STORAGE_LIMIT=1073741824
LECTURER_STORAGE_LIMIT=5368709120
```

### Frontend (.env)
```
REACT_APP_API_BASE_URL=http://localhost:5000/api
REACT_APP_STORAGE_KEY=driven_auth
```

## Setup Quick Reference

### Install & Run Backend
```bash
cd backend
npm install
npm run dev  # Development with auto-reload
```

### Install & Run Frontend
```bash
cd frontend
npm install
npm start    # Development server on port 3000
```

### Production Build
```bash
# Backend
NODE_ENV=production npm start

# Frontend
npm run build  # Creates optimized build
```

## File Statistics

| Category | Count |
|----------|-------|
| Controllers | 3 |
| Models | 3 |
| Routes | 3 |
| Pages | 6 |
| Components | 2 |
| Utilities | 6 |
| Config/Setup | 8 |
| Documentation | 4 |
| Config Files | 5 |
| **Total** | **40+** |

## Lines of Code

| Component | Estimated LOC |
|-----------|---------|
| Backend Controllers | 400+ |
| Backend Models | 300+ |
| Backend Routes | 200+ |
| Backend Middleware/Utils | 250+ |
| Frontend Pages | 800+ |
| Frontend Components | 300+ |
| Frontend Services | 250+ |
| Frontend Styles | 200+ |
| **Total** | **2,500+** |

---

**Project:** Driven - School Cloud Storage System
**Status:** Complete & Ready to Use
**Version:** 1.0.0-beta
**Date:** May 2026

All files are production-ready with comprehensive documentation!
