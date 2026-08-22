# API Documentation & Endpoint Specification
**Version:** 1.0.0  
**Base URL:** `/api/v1`  
**Protocol:** HTTPS / JSON REST

---

## 1. Global Response Envelopes

### 1.1 Success Response (`200 OK`, `201 Created`)
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation completed successfully",
  "data": {},
  "meta": {
    "timestamp": "2026-08-20T02:30:00Z",
    "requestId": "req-98af3801"
  }
}
```

### 1.2 Error Response (`400`, `401`, `403`, `404`, `500`)
```json
{
  "success": false,
  "statusCode": 401,
  "error": {
    "code": "UNAUTHORIZED_ACCESS",
    "message": "Invalid credentials or session expired",
    "details": []
  },
  "meta": {
    "timestamp": "2026-08-20T02:30:00Z",
    "requestId": "req-98af3801"
  }
}
```

---

## 2. Core API Modules & Routes Blueprint

### 2.1 Authentication & Profile (`/api/v1/auth`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/auth/login` | Authenticate with email/password, returns JWT & Refresh token | Public |
| `POST` | `/auth/refresh` | Exchange refresh token for new access token | Public |
| `POST` | `/auth/logout` | Invalidate current session token | Authenticated |
| `GET` | `/auth/me` | Fetch authenticated user profile & accessible wards | Authenticated |
| `PUT` | `/auth/profile` | Update profile details / avatar upload | Authenticated |

### 2.2 Academic Classes & Roster (`/api/v1/classes`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/classes` | List all classes & sections | Admin, Teacher |
| `POST` | `/classes` | Create new class section | Admin |
| `GET` | `/classes/:id/students` | Get list of students in class | Admin, Teacher |
| `POST` | `/classes/:id/assign-teacher` | Assign subject teacher to class | Admin |

### 2.3 Digital Diary & Homework (`/api/v1/diary`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/diary` | Fetch diary entries (filtered by class, date, student) | All Roles |
| `POST` | `/diary` | Create daily diary entry / homework item | Teacher, Admin |
| `GET` | `/diary/:id` | Get specific homework item with attachments | All Roles |
| `PUT` | `/diary/:id` | Edit homework entry | Author Teacher, Admin |
| `DELETE` | `/diary/:id` | Remove homework entry | Author Teacher, Admin |

### 2.4 Attendance (`/api/v1/attendance`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/attendance/class/:classId` | Get class attendance for date | Teacher, Admin |
| `POST` | `/attendance/mark-batch` | Submit roll-call attendance | Teacher, Admin |
| `GET` | `/attendance/student/:studentId` | Get student attendance history | Parent, Student, Teacher |
| `POST` | `/attendance/leave-request` | Submit student leave request | Parent |

### 2.5 Circulars & Notices (`/api/v1/circulars`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/circulars` | Fetch active school circulars | All Roles |
| `POST` | `/circulars` | Publish new circular with attachment | Admin |
| `GET` | `/circulars/:id` | Get full circular details | All Roles |

### 2.6 Media & File Uploads (`/api/v1/uploads`)
| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/uploads/assignment` | Upload homework attachment file | Teacher, Student |
| `POST` | `/uploads/avatar` | Upload profile image | Authenticated |
| `POST` | `/uploads/circular` | Upload official circular document | Admin |
