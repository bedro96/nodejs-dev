# Enterprise Web Application

A professional, enterprise-grade web application built with **NestJS**, **Fastify**, **TypeORM**, **JWT authentication**, **PostgreSQL**, and **Redis**. This application features user registration with email verification, blog management, admin panel, and responsive Bootstrap 5 UI.

## 🚀 Features

### Authentication & Security
- **JWT-based authentication** with secure cookie storage
- **Email verification** system for new user registrations
- **Redis caching** for authentication tokens
- **Password hashing** with bcrypt
- **Role-based access control** (User and Admin roles)
- **Passport.js** strategies for local and JWT authentication

### User Management
- User registration with full name, email, phone number, and password
- Email verification workflow
- Profile management
- Admin dashboard for user management
- Toggle user active/inactive status
- Role assignment (User/Admin)

### Blog System
- Create, read, update, and delete blog posts
- Rich text content support
- File upload capability for blog attachments
- Published/Draft status management
- Author attribution
- Recent posts display

### Admin Panel
- Comprehensive admin dashboard
- User management interface
- Blog post management
- System statistics and analytics
- Bulk operations support

### IoT Device Management
- **IoT Dashboard** - Real-time monitoring interface for IoT devices
- **IoT Settings** - Configuration panel for REST API settings
- **Simulated device management** - Support for 1000 simulated devices (simdevice0001-simdevice1000)
- **Bulk operations** - Start, stop, and reboot all devices at once
- **Device range configuration** - Target specific device ranges for operations
- **Action logging** - Track all configuration changes and operations
- **REST API integration** - Configure external IoT API endpoints

### News System
- Admin-only news creation and management
- Published/Draft status control
- News listing and detail pages
- Author attribution
- Recent news display on dashboard

### UI/UX
- **Responsive design** - Mobile, tablet, and desktop friendly
- **Bootstrap 5** with modern, clean design
- **Enterprise light color scheme**
- **Professional navigation** with user-context menus
- Sections for "Recent News", "IoT Dashboard", and "Settings"

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **PostgreSQL** (v14 or higher)
- **Redis** (v6 or higher)
- **npm** or **yarn**

## 🛠️ Installation

### 1. Clone the repository
```bash
git clone https://github.com/bedro96/nodejs-dev.git
cd nodejs-dev
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy the example environment file and update with your configuration:
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
# Application
NODE_ENV=development
PORT=3000
APP_URL=http://localhost:3000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=nodejs_dev

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRATION=7d
JWT_COOKIE_NAME=auth_token

# Email (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@yourapp.com
```

### 4. Set up the database
Create a PostgreSQL database:
```bash
createdb nodejs_dev
```

**Run database migrations** (required for production and recommended for development):
```bash
npm run migration:run
```

This will create all necessary tables including:
- `users` - User accounts
- `blogs` - Blog posts
- `news` - News articles
- `tags` - Blog tags
- `comments` - Blog comments
- `email_verifications` - Email verification tokens

**Note:** In development mode with `synchronize: true`, tables are auto-created, but running migrations is still recommended. In production, migrations are **required** as `synchronize` is disabled for safety.

### 5. Start Redis
Ensure Redis is running:
```bash
redis-server
```

### 6. Run the application

**Development mode:**
```bash
npm run start:dev
```

**Production mode:**
```bash
npm run build
npm run start:prod
```

The application will be available at `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

#### Register
```http
POST /auth/register
Content-Type: application/json

{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "password": "SecurePass123!"
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```

#### Verify Email
```http
GET /auth/verify-email?token={verification_token}
```

#### Logout
```http
POST /auth/logout
Cookie: auth_token={jwt_token}
```

### User Endpoints

#### Get Profile
```http
GET /user/profile
Cookie: auth_token={jwt_token}
```

#### Update Profile
```http
PUT /user/profile
Cookie: auth_token={jwt_token}
Content-Type: application/json

{
  "fullName": "John Updated",
  "phoneNumber": "+1234567891"
}
```

### Blog Endpoints

#### Create Blog Post
```http
POST /blog
Cookie: auth_token={jwt_token}
Content-Type: application/json

{
  "title": "My First Blog Post",
  "content": "This is the content of my blog post...",
  "isPublished": true
}
```

#### Get All Blogs
```http
GET /blog?page=1&limit=10
```

#### Get My Blogs
```http
GET /blog/my-blogs
Cookie: auth_token={jwt_token}
```

#### Get Single Blog
```http
GET /blog/{blogId}
```

#### Update Blog
```http
PUT /blog/{blogId}
Cookie: auth_token={jwt_token}
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content..."
}
```

#### Delete Blog
```http
DELETE /blog/{blogId}
Cookie: auth_token={jwt_token}
```

### Admin Endpoints (Admin role required)

#### Get All Users
```http
GET /admin/users?page=1&limit=20
Cookie: auth_token={jwt_token}
```

#### Toggle User Status
```http
PUT /admin/users/{userId}/toggle-status
Cookie: auth_token={jwt_token}
```

#### Update User Role
```http
PUT /admin/users/{userId}/role
Cookie: auth_token={jwt_token}
Content-Type: application/json

