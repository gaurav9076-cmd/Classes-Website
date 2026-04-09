# CP Acharya Classes – Blackbook

Author: Chandraprakash Yadav

Academic Year: 2024–2025


## Certificate

This is to certify that the project titled “CP Acharya Classes – Educational Web Platform” has been carried out by Chandraprakash Yadav under the guidance of the faculty and is submitted in partial fulfillment of the requirements for the award of the degree.


## Acknowledgements

I would like to thank my mentors, peers, and family for guidance and support throughout the project. Special thanks to the teaching staff for continual feedback on usability and pedagogy-oriented features.


## Abstract

The CP Acharya Classes web platform is a full‑stack application that showcases institute information, courses, faculty, an image gallery, and a reviews/feedback system. The frontend is built as a responsive single-page site using Tailwind CSS and vanilla JavaScript. The backend (Node.js, Express, MongoDB) provides authentication, course management, image handling, and feedback APIs. The platform focuses on accessibility, performance, and secure data handling with structured models, validation, and middleware. This blackbook documents system analysis, design, implementation, testing, and deployment considerations.


## Problem Statement

Small-to-mid sized coaching institutes need an online presence that is maintainable and extensible. Typical requirements include publishing courses, showcasing faculty, collecting inquiries, storing media, and gathering student feedback. Manual workflows (WhatsApp, spreadsheets, and ad‑hoc forms) lead to scattered data and security risks. The objective is to build a centralized, secure, user-friendly platform that supports public content, authenticated actions, and an admin-ready backend.


## Objectives

- Provide a modern responsive website for CP Acharya Classes
- Display courses with categories, levels, and rich metadata
- Showcase faculty profile(s) and an image gallery
- Collect inquiries via a contact form
- Collect reviews and general feedback, with moderation capability
- Support authentication for future teacher/student dashboards
- Ensure security (rate limiting, input validation, secure headers)
- Design a clean API and database schema for future expansion


## Scope

- Public website pages: Home, About, Courses, Faculty, Gallery, Reviews, Feedback, Contact
- Image preview, basic gallery filter UI, and modal viewing
- API endpoints for auth, courses, images, feedback, contact
- MongoDB models for `User`, `Course`, `Image`, `Feedback`, `Contact`
- Baseline admin-readiness (models, routes, validations) for future dashboards


## System Study and Feasibility

### Operational Feasibility

- UI uses common web patterns; minimal training needed
- Content updates can be automated with simple CMS additions later

### Technical Feasibility

- Stack is common: Node.js, Express, MongoDB
- Tailwind-based UI enables rapid iteration

### Economic Feasibility

- Open-source libraries reduce cost
- Cloud options: free tiers for hosting and managed MongoDB


## Software Requirements

- OS: Windows 10/11 or macOS/Linux
- Node.js >= 18, npm or yarn
- MongoDB (local or Atlas)
- Browser: Chrome/Edge/Firefox (latest)


## Hardware Requirements

- Development: Quad‑core CPU, 8 GB RAM (minimum), SSD
- Production: 1 vCPU, 1 GB RAM (minimum), scalable as traffic grows


## System Architecture

### High-Level Architecture

- Client (HTML + Tailwind + JS) invokes REST APIs under `/api`
- Server (Express) handles routing, validation, and security middleware
- Database (MongoDB) persists users, courses, images, feedback, and contacts

### Modules

- Auth: registration, login, profile
- Courses: listing, featured, metadata
- Images: upload (future), listing, filtering, metadata
- Feedback: reviews and general feedback
- Contact: inquiries with statuses


## Technology Stack

- Frontend: HTML5, Tailwind CSS (via CDN), Vanilla JavaScript
- Backend: Node.js, Express, Mongoose
- Database: MongoDB
- Security: Helmet, CORS, Rate limiting, JWT (planned)
- Utilities: Multer (uploads), Cloudinary SDK (planned), Nodemailer (emails)


## Detailed Design

### Frontend Structure

