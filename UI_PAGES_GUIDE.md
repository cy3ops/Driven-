# 🖼️ Driven - UI Pages & Features Guide

## Page Overview

### 1. 📝 Login Page
**Route:** `/login`
**Status:** Public (no auth required)

**Features:**
- Email input field
- Password input field
- Login button
- "Sign up" link for new users
- Gradient background design
- Error toast notifications

**What Happens:**
1. User enters email and password
2. Clicks "Log In"
3. Credentials sent to backend
4. JWT token received
5. Redirected to Dashboard

---

### 2. 📋 Register Page
**Route:** `/register`
**Status:** Public (no auth required)

**Features:**
- First name input
- Last name input
- Email input
- Role selector (Student/Lecturer)
- Department input
- Password input
- Confirm password input
- Sign up button
- "Log in" link for existing users
- Input validation

**What Happens:**
1. User fills in registration form
2. Selects role (Student or Lecturer)
3. Clicks "Sign Up"
4. New user created in database
5. Auto-login with JWT token
6. Redirected to Dashboard

---

### 3. 🏠 Dashboard
**Route:** `/` (home)
**Status:** Protected (requires authentication)

**Features:**
- Welcome greeting with user name
- Quick stats cards:
  - Storage Used
  - Total Files
  - Available Storage
- Quick action buttons:
  - Go to Personal Drive
  - Browse Shared Resources
- Sidebar navigation
- User profile display
- Logout button

**Sections:**
```
┌─────────────────────────────────────┐
│         DASHBOARD                    │
├─────────────────────────────────────┤
│ Welcome, [Name]!                    │
│                                     │
│ ┌──────────┐ ┌──────────┐ ┌──────┐ │
│ │ Storage  │ │ Files    │ │ Space│ │
│ │ 0 GB     │ │ 0        │ │ 1 GB │ │
│ └──────────┘ └──────────┘ └──────┘ │
│                                     │
│ [📁 Go to Drive] [📚 Browse Resources]
│                                     │
└─────────────────────────────────────┘
```

---

### 4. ☁️ Personal Drive
**Route:** `/drive`
**Status:** Protected (requires authentication)

**Features:**
- **File Upload Zone:**
  - Drag & drop area
  - Click to select files
  - Progress indicator
  - File size validation

- **Search Bar:**
  - Search by filename
  - Real-time filtering
  - Category filter (optional)

- **Files Table:**
  - File name with icon
  - File size
  - Upload date
  - Action buttons (Download, Delete)

- **Storage Stats:**
  - Visual progress bar
  - Used / Total storage
  - Percentage displayed

**User Actions:**
1. **Upload:** Drag files or click to browse
2. **Search:** Type filename to filter
3. **Download:** Click download icon
4. **Delete:** Click delete icon with confirmation

**Layout:**
```
┌──────────────────────────────┐
│ Personal Drive               │
├──────────────────────────────┤
│                              │
│ [Storage Progress Bar]       │
│                              │
│ ┌────────────────────────────┐
│ │ Drag files here or click   │ (Upload Zone)
│ └────────────────────────────┘
│                              │
│ 🔍 [Search files...]         │
│                              │
│ File List Table              │
│ ├─ file1.pdf    5.2MB ↓ 🗑 │
│ ├─ image.jpg    2.1MB ↓ 🗑 │
│ └─ document.doc 1.8MB ↓ 🗑 │
│                              │
└──────────────────────────────┘
```

---

### 5. 📚 Shared Resources
**Route:** `/shared-resources`
**Status:** Protected (requires authentication)

**Features (For Students):**
- **Browse Resources:**
  - Resource cards with details
  - Subject and description
  - File size and category
  - Upload date

- **Search & Filter:**
  - Search by subject
  - Filter by category
  - Filter by course

- **Actions:**
  - Download resource
  - Import to personal drive (one-click copy)

**Features (For Lecturers):**
- **Upload Button:**
  - Upload new resource form
  - Subject field (required)
  - Description field (required)
  - Course field (optional)
  - Category dropdown
  - File selector

- **Manage Resources:**
  - Download own uploads
  - Delete own uploads
  - View download count
  - See who imported

**Layout:**
```
┌──────────────────────────────────┐
│ Shared Resources                 │
│ [Upload Resource] (Lecturer)     │
├──────────────────────────────────┤
│                                  │
│ 🔍 [Search resources...]         │
│                                  │
│ ┌────────────────────────────┐   │
│ │ Calculus Lecture 1         │   │
│ │ Intro to differential eq...│   │
│ │ 5.2MB | lecture | 2 days ago│   │
│ │ [↓] [Import/Delete]       │   │
│ └────────────────────────────┘   │
│                                  │
│ ┌────────────────────────────┐   │
│ │ Physics Lab Report         │   │
│ │ Lab safety procedures...   │   │
│ │ 2.1MB | reading | 5 days ago│  │
│ │ [↓] [Import/Delete]       │   │
│ └────────────────────────────┘   │
│                                  │
└──────────────────────────────────┘
```

---

### 6. 👤 Profile
**Route:** `/profile`
**Status:** Protected (requires authentication)

**Features:**

#### Profile Information Section
- **Display Mode:**
  - Full Name (read-only)
  - Email (read-only)
  - Role (read-only)
  - Department (editable)
  - Bio (editable)
  - Edit button

