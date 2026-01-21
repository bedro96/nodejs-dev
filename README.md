# Cosine Similarity - AI Embedding Comparison Platform

A professional, AI-powered embedding comparison platform built with **NestJS**, **Fastify**, **TypeORM**, **JWT authentication**, **PostgreSQL**, and **Redis**. Cosine Similarity specializes in semantic search, vector similarity calculations, and machine learning embeddings comparison. The platform features user registration with email verification, content management, admin panel, responsive Bootstrap 5 UI with **dark mode support**, and is optimized for deployment on **Azure Container Registry** and **Azure Container Apps**.

## 🚀 Features

### AI & Embedding Capabilities
- **Cosine similarity algorithms** for comparing AI embeddings and vector representations
- **Semantic search** capabilities using advanced vector similarity
- **Machine learning integration** ready for custom embedding models
- **Vector operations** optimized for real-time similarity scoring
- Future support for vector databases (Pinecone, Weaviate, etc.)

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

### Content Management System
- Create, read, update, and delete content posts
- Rich text content support for embedding documentation and AI research
- File upload capability for datasets and model files
- Published/Draft status management
- Author attribution
- Recent posts display
- Perfect for sharing AI research, embedding comparisons, and semantic analysis results

### Admin Panel
- Comprehensive admin dashboard
- User management interface
- Blog post management
- System statistics and analytics
- Bulk operations support

### UI/UX
- **Responsive design** - Mobile, tablet, and desktop friendly
- **Bootstrap 5** with modern, AI-themed design
- **Dark mode support** - Toggle between light and dark themes with localStorage persistence
- **AI-inspired color scheme** with purple gradient accents
- **Professional navigation** with user-context menus and theme toggle
- Sections for "Recent News", "AI-Powered Semantic Search", and "Future Plans"
- Custom neural network-inspired icons and branding
- IoT Device Monitor with Grafana-style visualizations

### IoT Device Monitoring
- Real-time monitoring of 1,000 simulated IoT devices
- Interactive device grid with status visualization
- System health metrics and analytics
- Alert management system
- Device type and location tracking

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **PostgreSQL** (v14 or higher)
- **Redis** (v6 or higher)
- **pnpm** (v8 or higher) - Recommended package manager
- **Docker** (optional, for containerized deployment)

## 🛠️ Installation

### Option 1: Local Development with pnpm (Recommended)

#### 1. Clone the repository
```bash
git clone https://github.com/bedro96/nodejs-dev.git
cd nodejs-dev
```

#### 2. Install pnpm (if not already installed)
```bash
npm install -g pnpm
# or
corepack enable
corepack prepare pnpm@latest --activate
```

#### 3. Install dependencies
```bash
pnpm install
```

#### 4. Configure environment variables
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

#### 5. Set up the database
Create a PostgreSQL database:
```bash
createdb nodejs_dev
```

The application will automatically sync the database schema in development mode. For production, use migrations:
```bash
pnpm run migration:generate -- src/database/migrations/InitialMigration
pnpm run migration:run
```

#### 6. Start Redis
Ensure Redis is running:
```bash
redis-server
```

#### 7. Run the application

**Development mode:**
```bash
pnpm run start:dev
```

**Production mode:**
```bash
pnpm run build
pnpm run start:prod
```

The application will be available at `http://localhost:3000`

### Option 2: Docker Deployment

#### Build and run with Docker (using pnpm)

```bash
# Build the Docker image
docker build -f Dockerfile.nestjs-pnpm -t nodejs-dev:latest .

# Run the container
docker run -p 8000:8000 \
  -e NODE_ENV=production \
  -e DB_HOST=your_db_host \
  -e DB_PORT=5432 \
  -e DB_USERNAME=postgres \
  -e DB_PASSWORD=your_password \
  -e DB_DATABASE=nodejs_dev \
  -e REDIS_HOST=your_redis_host \
  -e REDIS_PORT=6379 \
  -e JWT_SECRET=your_jwt_secret \
  nodejs-dev:latest
```

