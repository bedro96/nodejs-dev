# Quick Start Guide

Get up and running with the Enterprise Web Application in minutes!

## Option 1: Using Docker (Recommended for Development)

### Prerequisites
- Docker and Docker Compose installed
- Node.js 18+ installed

### Steps

1. **Clone and install dependencies**
   ```bash
   git clone https://github.com/bedro96/nodejs-dev.git
   cd nodejs-dev
   npm install
   ```

2. **Start PostgreSQL and Redis with Docker**
   ```bash
   docker-compose up -d
   ```
   
   This will start:
   - PostgreSQL on port 5432
   - Redis on port 6379

3. **Copy and configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   The default values in `.env.example` work with the Docker setup!

4. **Run database migrations**
   ```bash
   npm run migration:run
   ```
   
   This creates all necessary database tables (users, blogs, news, tags, comments, etc.)

5. **Start the application**
   ```bash
   npm run start:dev
   ```

6. **Access the application**
   - Open your browser: http://localhost:3000
   - Register a new account
   - Check console for email verification link (in development mode)

### Stop Services
```bash
docker-compose down
```

To remove volumes (data):
```bash
docker-compose down -v
```

## Option 2: Manual Setup 

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+

### Steps

1. **Install and start PostgreSQL**
   ```bash
   # macOS with Homebrew
   brew install postgresql@14
   brew services start postgresql@14
   
   # Ubuntu/Debian
   sudo apt install postgresql postgresql-contrib
   sudo systemctl start postgresql
   
   # Create database
   createdb nodejs_dev
   ```

2. **Install and start Redis**
   ```bash
   # macOS with Homebrew
   brew install redis
   brew services start redis
   
   # Ubuntu/Debian
   sudo apt install redis-server
   sudo systemctl start redis
   ```

3. **Clone and configure**
   ```bash
   git clone https://github.com/bedro96/nodejs-dev.git
   cd nodejs-dev
   npm install
   cp .env.example .env
   ```
   
   Edit `.env` with your database credentials if different from defaults.

4. **Run database migrations**
   ```bash
   npm run migration:run
   ```
   
   This creates all necessary database tables.

5. **Start the application**
   ```bash
   npm run start:dev
   ```

6. **Access the application**
   - Open your browser: http://localhost:3000

## First Steps After Installation

### 1. Register Your First User
- Navigate to http://localhost:3000/register
- Fill in the registration form
- Check the console output for the email verification link
- Click the verification link or copy it to your browser

### 2. Login
- Go to http://localhost:3000/login
- Enter your credentials
- You'll be redirected to your dashboard

### 3. Create Your First Admin
To make a user an admin, you need to update the database directly:

```sql
-- Connect to database
psql nodejs_dev

-- Update user role to admin (replace with actual email)
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

Or using a database client like pgAdmin, DBeaver, or TablePlus.

### 4. Create a Blog Post
- From the dashboard, click "Create New Blog Post"
- Write your content
- Publish or save as draft

### 5. Access Admin Panel
- If you're an admin, you'll see the "Admin" link in the navbar
- Manage users and blog posts from the admin panel

### 6. Explore IoT Features
- From the dashboard, access the "IoT Device Monitor" or "Settings" card
- **IoT Dashboard** (`/iot-dashboard`) - Monitor simulated IoT devices
- **IoT Settings** (`/iot-settings`) - Configure device settings and perform bulk operations
- Simulate management of 1000 devices (simdevice0001 - simdevice1000)

### 7. View News
- Recent news articles are displayed on the dashboard
- Click "View All" to see the full news list at `/news/list`
- Admin users can create and manage news articles

## Development Tips

### Watch Mode
The app runs in watch mode by default with `npm run start:dev`, so changes are automatically reloaded.

### View Database
```bash
# Connect to PostgreSQL
psql nodejs_dev

# View tables
\dt

# View users
SELECT id, email, "fullName", role, "emailVerified" FROM users;

# View blogs
SELECT id, title, "authorId", "isPublished", "createdAt" FROM blogs;
```

### Check Redis
```bash
# Connect to Redis CLI
redis-cli

# View all keys
KEYS *

# Get a specific key (auth tokens)
GET auth:user-id-here
```

### Debug Email Verification
In development mode, email verification links are printed to the console since real email sending might not be configured.

Look for output like:
```
Verification URL: http://localhost:3000/auth/verify-email?token=...
```

### Build for Production
```bash
npm run build
npm run start:prod
```

## Common Issues

### Port Already in Use
If port 3000 is already in use:
```bash
# Change PORT in .env file
PORT=3001
```

### Database Connection Error
- Make sure PostgreSQL is running: `pg_isready`
- Check database credentials in `.env`
- Verify database exists: `psql -l | grep nodejs_dev`

### "relation 'news' does not exist" Error
This error occurs when the database migrations haven't been run. To fix:
```bash
npm run migration:run
```

This creates all required tables including the `news` table. In production environments, always run migrations before starting the application.

### Redis Connection Error
- Make sure Redis is running: `redis-cli ping`
- Should return: `PONG`

### Email Not Sending
In development, emails are not actually sent. Verification links are printed to the console. Configure SMTP settings in `.env` for production.

## Next Steps

- Read the [full README](README.md) for detailed documentation
- Explore the API endpoints in the README
- Customize the UI in `views/` directory
- Add more features to the modules

## Support

If you encounter issues:
1. Check the console output for error messages
2. Verify all services (PostgreSQL, Redis) are running
3. Check the logs: `docker-compose logs -f` (if using Docker)
4. Open an issue on GitHub with error details