- `index.html`: Single-page layout with sections: `#home`, `#about`, `#courses`, `#faculty`, `#gallery`, `#reviews`, `#feedback`, `#contact`
- `script.js`: Initialization, smooth scrolling, image gallery, feedback handling, notifications, API helpers
- `styles.css`: Additional animations and print styles (optional; Tailwind provides most styling)

### Navigation and UX

- Sticky top nav, mobile menu, smooth anchor scrolling
- Consistent color scheme: primary `#2563eb`, secondary `#1e40af`, accent `#f59e0b`
- Components: cards, buttons, modals, badges

### Image Handling (Frontend)

- Local preview for client‑side uploads
- Filter chips: all/classes/professors/students/events/facilities
- Modal viewer for enlarged images with caption

### Reviews & Feedback (Frontend)

- Feedback form with conditional rating for review type
- Star rating component with hover and selection
- Paginated loading of reviews


## Database Design

The database uses MongoDB with Mongoose schemas. Key models:

### User

- Fields: name, email (unique), password (hashed), role (student/teacher/admin), phone, address, profileImage, isActive, lastLogin
- Methods: `comparePassword`, `generateAuthToken`, `toJSON` (hides password)

### Course

- Fields: title, slug, description, shortDescription, category, level, duration, price, originalPrice, discount, instructor (ref User), thumbnail, images, syllabus, requirements, learningOutcomes, materials, tags, isPublished/Featured, enrollmentCount, rating, reviews, status, startDate, endDate, maxStudents, currentStudents
- Virtuals: formattedPrice, formattedOriginalPrice, discountPercentage, formattedDuration, isFull, availableSpots
- Methods: `updateRating`, `addReview`, `incrementEnrollment`

### Image

- Fields: title, description, category, tags, imageUrl, cloudinaryId, thumbnailUrl, originalName, fileSize, mimeType, dimensions, uploadedBy (ref User), isApproved, isPublic, views, likes, comments, metadata
- Virtuals: likeCount, commentCount, formattedFileSize, formattedDate
- Methods: `incrementViews`, `addLike`, `removeLike`, `addComment`

### Feedback

- Fields: name, email, type (review/feedback), rating (1–5 for reviews), message, isApproved, submittedBy (ref User)
- Hook: validate rating when type is review

### Contact

- Fields: name, email, phone, subject, message, status, priority, tags, assignedTo, notes, isSpam
- Virtuals: formattedDate


## API Design

Base URL (development): `http://localhost:5000/api`

### Auth

- POST `/auth/register`: { name, email, password, role }
- POST `/auth/login`: { email, password }
- GET `/auth/me`: Authenticated profile

### Courses

- GET `/courses`: list with filters and pagination
- GET `/courses/featured?limit=n`: featured courses

### Images

- GET `/images`: list with filters (category)
- POST `/images/upload`: upload single (multipart/form-data)
- POST `/images/upload-multiple`: upload multiple

### Feedback

- GET `/feedback?type=review`: list reviews
- POST `/feedback`: submit review or general feedback

### Contact

- POST `/contact`: submit inquiry


## Security Design

- Helmet for secure headers
- CORS with environment-based origin allow-list
- Rate limiting on `/api/*`
- Input validation with `express-validator` (in routes)
- Password hashing (bcrypt), JWT issuance (in `User` model), token validation (route middleware – planned)
- Error handler hides stack traces in production


## Implementation Details

### Frontend Initialization (script.js)

- Bootstraps mobile menu and smooth scrolling
- Initializes image gallery filters, load-more pagination, and modal viewer
- Initializes feedback form, star rating widget, and review pagination
- Provides a notification system with variants: success, error, info, warning

### Static Assets

- Faculty image: `images/sir.jpg` displayed in the Faculty section and sample card in Gallery

### Backend Server (server.js)

- Express app with security middleware, JSON body parser, static file serving
- API routers mounted under `/api`
- SPA fallback serves `index.html`
- MongoDB connection with environment-driven configuration