#### Using Docker Compose (recommended for local development)
```bash
docker-compose up -d
```

### Option 3: Azure Container Apps Deployment

#### Prerequisites
- Azure CLI installed and authenticated
- Azure Container Registry (ACR) created
- Azure Container Apps environment created

#### 1. Build and push to Azure Container Registry

```bash
# Login to Azure
az login

# Login to ACR
az acr login --name <your-acr-name>

# Build and push the image
docker build -f Dockerfile.nestjs-pnpm -t <your-acr-name>.azurecr.io/nodejs-dev:latest .
docker push <your-acr-name>.azurecr.io/nodejs-dev:latest
```

#### 2. Deploy to Azure Container Apps

```bash
# Create the container app
az containerapp create \
  --name nodejs-dev-app \
  --resource-group <your-resource-group> \
  --environment <your-container-apps-environment> \
  --image <your-acr-name>.azurecr.io/nodejs-dev:latest \
  --target-port 8000 \
  --ingress external \
  --registry-server <your-acr-name>.azurecr.io \
  --env-vars \
    NODE_ENV=production \
    DB_HOST=<your-db-host> \
    DB_PORT=5432 \
    DB_USERNAME=<your-db-username> \
    DB_PASSWORD=secretref:db-password \
    DB_DATABASE=nodejs_dev \
    REDIS_HOST=<your-redis-host> \
    REDIS_PORT=6379 \
    JWT_SECRET=secretref:jwt-secret \
  --secrets \
    db-password=<your-db-password> \
    jwt-secret=<your-jwt-secret>
```

#### 3. Configure scaling (optional)

```bash
az containerapp update \
  --name nodejs-dev-app \
  --resource-group <your-resource-group> \
  --min-replicas 1 \
  --max-replicas 10 \
  --scale-rule-name http-scaling \
  --scale-rule-type http \
  --scale-rule-http-concurrency 100
```

## 🏗️ Application Architecture

### Technology Stack
- **Runtime**: Node.js v20
- **Framework**: NestJS v10 (with Fastify adapter)
- **Database**: PostgreSQL v14+ with TypeORM
- **Cache**: Redis v6+
- **Authentication**: JWT with Passport.js
- **Template Engine**: Handlebars
- **UI Framework**: Bootstrap 5 with dark mode
- **Package Manager**: pnpm (production-optimized)
- **Containerization**: Docker with multi-stage builds
- **Deployment**: Azure Container Registry + Azure Container Apps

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
- **Admin Dashboard** (`/admin/dashboard`) - Admin control panel (admin only)
- **User Management** (`/admin/users-page`) - Manage users (admin only)
- **Blog Management** (`/admin/blogs-page`) - Manage blogs (admin only)

## 🏗️ Project Structure

```
nodejs-dev/
├── src/
│   ├── common/              # Shared utilities and decorators
│   │   ├── decorators/      # Custom decorators (User, Roles)
│   │   └── guards/          # Authentication guards (JWT, Roles)
│   ├── config/              # Configuration files
│   │   ├── redis.config.ts  # Redis connection configuration
│   │   └── typeorm.config.ts # Database configuration
│   ├── database/
│   │   └── entities/        # TypeORM entities (User, Blog, etc.)
│   ├── modules/
│   │   ├── admin/           # Admin module (user/blog management)
│   │   ├── auth/            # Authentication module (login, register, JWT)
│   │   ├── blog/            # Blog module (CRUD operations)
│   │   ├── email/           # Email service (verification, notifications)
│   │   └── user/            # User module (profile management)
│   ├── app.module.ts        # Root application module
│   ├── app.controller.ts    # Main controller (SSR routes)
│   └── main.ts              # Application entry point
├── views/                    # Handlebars templates
│   ├── admin/               # Admin pages (dashboard, user/blog management)
│   ├── layouts/             # Layout templates (main.hbs with dark mode)
│   ├── partials/            # Reusable partials (navbar, footer)
│   ├── home.hbs             # Landing page
│   ├── dashboard.hbs        # User dashboard
│   ├── blog-*.hbs           # Blog-related pages
│   ├── iot-dashboard.hbs    # IoT device monitoring
│   ├── iot-settings.hbs     # IoT configuration
│   └── *.hbs                # Other page templates
├── public/                   # Static assets
│   └── images/              # Images and icons
├── uploads/                  # User-uploaded files
├── .env.example             # Environment template
├── .dockerignore            # Docker ignore patterns
├── Dockerfile.nestjs-pnpm   # Production-optimized Dockerfile
├── docker-compose.yml       # Docker Compose configuration
├── package.json             # npm package configuration
├── pnpm-lock.yaml          # pnpm lock file (production builds)
├── tsconfig.json            # TypeScript configuration
└── README.md
```

