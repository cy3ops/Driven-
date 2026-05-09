# Driven - School Cloud Storage System

A comprehensive cloud storage platform designed for schools, enabling students and lecturers to securely manage and share documents, images, and files.

## 📋 Project Overview

**Driven** is a modern cloud storage application that facilitates seamless file management in educational settings with three main components:

### Key Features

1. **Personal Drives (Students & Lecturers)**
   - Individual cloud storage space for personal documents
   - File upload, download, and organization capabilities
   - File versioning and metadata tracking
   - Secure access control

2. **Shared Resources (Lecturer Hub)**
   - Lecturers upload files/documents to a shared space
   - Students browse and access shared resources
   - One-click import to personal drive
   - Resource discovery and categorization

3. **File Management**
   - Support for documents, images, videos, and various file types
   - Real-time file synchronization
   - Bandwidth-efficient uploads/downloads
   - File search and filtering

## 👥 User Roles

### Student
- Personal drive access
- Upload/download personal files
- Browse lecturer resources
- Import shared files to personal drive
- Limited storage quota

### Lecturer
- Personal drive access
- Shared resource management
- Upload materials for students
- Monitor resource access
- Higher storage quota

### Admin
- System management
- User management
- Storage monitoring
- Compliance and reporting

## 🏗️ Project Structure

```
driven/
├── backend/              # Node.js/Express API server
│   ├── src/
│   │   ├── controllers/  # Request handlers
│   │   ├── models/       # Database schemas
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Express middleware
│   │   ├── utils/        # Utility functions
│   │   ├── config/       # Configuration files
│   │   └── app.js        # Express app setup
│   ├── package.json
│   └── .env.example
│
├── frontend/             # React frontend
│   ├── src/
│   │   ├── components/   # Reusable React components
│   │   ├── pages/        # Page components
│   │   ├── context/      # React Context API
│   │   ├── hooks/        # Custom hooks
│   │   ├── services/     # API services
│   │   ├── utils/        # Utility functions
│   │   └── App.jsx
│   ├── package.json
│   └── .env.example
│
├── docs/                 # Documentation
│   ├── API.md           # API documentation
│   ├── ARCHITECTURE.md  # System architecture
│   └── SETUP.md         # Setup instructions
│
└── README.md
```

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **File Storage:** AWS S3 / Local Storage
- **Validation:** Joi / express-validator
- **File Upload:** Multer

### Frontend
- **Library:** React 18
- **State Management:** Context API / Redux (optional)
- **UI Framework:** Tailwind CSS / Material-UI
- **HTTP Client:** Axios
- **Routing:** React Router v6
- **File Upload:** React Drop Zone

### Infrastructure
- **Database:** MongoDB Atlas (or local MongoDB)
- **Cloud Storage:** AWS S3 or similar
- **Hosting:** Heroku, AWS, or DigitalOcean
- **Authentication:** JWT / OAuth2.0

## 🚀 Getting Started

### Prerequisites
- Node.js v16+
- MongoDB v4.4+
- npm or yarn
- AWS S3 account (optional, for production)

### Quick Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd driven
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your configuration
   npm run dev
   ```

3. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   cp .env.example .env
   npm start
   ```

## 📚 Core Features Implementation

### Phase 1: MVP
- [x] User authentication (Student/Lecturer)
- [x] Personal drive CRUD operations
- [x] File upload/download
- [x] Shared resources space
- [x] Import to personal drive

### Phase 2: Enhancement
- [ ] Advanced search and filtering
- [ ] File sharing with specific users
- [ ] File versioning
- [ ] Activity logs
- [ ] Storage quota management

### Phase 3: Advanced
- [ ] Real-time collaboration
- [ ] Comments and annotations
- [ ] Mobile app
- [ ] Integration with learning management systems

## 📖 API Endpoints (Overview)

```
Authentication
POST   /api/auth/register      - Register user
POST   /api/auth/login         - Login user
POST   /api/auth/logout        - Logout user
GET    /api/auth/profile       - Get user profile

Personal Drive
GET    /api/drive              - List personal files
POST   /api/drive/upload       - Upload file
GET    /api/drive/:fileId      - Download file
DELETE /api/drive/:fileId      - Delete file
PUT    /api/drive/:fileId      - Rename/update file

Shared Resources (Lecturers)
GET    /api/shared             - List shared resources
POST   /api/shared/upload      - Upload to shared space
DELETE /api/shared/:resourceId - Remove shared resource

Imports
POST   /api/import/:resourceId - Import resource to personal drive
```

## 🔐 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- File encryption at rest
- Secure file upload validation
- Rate limiting
- CORS protection
- Input validation and sanitization

## 📝 License

This project is licensed under MIT License.

## 👨‍💻 Contributing

Contributions are welcome! Please follow the contribution guidelines.

## 📞 Support

For issues and support, please create an issue on GitHub or contact the development team.

---

**Last Updated:** May 2026
**Version:** 1.0.0-beta
