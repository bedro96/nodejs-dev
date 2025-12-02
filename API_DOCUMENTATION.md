# API Documentation

Complete API reference for the Enterprise Web Application.

## Base URL
```
http://localhost:8000
```

## Authentication
Most endpoints require JWT authentication via HTTP-only cookies. The cookie is automatically set upon successful login.

Cookie Name: `auth_token` (configurable via `JWT_COOKIE_NAME` env variable)

## Response Format

### Success Response
```json
{
  "data": {},
  "message": "Success message"
}
```

### Error Response
```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "Bad Request"
}
```

---

## Authentication Endpoints

### Register User
Create a new user account.

**Endpoint:** `POST /auth/register`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "password": "SecurePass123!"
}
```

**Validation Rules:**
- `fullName`: Required, string
- `email`: Required, valid email format
- `phoneNumber`: Required, international format (e.g., +1234567890)
- `password`: Required, min 8 characters, must contain uppercase, lowercase, number, and special character

**Response:** `201 Created`
```json
{
  "message": "Registration successful. Please check your email to verify your account."
}
```

---

### Login
Authenticate and receive JWT token in cookie.

**Endpoint:** `POST /auth/login`

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "john@example.com",
    "fullName": "John Doe",
    "role": "user"
  }
}
```

**Cookies Set:**
- `auth_token`: JWT token (HTTP-only, secure in production)

**Errors:**
- `401 Unauthorized`: Invalid credentials
- `401 Unauthorized`: Email not verified
- `401 Unauthorized`: Account deactivated

---

### Verify Email
Verify user's email address using token from email.

**Endpoint:** `GET /auth/verify-email?token={token}`

**Query Parameters:**
- `token`: Verification token from email

**Response:** `302 Redirect`
Redirects to `/login?verified=true`

**Errors:**
- `400 Bad Request`: Invalid token
- `400 Bad Request`: Token expired
- `400 Bad Request`: Token already used

---

### Logout
Invalidate current session.

**Endpoint:** `POST /auth/logout`

**Authentication:** Required

**Response:** `200 OK`
```json
{
  "message": "Logged out successfully"
}
```

---

## User Endpoints

### Get Profile
Get current user's profile information.

**Endpoint:** `GET /user/profile`

**Authentication:** Required

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "fullName": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "role": "user",
  "emailVerified": true,
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

---

### Update Profile
Update user's profile information.

**Endpoint:** `PUT /user/profile`

**Authentication:** Required

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "fullName": "John Updated",
  "phoneNumber": "+1234567891"
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "fullName": "John Updated",
  "email": "john@example.com",
  "phoneNumber": "+1234567891",
  "role": "user",
  "emailVerified": true,
  "isActive": true
}
```

---

## Blog Endpoints

### Create Blog Post
Create a new blog post.

**Endpoint:** `POST /blog`

**Authentication:** Required

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "My First Blog Post",
  "content": "This is the content of my blog post. It can be quite long...",
  "files": ["http://example.com/file1.pdf", "http://example.com/file2.pdf"],
  "isPublished": true
}
```

**Fields:**
- `title`: Required, string
- `content`: Required, string
- `files`: Optional, array of file URLs
- `isPublished`: Optional, boolean (default: true)

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "title": "My First Blog Post",
  "content": "This is the content...",
  "files": ["http://example.com/file1.pdf"],
  "authorId": "user-uuid",
  "isPublished": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

---

### Get All Blogs
Get paginated list of published blog posts.

**Endpoint:** `GET /blog?page={page}&limit={limit}`

**Query Parameters:**
- `page`: Optional, page number (default: 1)
- `limit`: Optional, items per page (default: 10, max: 100)

**Response:** `200 OK`
```json
{
  "blogs": [
    {
      "id": "uuid",
      "title": "Blog Post Title",
      "content": "Content...",
      "files": [],
      "authorId": "user-uuid",
      "author": {
        "id": "user-uuid",
        "fullName": "John Doe",
        "email": "john@example.com"
      },
      "isPublished": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 25
}
```

---

### Get My Blogs
Get all blog posts created by current user.

**Endpoint:** `GET /blog/my-blogs`