### Module Architecture

#### Authentication Flow
1. User registers → Email verification sent
2. User verifies email → Account activated
3. User logs in → JWT token issued (stored in HTTP-only cookie)
4. JWT token cached in Redis for quick validation
5. Protected routes validate JWT using Passport guards

#### Blog System Flow
1. Authenticated users create blog posts
2. Posts can have files attached (stored in /uploads)
3. Posts support tags for categorization
4. Published posts are visible to all users
5. Draft posts visible only to author and admins

#### Admin Features
- View and manage all users
- Toggle user active/inactive status
- Assign user roles (User/Admin)
- View and manage all blog posts
- View system statistics

#### Dark Mode Implementation
- Bootstrap 5 `data-bs-theme` attribute for theme switching
- JavaScript toggle function with localStorage persistence
- System preference detection on first visit
- Theme icon updates (moon/sun) in navbar
- All cards, buttons, and components respect theme
- Smooth transitions between light and dark modes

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

### Docker Production Build

The application uses a multi-stage Docker build optimized for production:

**Stage 1: Dependencies** - Install all dependencies with pnpm
**Stage 2: Build** - Build the NestJS application and prune dev dependencies
**Stage 3: Production** - Create minimal production image with non-root user

```bash
# Build production image
docker build -f Dockerfile.nestjs-pnpm -t nodejs-dev:prod .

# Run with environment variables
docker run -d \
  --name nodejs-dev \
  -p 8000:8000 \
  -e NODE_ENV=production \
  -e DB_HOST=your_db_host \
  -e DB_PORT=5432 \
  -e DB_USERNAME=postgres \
  -e DB_PASSWORD=your_password \
  -e DB_DATABASE=nodejs_dev \
  -e REDIS_HOST=your_redis_host \
  -e REDIS_PORT=6379 \
  -e JWT_SECRET=your_jwt_secret \
  nodejs-dev:prod
```

### Azure Container Registry + Azure Container Apps

#### 1. Prerequisites
```bash
# Install Azure CLI
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Login
az login

# Set subscription
az account set --subscription "<your-subscription-id>"
```

#### 2. Create Azure Resources

```bash
# Variables
RESOURCE_GROUP="rg-nodejs-dev"
LOCATION="eastus"
ACR_NAME="acrnodejsdev"
CONTAINER_APP_ENV="env-nodejs-dev"
CONTAINER_APP_NAME="app-nodejs-dev"

# Create resource group
az group create --name $RESOURCE_GROUP --location $LOCATION

# Create Azure Container Registry
az acr create \
  --resource-group $RESOURCE_GROUP \
  --name $ACR_NAME \
  --sku Basic \
  --admin-enabled true

# Create Container Apps environment
az containerapp env create \
  --name $CONTAINER_APP_ENV \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION
```

#### 3. Build and Push Image

```bash
# Login to ACR
az acr login --name $ACR_NAME

# Build and push
docker build -f Dockerfile.nestjs-pnpm -t $ACR_NAME.azurecr.io/nodejs-dev:latest .
docker push $ACR_NAME.azurecr.io/nodejs-dev:latest
```

#### 4. Deploy Container App

