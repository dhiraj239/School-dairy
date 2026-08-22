# Authentication & Authorization Flow

## Flow Lifecycle
1. **User Login**: Client submits `{ email, password }` to `/api/v1/auth/login`.
2. **Credential Validation**: Server queries `users` table, verifies password hash with `bcrypt`.
3. **Token Generation**: Signs access token (`expiresIn: 1d`) with user claims `{ id, role, email }`.
4. **Session Hydration**: Client stores token in memory/secure storage, sends `Authorization: Bearer <token>` with API requests.
5. **RBAC Guard**: Express middleware checks user's assigned role against endpoint permissions.
