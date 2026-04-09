# CP Acharya Classes - Educational Platform

A comprehensive educational platform built with Node.js, Express.js, and MongoDB, featuring user authentication, course management, image uploads, and contact management.

## 🚀 Features

### Core Features
- **User Authentication & Authorization**
  - User registration and login
  - Role-based access control (Student, Teacher, Admin)
  - JWT token-based authentication
  - Password hashing with bcrypt

- **Course Management**
  - Create, read, update, delete courses
  - Course categories and difficulty levels
  - Course materials and syllabus
  - Student enrollment tracking
  - Course reviews and ratings

- **Image Management**
  - Image upload with Cloudinary integration
  - Image categorization and tagging
  - Like and comment system
  - Admin approval system
  - Thumbnail generation

- **Contact Management**
  - Contact form submissions
  - Admin dashboard for inquiries
  - Email notifications
  - Spam detection and filtering

- **Email System**
  - Welcome emails for new users
  - Course enrollment confirmations
  - Password reset emails
  - Contact form notifications

### Technical Features
- **Security**
  - Rate limiting
  - Input validation and sanitization
  - CORS configuration
  - Helmet.js security headers
  - JWT token expiration

- **Database**
  - MongoDB with Mongoose ODM
  - Optimized indexes
  - Data validation
  - Relationship management

- **API Design**
  - RESTful API endpoints
  - Comprehensive error handling
  - Pagination support
  - Search and filtering
  - File upload handling

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT, bcryptjs
- **File Upload**: Multer, Cloudinary
- **Email**: Nodemailer
- **Validation**: Express-validator
- **Security**: Helmet, CORS, Rate limiting

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v14 or higher)
- **MongoDB** (local installation or MongoDB Atlas account)
- **Cloudinary** account for image storage
- **Gmail** account for sending emails

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd MyApplication2
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory and add your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/cp_acharya_db
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/cp_acharya_db

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

# Email Configuration (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 4. Start the server
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student",
  "phone": "+1234567890",
  "address": "123 Main St"
}
```

#### Login User
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get User Profile
```http
GET /api/auth/me
Authorization: Bearer <jwt_token>
```

### Course Endpoints

#### Get All Courses
```http
GET /api/courses?page=1&limit=12&category=mathematics&level=beginner
```

#### Create Course (Teacher/Admin only)
```http
POST /api/courses
Authorization: Bearer <jwt_token>
Content-Type: application/json

{
  "title": "Advanced Mathematics",
  "description": "Comprehensive course covering advanced mathematical concepts",
  "category": "mathematics",
  "level": "advanced",
  "duration": 40,
  "price": 99.99,
  "thumbnail": "https://example.com/thumbnail.jpg"
}
```

#### Get Featured Courses
```http
GET /api/courses/featured?limit=6
```

### Image Endpoints

#### Upload Single Image
```http
POST /api/images/upload
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data

image: <file>
title: "Class Session"
description: "Students learning mathematics"
category: "classes"
tags: ["math", "students", "learning"]
```

#### Get All Images
```http
GET /api/images?page=1&limit=12&category=classes&search=mathematics
```

### Contact Endpoints

#### Submit Contact Form
```http
POST /api/contact
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Course Inquiry",
  "message": "I'm interested in your mathematics courses",
  "phone": "+1234567890"
}
```

#### Get All Contacts (Admin only)
```http
GET /api/contact?page=1&limit=10&status=new
Authorization: Bearer <jwt_token>
```

## 🔐 User Roles & Permissions

### Student
- View published courses
- Enroll in courses
- Upload images
- Add course reviews
- Like and comment on images

### Teacher
- All student permissions
- Create and manage courses
- Upload course materials
- View course statistics

### Admin
- All teacher permissions
- Manage all users
- Approve/reject images
- Manage contact inquiries
- View platform statistics

## 🗄️ Database Models

### User Model
- Basic info (name, email, password)
- Role-based access control
- Profile information
- Account status

### Course Model
- Course details and metadata
- Instructor information
- Enrollment tracking
- Reviews and ratings

### Image Model
- Image metadata and URLs
- Categorization and tags
- User interactions (likes, comments)
- Approval system

### Contact Model
- Inquiry information
- Status tracking
- Admin notes and assignments
- Spam detection

## 🔧 Configuration

### MongoDB Setup
1. Install MongoDB locally or create MongoDB Atlas account
2. Update `MONGODB_URI` in environment variables
3. Database will be created automatically on first run

### Cloudinary Setup
1. Create Cloudinary account
2. Get cloud name, API key, and secret
3. Update environment variables

### Email Setup (Gmail)
1. Enable 2-factor authentication
2. Generate app password
3. Update `EMAIL_USER` and `EMAIL_PASS`

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
1. Set `NODE_ENV=production`
2. Update environment variables for production
3. Use PM2 or similar process manager
4. Set up reverse proxy (Nginx/Apache)

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cp_acharya_db
JWT_SECRET=very_secure_jwt_secret
FRONTEND_URL=https://yourdomain.com
```

## 📁 Project Structure

```
MyApplication2/
├── models/           # Database models
├── routes/           # API route handlers
├── middleware/       # Custom middleware
├── utils/            # Utility functions
├── config.env        # Environment configuration
├── package.json      # Dependencies and scripts
├── server.js         # Main server file
└── README.md         # This file
```

## 🧪 Testing

### Manual Testing
Use tools like Postman or Insomnia to test API endpoints:

1. **Test Registration**: `POST /api/auth/register`
2. **Test Login**: `POST /api/auth/login`
3. **Test Protected Routes**: Include JWT token in Authorization header

### API Testing Checklist
- [ ] User registration and login
- [ ] Course creation and management
- [ ] Image upload and management
- [ ] Contact form submission
- [ ] Role-based access control
- [ ] Error handling and validation

## 🐛 Troubleshooting

### Common Issues

#### MongoDB Connection Error
- Check if MongoDB is running
- Verify connection string
- Check network connectivity

#### Image Upload Issues
- Verify Cloudinary credentials
- Check file size limits
- Ensure proper file format

#### Email Not Sending
- Check Gmail app password
- Verify SMTP settings
- Check firewall/network restrictions

### Debug Mode
Set `NODE_ENV=development` to see detailed error messages and logs.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions:
- Email: info@cpacharyaclasses.com
- Create an issue in the repository

## 🔄 Updates & Maintenance

### Regular Maintenance Tasks
- Update dependencies
- Monitor MongoDB performance
- Check Cloudinary usage
- Review security settings
- Backup database

### Future Enhancements
- Real-time notifications
- Video streaming support
- Payment integration
- Mobile app development
- Advanced analytics dashboard

---

**Built with ❤️ for CP Acharya Classes** 