```bash
# Get ACR credentials
ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username -o tsv)
ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query "passwords[0].value" -o tsv)

# Create container app
az containerapp create \
  --name $CONTAINER_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --environment $CONTAINER_APP_ENV \
  --image $ACR_NAME.azurecr.io/nodejs-dev:latest \
  --target-port 8000 \
  --ingress external \
  --registry-server $ACR_NAME.azurecr.io \
  --registry-username $ACR_USERNAME \
  --registry-password $ACR_PASSWORD \
  --env-vars \
    NODE_ENV=production \
    PORT=8000 \
    DB_HOST=secretref:db-host \
    DB_PORT=5432 \
    DB_USERNAME=secretref:db-username \
    DB_PASSWORD=secretref:db-password \
    DB_DATABASE=nodejs_dev \
    REDIS_HOST=secretref:redis-host \
    REDIS_PORT=6379 \
    JWT_SECRET=secretref:jwt-secret \
    JWT_EXPIRATION=7d \
    JWT_COOKIE_NAME=auth_token \
  --secrets \
    db-host=<your-db-host> \
    db-username=<your-db-username> \
    db-password=<your-db-password> \
    redis-host=<your-redis-host> \
    jwt-secret=<your-jwt-secret> \
  --min-replicas 1 \
  --max-replicas 5
```

#### 5. Configure Auto-Scaling

```bash
# HTTP-based scaling
az containerapp update \
  --name $CONTAINER_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --scale-rule-name http-rule \
  --scale-rule-type http \
  --scale-rule-http-concurrency 100

# CPU-based scaling
az containerapp update \
  --name $CONTAINER_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --scale-rule-name cpu-rule \
  --scale-rule-type cpu \
  --scale-rule-metadata type=Utilization value=70
```

#### 6. Update Application

```bash
# Build new version
docker build -f Dockerfile.nestjs-pnpm -t $ACR_NAME.azurecr.io/nodejs-dev:v2 .
docker push $ACR_NAME.azurecr.io/nodejs-dev:v2

# Update container app
az containerapp update \
  --name $CONTAINER_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --image $ACR_NAME.azurecr.io/nodejs-dev:v2
```

### Health Checks

The Docker image includes a health check that verifies the application is responding:
```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD node -e "require('http').get('http://localhost:8000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"
```

Ensure your NestJS application has a `/health` endpoint for health checks.

## 🧪 Development & Testing

### Run Database Migrations
```bash
# Generate migration
pnpm run migration:generate -- src/database/migrations/MigrationName

# Run migrations
pnpm run migration:run

# Revert migration
pnpm run migration:revert
```

### Testing
```bash
# Unit tests
pnpm run test

# E2E tests
pnpm run test:e2e

# Test coverage
pnpm run test:cov
```

### Code Quality

**Linting:**
```bash
pnpm run lint
```

**Format code:**
```bash
pnpm run format
```

## 🎨 Dark Mode Feature

The application includes a fully functional dark mode:

### Features
- **Toggle button** in the navbar (moon/sun icon)
- **Persistent preference** saved in localStorage
- **System preference detection** on first visit
- **Smooth transitions** between themes
- **All components styled** for both light and dark modes
- **Bootstrap 5 native** dark mode support

### Implementation
The dark mode uses Bootstrap 5's `data-bs-theme` attribute system for optimal performance and native component support.

### Usage
Click the moon/sun icon in the navbar to toggle between light and dark themes. Your preference is automatically saved and restored on future visits.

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

- **Custom embedding models** - Support for fine-tuned transformers and custom models
- **Vector database integration** - Integration with Pinecone, Weaviate, Qdrant, and Milvus
- **Real-time similarity API** - RESTful API for embedding comparison and scoring
- **Advanced semantic search** - Multi-modal search across text, images, and audio
- **AI-powered chat with GPT** - Interactive AI assistance for embedding queries
- **Batch processing** - Large-scale embedding comparison and clustering
- **Visualization tools** - Interactive embedding space visualization
- **Model benchmarking** - Compare different embedding models and algorithms
- **Multi-language support** - Multilingual embeddings and cross-lingual search
