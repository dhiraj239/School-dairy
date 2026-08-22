# Security & Access Control Documentation
**Version:** 1.0.0  
**Compliance Standards:** OWASP Top 10, FERPA, Role-Based Access Control (RBAC)

---

## 1. Role-Based Access Control (RBAC) Matrix

| Resource / Action | Super Admin | Teacher | Parent | Student |
|---|:---:|:---:|:---:|:---:|
| **User & Staff Provisioning** | Full Control | No Access | No Access | No Access |
| **Class Section Management** | Full Control | Read Only | Read Only | Read Only |
| **Post Homework / Diary** | Full Control | Create / Edit (Assigned Class) | No Access | No Access |
| **View Daily Diary / Homework**| Full Control | Assigned Classes | Enrolled Wards Only | Self Class Only |
| **Mark Daily Attendance** | Full Control | Assigned Classes | No Access | No Access |
| **View Attendance Records** | Full Control | Assigned Classes | Enrolled Wards Only | Self History Only |
| **Submit Leave Request** | No Access | Review / Approve | Submit for Ward | No Access |
| **Publish School Circulars** | Full Control | Read Only | Read Only | Read Only |
| **Upload Attachments** | All Folders | Assignments | Leave Notes | Assignment Returns |

---

## 2. Authentication & Session Security Standards

1. **Password Security**:
   - Minimum 8 characters with lowercase, uppercase, numeric, and symbol requirements.
   - Hashed using **Bcrypt** with salt rounds `>= 12`.
2. **Token Management**:
   - Access tokens are short-lived JSON Web Tokens (15 min – 1 day).
   - Refresh tokens are stored in secure HTTP-only cookies with `SameSite=Lax` and `Secure` attributes.
3. **Session Revocation**:
   - Server-side token blacklisting / user session tracking in database to allow immediate session termination upon role changes or credential resets.

---

## 3. Data Protection & File Storage Security

1. **Tenant & Ward Isolation**:
   - Queries for parent data **must** enforce join validation verifying parent-child association in `ParentStudents` junction table. Parents cannot access records of students not bound to their account.
2. **File Upload Hardening**:
   - MIME-type inspection (magic byte header validation) preventing malicious executable masquerading as images/PDFs.
   - Files are stored with random UUID filenames inside segregated directories (`uploads/avatars/`, `uploads/assignments/`, `uploads/circulars/`).
   - Direct script execution in the upload directories is strictly disabled via web server configuration.
3. **Audit Logging**:
   - Critical events (role changes, grade modifications, attendance overrides, admin logins) generate persistent audit log entries with IP address, user agent, and timestamp.