**Authentication:** Required

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "title": "My Blog Post",
    "content": "Content...",
    "files": [],
    "authorId": "user-uuid",
    "isPublished": true,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
]
```

---

### Get Single Blog
Get a specific blog post by ID.

**Endpoint:** `GET /blog/{id}`

**Path Parameters:**
- `id`: Blog post UUID

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "title": "Blog Post Title",
  "content": "Full content...",
  "files": ["file-url"],
  "authorId": "user-uuid",
  "author": {
    "id": "user-uuid",
    "fullName": "John Doe",
    "email": "john@example.com"
  },
  "isPublished": true,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Errors:**
- `404 Not Found`: Blog post not found

---

### Update Blog Post
Update an existing blog post (owner only).

**Endpoint:** `PUT /blog/{id}`

**Authentication:** Required

**Path Parameters:**
- `id`: Blog post UUID

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Updated Title",
  "content": "Updated content...",
  "isPublished": false
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "title": "Updated Title",
  "content": "Updated content...",
  "isPublished": false
}
```

**Errors:**
- `403 Forbidden`: Not the blog post owner
- `404 Not Found`: Blog post not found

---

### Delete Blog Post
Delete a blog post (owner only).

**Endpoint:** `DELETE /blog/{id}`

**Authentication:** Required

**Path Parameters:**
- `id`: Blog post UUID

**Response:** `200 OK`
```json
{
  "message": "Blog post deleted successfully"
}
```

**Errors:**
- `403 Forbidden`: Not the blog post owner
- `404 Not Found`: Blog post not found

---

## Admin Endpoints

All admin endpoints require authentication and admin role.

### Get Statistics
Get system statistics.

**Endpoint:** `GET /admin/dashboard` (Returns HTML)

**API Endpoint:** Call admin service methods directly

**Response:** Statistics object
```json
{
  "totalUsers": 100,
  "activeUsers": 95,
  "totalBlogs": 250,
  "publishedBlogs": 200
}
```

---

### Get All Users
Get paginated list of all users.

**Endpoint:** `GET /admin/users?page={page}&limit={limit}`

**Authentication:** Required (Admin role)

**Query Parameters:**
- `page`: Optional, page number (default: 1)
- `limit`: Optional, items per page (default: 20)

**Response:** `200 OK`
```json
{
  "users": [
    {
      "id": "uuid",
      "fullName": "John Doe",
      "email": "john@example.com",
      "phoneNumber": "+1234567890",
      "role": "user",
      "emailVerified": true,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 100
}
```

---

### Get User by ID
Get detailed user information.

**Endpoint:** `GET /admin/users/{id}`

**Authentication:** Required (Admin role)

**Path Parameters:**
- `id`: User UUID

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "fullName": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "role": "user",
  "emailVerified": true,
  "isActive": true,
  "blogs": [],
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

---

### Toggle User Status
Activate or deactivate a user account.

**Endpoint:** `PUT /admin/users/{id}/toggle-status`

**Authentication:** Required (Admin role)

**Path Parameters:**
- `id`: User UUID

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "isActive": false
}
```

---

### Update User Role
Change user's role.

**Endpoint:** `PUT /admin/users/{id}/role`

**Authentication:** Required (Admin role)

**Path Parameters:**
- `id`: User UUID

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "role": "admin"
}
```