{
  "role": "admin"
}
```

#### Delete User
```http
DELETE /admin/users/{userId}
Cookie: auth_token={jwt_token}
```

#### Get Statistics
```http
GET /admin/dashboard
Cookie: auth_token={jwt_token}
```

## 🎨 UI Pages

- **Home** (`/`) - Landing page with feature highlights
- **Register** (`/register`) - User registration form
- **Login** (`/login`) - User login form
- **Dashboard** (`/dashboard`) - User dashboard (authenticated)
- **Profile** (`/user/profile-page`) - User profile management
- **Blog List** (`/blog/list`) - Browse all blog posts
- **Create Blog** (`/blog/create-page`) - Create new blog post
- **Blog Detail** (`/blog/{id}/view`) - View single blog post
- **News List** (`/news/list`) - Browse all news articles
- **News Detail** (`/news/{id}/view`) - View single news article
- **Create News** (`/news/create-page`) - Create news article (admin only)
- **IoT Dashboard** (`/iot-dashboard`) - Monitor IoT devices (authenticated)
- **IoT Settings** (`/iot-settings`) - Configure IoT device settings (authenticated)
- **Admin Dashboard** (`/admin/dashboard`) - Admin control panel (admin only)
- **User Management** (`/admin/users-page`) - Manage users (admin only)
- **Blog Management** (`/admin/blogs-page`) - Manage blogs (admin only)

## 🏗️ Project Structure

```
nodejs-dev/
├── src/
│   ├── common/              # Shared utilities
│   │   ├── decorators/      # Custom decorators
│   │   └── guards/          # Authentication guards
│   ├── config/              # Configuration files
│   │   ├── redis.config.ts
│   │   └── typeorm.config.ts
│   ├── database/
│   │   └── entities/        # TypeORM entities
│   ├── modules/
│   │   ├── admin/           # Admin module
│   │   ├── auth/            # Authentication module
│   │   ├── blog/            # Blog module
│   │   ├── email/           # Email service
│   │   └── user/            # User module
│   ├── app.module.ts
│   ├── app.controller.ts
│   └── main.ts
├── views/                    # Handlebars templates
│   ├── admin/               # Admin pages
│   ├── layouts/             # Layout templates
│   ├── partials/            # Reusable partials
│   └── *.hbs                # Page templates
├── public/                   # Static assets
├── uploads/                  # User uploads
├── .env.example             # Environment template
├── package.json
└── README.md
```

## 🔒 Security Features

- **JWT tokens** stored in HTTP-only cookies
- **Redis-based** token validation
- **Password hashing** with bcrypt (salt rounds: 10)
- **Email verification** required before login
- **Role-based access control** using guards
- **CORS** protection
- **Input validation** with class-validator
- **SQL injection** protection via TypeORM parameterized queries

## 🧪 Testing

Run tests:
```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 🐛 Development

**Linting:**
```bash
npm run lint
```

**Format code:**
```bash
npm run format
```

## 📦 Production Deployment

1. Build the application:
```bash
npm run build
```

2. Set environment variables for production

3. Run database migrations:
```bash
npm run migration:run
```

4. Start the application:
```bash
npm run start:prod
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👥 Support

For support, email support@yourapp.com or open an issue in the GitHub repository.

## 🎯 Future Enhancements

- AI-powered chat with GPT integration
- Advanced analytics dashboard
- Native mobile applications (iOS & Android)
- Real-time notifications
- Social media integration
- Advanced search functionality
- Comment system for blogs
- File management system
- Multi-language support
