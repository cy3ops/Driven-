# Driven - System Architecture

## Overview
Driven is a cloud storage system designed for educational institutions. It allows students and lecturers to manage files securely with role-based access control.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Frontend)                 │
│  React Application - Browser-based UI for all users          │
└────────────────────────────┬────────────────────────────────┘
                             │ HTTP/REST API
┌────────────────────────────▼────────────────────────────────┐
│                    API GATEWAY (Backend)                     │
│          Express.js Server on Port 5000                      │
├─────────────────────────────────────────────────────────────┤
│ Routes:                                                       │
│  • /api/auth - Authentication endpoints                      │
│  • /api/drive - Personal file management                     │
│  • /api/shared - Shared resources management                 │
└────────────────────────────┬────────────────────────────────┘
                             │ Queries/Updates
┌────────────────────────────▼────────────────────────────────┐
│                    DATABASE LAYER                            │
│           MongoDB - NoSQL Document Database                  │
├─────────────────────────────────────────────────────────────┤
│ Collections:                                                  │
│  • Users - User accounts and profiles                        │
│  • Files - Personal drive files                              │
│  • SharedResources - Lecturer-uploaded resources             │
└─────────────────────────────────────────────────────────────┘
                             │ File I/O
┌────────────────────────────▼────────────────────────────────┐
│                  FILE STORAGE LAYER                          │
│  • Local File System (Development)                           │
│  • AWS S3 (Production)                                       │
└─────────────────────────────────────────────────────────────┘
```

## Component Architecture

### Backend Components

#### 1. Controllers
- **authController** - User authentication and profile management
- **fileController** - Personal drive file operations
- **sharedResourceController** - Shared resource management

#### 2. Models
- **User** - User document with roles and storage quota
- **File** - Personal file metadata and versioning
- **SharedResource** - Shared resource metadata

#### 3. Middleware
- **authMiddleware** - JWT token verification
- **roleMiddleware** - Role-based access control

#### 4. Services/Utils
- **jwt.js** - Token generation and verification
- **fileHelper.js** - File operations (upload, delete, categorize)
- **storageHelper.js** - Storage quota management

#### 5. Routes
- **authRoutes** - Authentication endpoints
- **fileRoutes** - Personal drive API
- **sharedResourceRoutes** - Shared resources API

### Frontend Components

#### 1. Pages
- **LoginPage** - User authentication
- **RegisterPage** - User registration with role selection
- **Dashboard** - Main user dashboard with statistics
- **PersonalDrive** - File management interface
- **SharedResources** - Browse and import resources
- **Profile** - User profile and settings

#### 2. Components
- **ProtectedRoute** - Route guard for authenticated users
- **Navigation** - Main navigation bar

#### 3. Context/Hooks
- **AuthContext** - Global authentication state
- **useAuth** - Custom hook for auth operations

#### 4. Services
- **api.js** - Axios instance with interceptors
- **services.js** - API service functions

#### 5. Utils
- **helpers.js** - File formatting and utilities

## Data Flow

### File Upload Flow
```
1. User selects file in PersonalDrive page
2. File sent to backend via POST /api/drive/upload
3. Backend validates file size against user quota
4. File saved to storage layer
5. File metadata saved to MongoDB
6. User storage quota updated
7. Response sent back to frontend
8. Frontend updates UI with new file
```

### Resource Import Flow
```
1. Student browses shared resources
2. Clicks import on a resource
3. POST request to /api/shared/:resourceId/import
4. Backend copies file from shared storage to student's storage
5. New File record created in student's personal drive
6. Student storage quota updated
7. Resource marked as imported by this student
8. Success response sent to frontend
```

### Authentication Flow
```
1. User enters credentials on LoginPage
2. POST /api/auth/login with email and password
3. Backend validates credentials against User collection
4. JWT token generated
5. Token and user data sent to frontend
6. Frontend stores token in localStorage
7. Token added to Authorization header for all requests
8. Routes checked via ProtectedRoute component
```

## Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  role: String ("student" | "lecturer" | "admin"),
  department: String,
  storageUsed: Number,
  storageLimit: Number,
  isActive: Boolean,
  profilePicture: String (optional),
  bio: String (optional),
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date
}
```

### File Collection
```javascript
{
  _id: ObjectId,
  owner: ObjectId (User reference),
  fileName: String,
  originalName: String,
  fileSize: Number,
  mimeType: String,
  category: String,
  filePath: String,
  isShared: Boolean,
  isPublic: Boolean,
  downloads: Number,
  versions: Array,
  createdAt: Date,
  updatedAt: Date,
  isDeleted: Boolean
}
```

### SharedResource Collection
```javascript
{
  _id: ObjectId,
  lecturer: ObjectId (User reference),
  fileName: String,
  originalName: String,
  fileSize: Number,
  mimeType: String,
  filePath: String,
  subject: String,
  description: String,
  category: String,
  course: String,
  downloads: Number,
  importedBy: Array[
    {
      userId: ObjectId,
      importedAt: Date
    }
  ],
  createdAt: Date,
  updatedAt: Date
}
```

## Security Architecture

### Authentication
- JWT (JSON Web Tokens) for stateless authentication
- Tokens expire after 7 days
- Refresh tokens available for extension

### Authorization
- Role-based access control (RBAC)
- Middleware checks user role before operations
- Lecturers can only delete their own uploads
- Students can only access their own files

### File Security
- File path stored in database, actual file in secure storage
- Users cannot access files directly via URL
- All downloads logged and tracked
- File size limits enforced

### Data Protection
- Passwords hashed with bcrypt
- Sensitive data excluded from responses
- CORS enabled only for frontend origin
- Rate limiting on API endpoints

## Storage Architecture

### Development
- Files stored in local file system at `/backend/uploads`
- Direct access via filesystem

### Production
- Files stored in AWS S3
- Bucket-level access controls
- Server generates pre-signed URLs for downloads
- Automatic cleanup of orphaned files

## Scalability Considerations

### Current Limitations
- Single server deployment
- Local/single-region storage
- No caching layer

### Future Improvements
- Load balancing with multiple server instances
- CDN for file downloads
- Redis caching layer
- Database replication
- S3 with multiple regions
- Microservices architecture
- GraphQL API
- Real-time updates with WebSockets

## Performance Optimization

### Frontend
- Code splitting and lazy loading
- Image optimization
- CSS minification
- Local state management

### Backend
- Database indexing on frequently queried fields
- Query optimization
- File streaming for downloads
- Rate limiting to prevent abuse

### Deployment
- Gzip compression
- HTTPS only
- Security headers
- Environment-based configuration