**Allowed Roles:**
- `user`
- `admin`

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "role": "admin"
}
```

---

### Delete User
Permanently delete a user and all their content.

**Endpoint:** `DELETE /admin/users/{id}`

**Authentication:** Required (Admin role)

**Path Parameters:**
- `id`: User UUID

**Response:** `200 OK`
```json
{
  "message": "User deleted successfully"
}
```

---

### Get All Blogs (Admin)
Get all blog posts including drafts.

**Endpoint:** `GET /admin/blogs?page={page}&limit={limit}`

**Authentication:** Required (Admin role)

**Query Parameters:**
- `page`: Optional, page number (default: 1)
- `limit`: Optional, items per page (default: 20)

**Response:** `200 OK`
```json
{
  "blogs": [
    {
      "id": "uuid",
      "title": "Blog Title",
      "authorId": "user-uuid",
      "author": {
        "fullName": "John Doe"
      },
      "isPublished": true,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 250
}
```

---

### Delete Blog (Admin)
Delete any blog post.

**Endpoint:** `DELETE /admin/blogs/{id}`

**Authentication:** Required (Admin role)

**Path Parameters:**
- `id`: Blog post UUID

**Response:** `200 OK`
```json
{
  "message": "Blog deleted successfully"
}
```

---

## News Endpoints

All news creation, update, and deletion endpoints require admin role authentication.

### Create News
Create a new news item (admin only).

**Endpoint:** `POST /news`

**Authentication:** Required (Admin role)

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Breaking News Title",
  "content": "This is the full content of the news article..."
}
```

**Fields:**
- `title`: Required, string
- `content`: Required, string

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "title": "Breaking News Title",
  "content": "This is the full content...",
  "authorId": "admin-user-uuid",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

---

### Get All News
Get paginated list of all news items.

**Endpoint:** `GET /news?page={page}&limit={limit}`

**Query Parameters:**
- `page`: Optional, page number (default: 1)
- `limit`: Optional, items per page (default: 10, max: 100)

**Response:** `200 OK`
```json
{
  "news": [
    {
      "id": "uuid",
      "title": "News Title",
      "content": "Content...",
      "authorId": "admin-uuid",
      "author": {
        "id": "admin-uuid",
        "fullName": "Admin User",
        "email": "admin@example.com"
      },
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 25
}
```

---

### Get Single News Item
Get a specific news item by ID.

**Endpoint:** `GET /news/{id}`

**Path Parameters:**
- `id`: News item UUID

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "title": "News Title",
  "content": "Full content...",
  "authorId": "admin-uuid",
  "author": {
    "id": "admin-uuid",
    "fullName": "Admin User",
    "email": "admin@example.com"
  },
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Errors:**
- `404 Not Found`: News item not found

---

### Update News
Update an existing news item (admin only).

**Endpoint:** `PUT /news/{id}`

**Authentication:** Required (Admin role)

**Path Parameters:**
- `id`: News item UUID

**Headers:**
```
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Updated Title",
  "content": "Updated content..."
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "title": "Updated Title",
  "content": "Updated content...",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Errors:**
- `403 Forbidden`: Not an admin user
- `404 Not Found`: News item not found

---

### Delete News
Delete a news item (admin only).

**Endpoint:** `DELETE /news/{id}`

**Authentication:** Required (Admin role)

**Path Parameters:**
- `id`: News item UUID

**Response:** `200 OK`
```json
{
  "message": "News item deleted successfully"
}
```

**Errors:**
- `403 Forbidden`: Not an admin user
- `404 Not Found`: News item not found

---

### Get All News (Admin)
Get all news items from admin panel.

**Endpoint:** `GET /admin/news?page={page}&limit={limit}`

**Authentication:** Required (Admin role)

**Query Parameters:**
- `page`: Optional, page number (default: 1)
- `limit`: Optional, items per page (default: 20)

**Response:** `200 OK`
```json
{
  "news": [
    {
      "id": "uuid",
      "title": "News Title",
      "authorId": "admin-uuid",
      "author": {
        "fullName": "Admin User"
      },
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "total": 50
}
```

---

### Delete News (Admin)
Delete any news item from admin panel.

**Endpoint:** `DELETE /admin/news/{id}`

**Authentication:** Required (Admin role)

**Path Parameters:**
- `id`: News item UUID

**Response:** `200 OK`
```json
{
  "message": "News deleted successfully"
}
```

---

## Error Codes

### 400 Bad Request
Invalid request data or validation errors.

### 401 Unauthorized
Authentication required or invalid credentials.

### 403 Forbidden
Insufficient permissions.

### 404 Not Found
Resource not found.

### 500 Internal Server Error
Server-side error.

---

## Rate Limiting

Currently not implemented. Consider adding rate limiting for production:
- Authentication endpoints: 5 requests per minute
- API endpoints: 100 requests per minute
- Admin endpoints: 50 requests per minute

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Test User",
    "email": "test@example.com",
    "phoneNumber": "+1234567890",
    "password": "SecurePass123!"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -c cookies.txt \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

### Get Profile
```bash
curl http://localhost:3000/user/profile \
  -b cookies.txt
```

### Create Blog
```bash
curl -X POST http://localhost:3000/blog \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title": "My Blog Post",
    "content": "This is my blog content",
    "isPublished": true
  }'
```
