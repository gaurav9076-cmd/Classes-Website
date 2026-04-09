# 🚀 Quick Start Guide - CP Acharya Classes Backend

## ⚡ Get Running in 5 Minutes

### 1. Install Node.js
- Download from: https://nodejs.org/
- Choose LTS version (recommended)

### 2. Install MongoDB
**Option A: Local Installation**
- Download from: https://www.mongodb.com/try/download/community
- Install and start MongoDB service

**Option B: MongoDB Atlas (Cloud)**
- Go to: https://www.mongodb.com/atlas
- Create free account and cluster
- Get connection string

### 3. Quick Setup
```bash
# Navigate to project folder
cd MyApplication2

# Install dependencies
npm install

# Update config.env with your credentials
# (see config.env file for what to fill)

# Start the server
npm run dev
```

### 4. Essential Environment Variables
Edit `config.env` file:

```env
# MongoDB (choose one)
MONGODB_URI=mongodb://localhost:27017/cp_acharya_db
# OR for Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/cp_acharya_db

# JWT Secret (any random string)
JWT_SECRET=your_super_secret_key_here

# Email (Gmail)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

# Cloudinary (optional for now)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 5. Test the API
Open your browser and go to: `http://localhost:5000`

You should see your website with full backend functionality!

## 🔧 What's Working Now

✅ **User Registration & Login**
- `/api/auth/register` - Create new accounts
- `/api/auth/login` - User authentication
- JWT token-based security

✅ **Contact Form**
- `/api/contact` - Submit inquiries
- Email notifications
- Admin dashboard

✅ **Image Upload**
- `/api/images/upload` - Upload images
- Cloudinary integration
- Image management

✅ **Course Management**
- `/api/courses` - Create/manage courses
- Student enrollment
- Reviews and ratings

## 🚨 Common Issues & Solutions

### "MongoDB connection failed"
- Check if MongoDB is running
- Verify connection string in config.env
- For Atlas: Check network access settings

### "Email not sending"
- Verify Gmail app password
- Check 2FA is enabled on Gmail
- Update EMAIL_USER and EMAIL_PASS

### "Image upload failed"
- Cloudinary credentials not set up
- Check file size (max 10MB)
- Ensure image format is supported

## 📱 Test Your Backend

### 1. Test User Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### 2. Test Contact Form
```bash
curl -X POST http://localhost:5000/api/contact \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "subject": "Test Message",
    "message": "This is a test message"
  }'
```

### 3. Test Image Upload (requires login)
```bash
# First login to get token
# Then use token in Authorization header
```

## 🌟 Next Steps

1. **Set up Cloudinary** for image storage
2. **Configure Gmail** for email notifications
3. **Customize content** for your specific needs
4. **Deploy to production** when ready

## 📞 Need Help?

- Check the full README.md for detailed documentation
- Review the API endpoints in the routes folder
- Check server logs for error messages

---

**🎉 Congratulations! Your CP Acharya Classes backend is now running!**


