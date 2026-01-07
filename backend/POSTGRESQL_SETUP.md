# PostgreSQL Database Setup Guide

## 🐘 PostgreSQL Integration for Travel Itinerary System

This guide will help you set up PostgreSQL as the primary database for storing user data, trips, and analytics while keeping Firebase for authentication.

## 📋 Prerequisites

### 1. Install PostgreSQL
- **macOS**: `brew install postgresql`
- **Ubuntu**: `sudo apt-get install postgresql postgresql-contrib`
- **Windows**: Download from [postgresql.org](https://www.postgresql.org/download/)

### 2. Start PostgreSQL Service
```bash
# macOS
brew services start postgresql

# Ubuntu
sudo systemctl start postgresql

# Windows
# Use pgAdmin or Windows Services
```

## 🔧 Database Setup

### 1. Create Database and User
```sql
-- Connect to PostgreSQL as superuser
sudo -u postgres psql

-- Create database
CREATE DATABASE travel_itinerary;

-- Create user
CREATE USER travel_user WITH ENCRYPTED PASSWORD 'your_secure_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE travel_itinerary TO travel_user;

-- Exit
\q
```

### 2. Configure Environment Variables
```bash
# Copy the example file
cp backend/.env.example backend/.env

# Edit the .env file with your database credentials
DATABASE_URL=postgresql://travel_user:your_secure_password@localhost:5432/travel_itinerary
DB_HOST=localhost
DB_PORT=5432
DB_NAME=travel_itinerary
DB_USER=travel_user
DB_PASSWORD=your_secure_password
```

### 3. Run Database Migrations
```bash
cd backend
npm install
npm run migrate
```

## 📊 Database Schema

### **Tables Created:**

1. **`users`** - User profiles and preferences
   - Firebase UID integration
   - Travel preferences and settings
   - Notification preferences

2. **`trips`** - Trip itineraries and bookings
   - JSONB for flexible itinerary storage
   - Booking information
   - AI generation metadata

3. **`search_history`** - User search patterns
   - For personalization and analytics
   - JSONB for flexible search data

4. **`favorites`** - User's saved items
   - Destinations, hotels, flights, activities
   - Unique constraints per user

5. **`reviews`** - User reviews and ratings
   - Rating system with validation
   - Photo support

6. **`user_activity`** - Analytics and tracking
   - User behavior tracking
   - Session management

## 🚀 API Endpoints

### **User Management:**
- `POST /api/users/profile` - Create/update user profile
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/preferences` - Update preferences
- `GET /api/users/stats` - Get user statistics

### **Trip Management:**
- `POST /api/trips` - Create new trip
- `GET /api/trips` - Get user's trips
- `GET /api/trips/:id` - Get specific trip
- `PUT /api/trips/:id` - Update trip
- `DELETE /api/trips/:id` - Delete trip

## 🔒 Security Features

### **Authentication:**
- Firebase Auth integration
- JWT token validation
- User isolation (users can only access their own data)

### **Data Protection:**
- SQL injection prevention with parameterized queries
- Input validation on all endpoints
- Rate limiting
- CORS protection

### **Database Security:**
- Row-level security ready
- Encrypted passwords
- Audit trails with user activity tracking

## 📈 Performance Optimizations

### **Indexes:**
- Primary keys and foreign keys
- Search optimization indexes
- Date-based indexes for analytics

### **JSONB Usage:**
- Flexible schema for itineraries
- Efficient querying with GIN indexes
- Future-proof data structure

### **Connection Pooling:**
- PostgreSQL connection pool
- Optimized for concurrent users
- Automatic connection management

## 🔄 Migration from Firebase

The system now uses:
- **Firebase Auth** - For authentication (login/signup)
- **PostgreSQL** - For all user data storage
- **Hybrid approach** - Best of both worlds

### **Benefits:**
- ✅ **Better Performance** - Optimized queries and indexes
- ✅ **Cost Effective** - No per-operation costs
- ✅ **Full SQL Power** - Complex queries and analytics
- ✅ **Data Ownership** - Complete control over your data
- ✅ **Scalability** - Handle millions of users

## 🛠️ Development Workflow

### **1. Start Backend:**
```bash
cd backend
npm run dev
```

### **2. Start Frontend:**
```bash
npm run dev
```

### **3. Test Database Connection:**
The backend will automatically test the database connection on startup.

## 📊 Monitoring and Analytics

### **Built-in Analytics:**
- User activity tracking
- Search pattern analysis
- Trip completion rates
- Popular destinations

### **Database Monitoring:**
- Query performance logging
- Connection pool monitoring
- Error tracking

## 🚀 Production Deployment

### **Recommended Hosting:**
- **Database**: AWS RDS, Google Cloud SQL, or DigitalOcean Managed Databases
- **Backend**: Railway, Render, or Heroku
- **Environment**: Set `NODE_ENV=production`

### **Production Checklist:**
- [ ] Enable SSL for database connections
- [ ] Set up database backups
- [ ] Configure monitoring and alerts
- [ ] Set up connection pooling
- [ ] Enable query logging for optimization

Your travel itinerary system now has enterprise-grade data storage with PostgreSQL while maintaining the simplicity of Firebase Auth!