- **Edit Mode:**
  - First Name input
  - Last Name input
  - Department input
  - Bio textarea
  - Save button
  - Cancel button

#### Change Password Section
- Current Password input
- New Password input
- Confirm Password input
- Change Password button
- Success/error notification

#### Session Management
- Logout button
- Styling to indicate important action

**Layout:**
```
┌──────────────────────────────┐
│ Profile Settings             │
│                              │
│ Profile Information [Edit]   │
│ ├─ Full Name: John Doe       │
│ ├─ Email: john@school.edu    │
│ ├─ Role: Student             │
│ ├─ Department: CS            │
│ └─ Bio: (bio text...)        │
│                              │
│ Change Password              │
│ ├─ Current Password: [____]  │
│ ├─ New Password: [____]      │
│ ├─ Confirm Password: [____]  │
│ └─ [Change Password]         │
│                              │
│ Session                      │
│ └─ [🚪 Logout]              │
│                              │
└──────────────────────────────┘
```

---

## Navigation Bar (All Pages)

**Location:** Top of every page
**Status:** Always visible when authenticated

**Components:**
- **Logo:** "Driven" text (clickable, goes to home)
- **Menu Items:**
  - 🏠 Dashboard
  - ☁️ Personal Drive
  - 📚 Shared Resources
  - 👤 Profile
- **User Info:** Name and role
- **Logout:** Quick logout button

**Mobile Responsive:**
- Menu items collapse to icons on small screens
- Icon-only labels on mobile
- Hamburger menu on very small screens

---

## UI Features Across All Pages

### Authentication Flow
```
Login/Register → Validate → Create JWT → Store Token → Dashboard
```

### Protected Routes
- Any route starting with `/` requires auth
- If no token: redirect to `/login`
- Token stored in localStorage
- Auto-logout on token expiration

### Toast Notifications
- **Success:** Green toast (top-right)
  - File uploaded successfully
  - Profile updated
  - Resource imported

- **Error:** Red toast (top-right)
  - Login failed
  - Upload error
  - Storage exceeded

- **Info:** Blue toast (top-right)
  - Loading messages
  - Informational alerts

### Form Validation
- **Client-side:**
  - Required field checking
  - Email format validation
  - Password confirmation
  - File type validation

- **Server-side:**
  - All inputs re-validated
  - File size checks
  - Storage quota verification
  - SQL injection prevention

---

## Color Scheme

### Primary Colors
- **Primary:** #6366f1 (Indigo)
- **Dark:** #4f46e5 (Dark Indigo)
- **Light:** #818cf8 (Light Indigo)

### UI Colors
- **Success:** #10b981 (Green)
- **Warning:** #f59e0b (Amber)
- **Danger:** #ef4444 (Red)
- **Info:** #3b82f6 (Blue)

### Background
- **Page:** #f9fafb (Very Light Gray)
- **Card:** #ffffff (White)
- **Hover:** #f3f4f6 (Light Gray)

---

## Responsive Design

### Breakpoints
- **Mobile:** < 640px
  - Single column layouts
  - Icon-only navigation
  - Full-width inputs

- **Tablet:** 640px - 1024px
  - Two column layouts
  - Mixed navigation
  - Standard inputs

- **Desktop:** > 1024px
  - Multi-column layouts
  - Full navigation
  - Optimal spacing

---

## User Interactions

### Upload File
1. User navigates to Personal Drive
2. Drags file to upload zone OR clicks to browse
3. File selected and validated
4. Upload begins with progress bar
5. Success message displayed
6. File appears in list
7. Storage stats updated

### Share Resource (Lecturer)
1. Click "Upload Resource" button
2. Fill in form (subject, description, etc.)
3. Select file
4. Click "Upload"
5. Confirmation message
6. Appears in Shared Resources

### Import Resource (Student)
1. Browse Shared Resources
2. Find desired resource
3. Click "Import" button
4. File copied to personal drive
5. Success notification
6. Appears in Personal Drive
7. Storage updated

---

## Empty States

### No Files
```
┌──────────────────────────┐
│                          │
│      📁 No files         │
│   uploaded yet           │
│                          │
│  Drag files here or      │
│  click to upload         │
│                          │
└──────────────────────────┘
```

### No Resources
```
┌──────────────────────────┐
│                          │
│   📚 No resources        │
│      available           │
│                          │
│   Check back soon!       │
│                          │
└──────────────────────────┘
```

---

## Accessibility Features

✅ Semantic HTML
✅ ARIA labels
✅ Keyboard navigation
✅ Color contrast (WCAG AA)
✅ Focus indicators
✅ Error messages associated with fields
✅ Loading states clearly indicated
✅ Alt text for icons

---

## Performance Optimizations

✅ Code splitting
✅ Lazy loading routes
✅ Image optimization
✅ CSS minification
✅ Bundle size monitoring
✅ Caching strategies
✅ Debounced search
✅ Optimistic UI updates

---

## Browser Support

✅ Chrome (latest)
✅ Firefox (latest)
✅ Safari (latest)
✅ Edge (latest)
✅ Mobile browsers (iOS Safari, Chrome Mobile)

---

**UI/UX Guide Complete!**

All pages are modern, responsive, and user-friendly with comprehensive features for both students and lecturers.