## Algorithms and Flow

### Review Submission Flow

1) User selects type (review/feedback)
2) If review, rating becomes mandatory (front + back validation)
3) Form is POSTed to `/api/feedback`
4) Server validates, persists, returns success
5) UI shows success message and refreshes reviews

### Image Listing Flow

1) Frontend calls `/api/images?page=n&category=...`
2) Server returns paginated `items` with `pagination` meta
3) UI appends or replaces cards; updates Load More state


## Testing Strategy

- Unit: Model methods (rating aggregation, likes)
- Integration: Routes for auth, feedback, contact, images
- UI: Manual exploratory testing for navigation, forms, modals, filters
- Performance: Lighthouse pass (CDN Tailwind, lazy images)
- Security: Verify CORS, rate limiting responses, input constraints


## Test Cases (Samples)

1) Feedback without rating when type=review → 400 validation error
2) Contact with invalid email → 400 validation error
3) Images page increments and cards append on Load More → true
4) Auth: invalid credentials → 401
5) CORS: blocked origin in production mode → rejected


## Results

- Responsive UI verified across mobile/desktop breakpoints
- Image gallery functional with filters and modal viewer
- Feedback form with dynamic rating and success notification
- Backend routes designed and ready; easy to integrate with a dashboard


## Performance Considerations

- Lazy-loading images via `loading="lazy"`
- CDN Tailwind CSS for faster first paint
- Minimal JavaScript, deferred initialization


## Deployment Plan

### Google Cloud Platform Deployment

The project is configured for deployment on Google Cloud Platform using two primary options:

#### Option 1: Google App Engine (Recommended)
- **Configuration**: `app.yaml` with Node.js 18 runtime
- **Scaling**: Automatic scaling (0-10 instances) with CPU utilization target
- **Health Checks**: Readiness and liveness checks configured
- **Cost**: Free tier includes 28 instance hours per day
- **Deployment**: `gcloud app deploy`

#### Option 2: Google Cloud Run
- **Configuration**: `Dockerfile` with multi-stage build
- **Scaling**: Pay-per-request model with automatic scaling
- **Container**: Dockerized Node.js application
- **Cost**: Free tier available, pay only for requests
- **Deployment**: `gcloud run deploy`

### Infrastructure Components
- **Backend**: Node.js/Express on Google Cloud Platform
- **Database**: MongoDB Atlas (free tier: 512MB storage)
- **Static Assets**: Served by Express static middleware
- **Environment**: Production environment variables via Google Cloud
- **Security**: CORS, rate limiting, Helmet headers configured

### Deployment Files
- `app.yaml`: App Engine configuration with environment variables
- `Dockerfile`: Container configuration for Cloud Run
- `healthcheck.js`: Health monitoring script
- `.dockerignore`: Build optimization
- `production.env`: Environment variables template
- `DEPLOYMENT_GUIDE.md`: Complete deployment documentation


## Future Enhancements

- Role‑based dashboards for students/teachers
- CMS for courses and announcements
- Cloudinary integration for production image storage
- Admin panel for moderation of images and reviews
- Email service integration for contact responses
- Internationalization (i18n)
- CI/CD pipeline with GitHub Actions for automated deployment
- Advanced monitoring and alerting with Google Cloud Monitoring
- Caching layer with Redis for improved performance
- CDN integration for static asset delivery


## Conclusion

The project delivers a structured, extensible foundation for an educational institute platform with strong emphasis on modularity, security, and user experience. The documented architecture, database schema, and API design enable straightforward evolution towards a full LMS or institute management system.


## Bibliography

- Express.js documentation – expressjs.com
- MongoDB & Mongoose documentation – mongodb.com, mongoosejs.com
- Tailwind CSS documentation – tailwindcss.com
- MDN Web Docs – developer.mozilla.org


## Appendix A: Key Source Files (Excerpts)

