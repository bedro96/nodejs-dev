-- Script to create an admin user manually in the database
-- Replace the email with the user you want to make admin

-- First, verify the user exists
SELECT id, email, "fullName", role, "emailVerified" 
FROM users 
WHERE email = 'your-email@example.com';

-- Update the user's role to admin
UPDATE users 
SET role = 'admin' 
WHERE email = 'your-email@example.com';

-- Verify the update
SELECT id, email, "fullName", role, "emailVerified" 
FROM users 
WHERE email = 'your-email@example.com';

-- To run this script:
-- psql nodejs_dev < scripts/create-admin.sql
