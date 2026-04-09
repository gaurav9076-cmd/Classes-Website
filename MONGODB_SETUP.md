# 🗄️ MongoDB Setup Guide for CP Acharya Classes

## 🎯 **Quick Start (Choose One Option)**

### **Option A: MongoDB Atlas (Cloud - Easiest)**
### **Option B: Local MongoDB Installation**

---

## ☁️ **Option A: MongoDB Atlas (Recommended)**

### **Step 1: Create MongoDB Atlas Account**
1. Visit [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Click "Try Free" → "Create Account"
3. Fill in your details and verify email

### **Step 2: Create a Cluster**
1. Click "Build a Database"
2. Choose "FREE" tier (M0)
3. Select cloud provider (AWS/Google Cloud/Azure)
4. Choose region (closest to you)
5. Click "Create"

### **Step 3: Set Up Database Access**
1. Go to "Database Access" in left sidebar
2. Click "Add New Database User"
3. Create username and password (save these!)
4. Select "Read and write to any database"
5. Click "Add User"

### **Step 4: Set Up Network Access**
1. Go to "Network Access" in left sidebar
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for development)
4. Click "Confirm"

### **Step 5: Get Connection String**
1. Go back to "Database" in left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string

### **Step 6: Update Your Config**
Edit `MyApplication2/config.env`:

```env
# MongoDB Configuration
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/cp_acharya_db
```

**Replace:**
- `YOUR_USERNAME` with your Atlas username
- `YOUR_PASSWORD` with your Atlas password
- `cluster0.xxxxx.mongodb.net` with your actual cluster URL

---

## 💻 **Option B: Local MongoDB Installation**

### **Step 1: Download MongoDB Community Server**
1. Go to [MongoDB Download Center](https://www.mongodb.com/try/download/community)
2. Select:
   - Version: Latest (7.0+)
   - Platform: Windows
   - Package: MSI
3. Click "Download"

### **Step 2: Install MongoDB**
1. Run the downloaded MSI file
2. Choose "Complete" installation
3. Install MongoDB Compass (GUI tool) when prompted
4. Complete installation

### **Step 3: Verify Installation**
1. Open Command Prompt as Administrator
2. Check if MongoDB is running:
   ```cmd
   net start MongoDB
   ```
3. If not running, start it:
   ```cmd
   net start MongoDB
   ```

### **Step 4: Your Config is Already Set**
Your `config.env` already has the correct local MongoDB URI:
```env
MONGODB_URI=mongodb://localhost:27017/cp_acharya_db
```

---

## 🧪 **Test Your Connection**

### **Step 1: Start Your Application**
1. Navigate to `MyApplication2` folder
2. Double-click `start.bat` or run:
   ```bash
   npm run dev
   ```

### **Step 2: Check Console Output**
You should see:
```
✅ Connected to MongoDB successfully
🚀 Server running on port 5000
```

### **Step 3: If Connection Fails**
- Check if MongoDB is running
- Verify connection string in `config.env`
- Check firewall settings
- Ensure network access (for Atlas)

---

## 🔐 **Security Best Practices**

### **For Production:**
1. **Never commit** `config.env` to git
2. Use **strong passwords** for database users
3. **Restrict IP access** in Atlas
4. Use **environment variables** on hosting platforms

### **For Development:**
1. Use **local MongoDB** or **Atlas free tier**
2. **Allow all IPs** for easy testing
3. Use **simple passwords** (not production)

---

## 🆘 **Troubleshooting**

### **Common Issues:**

#### **"ECONNREFUSED" Error**
- MongoDB service not running
- Wrong port number
- Firewall blocking connection

#### **"Authentication Failed" Error**
- Wrong username/password
- User doesn't have proper permissions
- Database name mismatch

#### **"Network Timeout" Error**
- Internet connection issues
- Atlas cluster down
- Wrong connection string

### **Solutions:**
1. **Check MongoDB status**
2. **Verify connection string**
3. **Test with MongoDB Compass**
4. **Check network/firewall**

---

## 📱 **MongoDB Compass (Optional GUI)**

### **Install MongoDB Compass:**
1. Download from [MongoDB Compass](https://www.mongodb.com/try/download/compass)
2. Install and connect using your connection string
3. Browse databases, collections, and documents visually

### **Benefits:**
- Visual database management
- Easy data inspection
- Query building
- Performance monitoring

---

## 🎉 **You're Ready!**

Once you see:
```
✅ Connected to MongoDB successfully
```

Your application is connected and ready to:
- Store user accounts
- Save contact form submissions
- Store uploaded images
- Manage courses
- Handle reviews and feedback

## 🚀 **Next Steps:**
1. **Test the application** at `http://localhost:5000`
2. **Submit some test data** through the forms
3. **Check MongoDB** to see your data
4. **Explore the admin features**

---

**Need Help?** Check the console output for specific error messages!