```text
index.html – UI layout (navigation, sections, gallery, feedback)
script.js  – UI logic, API hooks, notifications, image/review flows
styles.css – Additional animations, print styles
server.js  – Express app: security, static hosting, API mount, MongoDB
models/    – Mongoose schemas for User, Course, Image, Feedback, Contact
routes/    – Express routers for auth, contact, images, courses, feedback

Deployment Files:
app.yaml           – Google App Engine configuration
Dockerfile         – Container configuration for Cloud Run
healthcheck.js     – Health monitoring script
.dockerignore      – Docker build optimization
production.env     – Production environment variables template
DEPLOYMENT_GUIDE.md – Complete deployment documentation
```

### Server entry (server.js) – Overview

```text
Helmet, CORS, Rate Limit → /api limiter
Static Serve `__dirname` → SPA fallback to index.html
Routers: /api/auth, /api/contact, /api/images, /api/courses, /api/feedback
MongoDB connect via MONGODB_URI, logs on success, exits on failure
```

### Models – Highlights

```text
User: bcrypt hash pre-save, JWT issue, password hidden in JSON
Course: rich metadata, computed virtuals, rating aggregation, reviews
Image: moderation flags, interactions (likes/comments), file metadata
Feedback: type‑bound validation for rating, indexes for moderation
Contact: statuses, priorities, notes, spam flags, formattedDate
```

### Frontend – Highlights

```text
Navigation with smooth scroll; responsive sections; gallery filters and modal
Feedback form with rating widget; notification system; load-more pagination
```

## Appendix B: Installation & Run Guide

### Local Development

1. Install Node.js (>= 18) and MongoDB (or use MongoDB Atlas)
2. In project root, run:
   - npm install
   - Create `config.env` with:
     - PORT=5000
     - NODE_ENV=development
     - MONGODB_URI=mongodb://localhost:27017/cp_acharya_db
     - JWT_SECRET=your_secret
     - JWT_EXPIRE=7d
     - RATE_LIMIT_WINDOW_MS=900000
     - RATE_LIMIT_MAX_REQUESTS=100
3. Start backend: `npm run dev` or `npm start`
4. Open `http://localhost:5000` in browser

Note: During static preview, you can also use `python -m http.server 5500` and open `http://localhost:5500`, but API calls will require the Node server at port 5000 or adjusted CORS and API base.

### Google Cloud Deployment

#### Prerequisites
- Google Cloud Account
- Google Cloud CLI installed
- MongoDB Atlas account

#### App Engine Deployment (Recommended)
1. **Initialize App Engine**:
   ```bash
   gcloud app create --region=us-central
   ```

2. **Configure Environment**:
   - Copy `production.env` to `.env`
   - Update MongoDB Atlas connection string
   - Set secure JWT secret

3. **Deploy**:
   ```bash
   gcloud app deploy
   ```

4. **Access Application**:
   ```bash
   gcloud app browse
   ```

#### Cloud Run Deployment (Alternative)
1. **Build and Deploy**:
   ```bash
   gcloud builds submit --tag gcr.io/PROJECT-ID/cp-acharya-classes
   gcloud run deploy cp-acharya-classes \
     --image gcr.io/PROJECT-ID/cp-acharya-classes \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

#### Cost Optimization
- **App Engine**: Free tier (28 instance hours/day)
- **Cloud Run**: Pay-per-request model
- **MongoDB Atlas**: Free tier (512MB storage)
- **Total**: $0 for small to medium traffic

### Exporting the Blackbook to PDF

- Use VS Code Markdown PDF extension or browser Print to PDF
- Recommended settings: A4, 1.0–1.25 line height, include headings & TOC if your PDF tool supports it
- Add your institute logo and signature pages as needed


## Appendix C: Screenshots (Placeholders)

- Home page hero
- Courses cards
- Faculty section with `images/sir.jpg`
- Gallery with filters and modal
- Reviews & Feedback form
- Contact form

Insert screenshots into `docs/screenshots/` and reference them in this blackbook before exporting to PDF.


