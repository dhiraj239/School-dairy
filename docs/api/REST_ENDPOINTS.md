# API Documentation - REST Endpoints Specification

## Base URL: `/api/v1`

### Endpoints Summary
- `POST /auth/login` - User login
- `POST /auth/register` - User registration (Admin only)
- `GET /auth/me` - Current user profile
- `GET /diary` - Get homework and diary notes
- `POST /diary` - Create homework entry
- `GET /attendance/class/:id` - Get class attendance
- `POST /attendance/mark-batch` - Mark attendance roll
- `GET /circulars` - School notices & announcements
- `POST /uploads/:category` - Upload attachments (avatars, assignments, circulars)
