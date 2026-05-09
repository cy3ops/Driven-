# Driven - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
- **POST** `/auth/register`
- **Body:**
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "student",
    "department": "Computer Science"
  }
  ```
- **Response:** User object, JWT token, refresh token

### Login
- **POST** `/auth/login`
- **Body:**
  ```json
  {
    "email": "john@example.com",
    "password": "password123"
  }
  ```
- **Response:** User object, JWT token, refresh token

### Get Profile
- **GET** `/auth/profile` (Protected)
- **Response:** User profile object

### Update Profile
- **PUT** `/auth/profile` (Protected)
- **Body:**
  ```json
  {
    "firstName": "John",
    "lastName": "Doe",
    "bio": "User bio",
    "department": "Computer Science"
  }
  ```

### Change Password
- **PUT** `/auth/change-password` (Protected)
- **Body:**
  ```json
  {
    "currentPassword": "oldpassword",
    "newPassword": "newpassword"
  }
  ```

---

## Personal Drive Endpoints

### Upload File
- **POST** `/drive/upload` (Protected)
- **Content-Type:** multipart/form-data
- **Body:** Form data with `file` field
- **Response:** File object with ID, name, size, upload time

### List Files
- **GET** `/drive/list` (Protected)
- **Query Parameters:**
  - `category`: Filter by category (document, image, video, audio, archive)
  - `search`: Search by filename
  - `sortBy`: Sort order (default: -createdAt)
  - `limit`: Items per page (default: 20)
  - `page`: Page number (default: 1)
- **Response:** Array of files with pagination

### Download File
- **GET** `/drive/:fileId/download` (Protected)
- **Response:** File blob (binary)

### Delete File
- **DELETE** `/drive/:fileId` (Protected)
- **Response:** Success message

### Rename File
- **PUT** `/drive/:fileId/rename` (Protected)
- **Body:**
  ```json
  {
    "newName": "new-filename.pdf"
  }
  ```

### Share File
- **POST** `/drive/:fileId/share` (Protected)
- **Body:**
  ```json
  {
    "shareWith": "userId",
    "accessLevel": "view"
  }
  ```

### Get Storage Stats
- **GET** `/drive/stats/storage` (Protected)
- **Response:**
  ```json
  {
    "used": 524288000,
    "limit": 1073741824,
    "available": 549453824,
    "percentageUsed": 49
  }
  ```

---

## Shared Resources Endpoints

### List Resources
- **GET** `/shared/list`
- **Query Parameters:**
  - `category`: Filter by category (lecture, assignment, reading, resource)
  - `course`: Filter by course
  - `search`: Search by subject/description
  - `sortBy`: Sort order
  - `limit`: Items per page
  - `page`: Page number
- **Response:** Array of shared resources

### Get Resource Details
- **GET** `/shared/:resourceId`
- **Response:** Detailed resource object

### Download Resource
- **GET** `/shared/:resourceId/download`
- **Response:** File blob

### Upload Resource (Lecturer Only)
- **POST** `/shared/upload` (Protected, Lecturer)
- **Content-Type:** multipart/form-data
- **Body:**
  ```
  file: <binary>
  subject: "Calculus Lecture 1"
  description: "Introduction to differential equations"
  course: "MATH101"
  category: "lecture"
  ```
- **Response:** Resource object

### Import Resource (Student)
- **POST** `/shared/:resourceId/import` (Protected, Student)
- **Response:** File created in student's drive

### Delete Resource (Lecturer Only)
- **DELETE** `/shared/:resourceId` (Protected, Lecturer)
- **Response:** Success message

---

## Error Responses

### 400 Bad Request
```json
{
  "message": "All fields are required"
}
```

### 401 Unauthorized
```json
{
  "message": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "message": "Only lecturers can upload shared resources"
}
```

### 404 Not Found
```json
{
  "message": "File not found"
}
```

### 413 Payload Too Large
```json
{
  "message": "Storage limit exceeded"
}
```

### 500 Internal Server Error
```json
{
  "message": "Error uploading file",
  "error": "Details here"
}
```

---

## File Categories
- `document` - PDF, Word, Office files
- `image` - JPG, PNG, GIF, WebP
- `video` - MP4, AVI, MOV
- `audio` - MP3, WAV, AAC
- `archive` - ZIP, RAR, 7Z
- `other` - Other file types

## User Roles
- `student` - Limited to 1GB storage, can import resources
- `lecturer` - Limited to 5GB storage, can upload shared resources
- `admin` - Administrative access (future)

## Storage Limits
- **Student:** 1GB (1073741824 bytes)
- **Lecturer:** 5GB (5368709120 bytes)

---

## Example Usage

### Register as Student
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Alice",
    "lastName": "Student",
    "email": "alice@school.edu",
    "password": "secure123",
    "role": "student",
    "department": "Computer Science"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@school.edu",
    "password": "secure123"
  }'
```

### Upload File
```bash
curl -X POST http://localhost:5000/api/drive/upload \
  -H "Authorization: Bearer <token>" \
  -F "file=@document.pdf"
```

### List Files
```bash
curl -X GET "http://localhost:5000/api/drive/list?limit=10&page=1" \
  -H "Authorization: Bearer <token>"
```
