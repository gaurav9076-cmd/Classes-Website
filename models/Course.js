const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a course title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  description: {
    type: String,
    required: [true, 'Please provide a course description'],
    trim: true,
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  shortDescription: {
    type: String,
    trim: true,
    maxlength: [200, 'Short description cannot be more than 200 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['mathematics', 'science', 'english', 'computer-science', 'arts', 'other'],
    default: 'other'
  },
  level: {
    type: String,
    required: [true, 'Please select a difficulty level'],
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    default: 'beginner'
  },
  duration: {
    type: Number, // in hours
    required: [true, 'Please provide course duration']
  },
  price: {
    type: Number,
    required: [true, 'Please provide course price'],
    min: [0, 'Price cannot be negative']
  },
  originalPrice: {
    type: Number,
    min: [0, 'Original price cannot be negative']
  },
  discount: {
    type: Number,
    min: [0, 'Discount cannot be negative'],
    max: [100, 'Discount cannot exceed 100%']
  },
  instructor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please provide an instructor']
  },
  thumbnail: {
    type: String,
    required: [true, 'Please provide a course thumbnail']
  },
  images: [{
    url: String,
    caption: String,
    alt: String
  }],
  syllabus: [{
    title: String,
    description: String,
    duration: Number, // in minutes
    materials: [String]
  }],
  requirements: [String],
  learningOutcomes: [String],
  materials: [{
    title: String,
    type: {
      type: String,
      enum: ['pdf', 'video', 'audio', 'link', 'other']
    },
    url: String,
    description: String,
    isFree: {
      type: Boolean,
      default: false
    }
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: [500, 'Review comment cannot be more than 500 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  startDate: Date,
  endDate: Date,
  maxStudents: Number,
  currentStudents: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes for better query performance
courseSchema.index({ slug: 1 });
courseSchema.index({ category: 1, level: 1, isPublished: 1 });
courseSchema.index({ instructor: 1 });
courseSchema.index({ tags: 1 });
courseSchema.index({ isFeatured: 1, isPublished: 1 });
courseSchema.index({ price: 1 });
courseSchema.index({ rating: 1 });

// Virtual for formatted price
courseSchema.virtual('formattedPrice').get(function() {
  return `₹${this.price.toFixed(2)}`;
});

// Virtual for formatted original price
courseSchema.virtual('formattedOriginalPrice').get(function() {
  if (this.originalPrice) {
    return `₹${this.originalPrice.toFixed(2)}`;
  }
  return null;
});

// Virtual for discount percentage
courseSchema.virtual('discountPercentage').get(function() {
  if (this.originalPrice && this.originalPrice > this.price) {
    return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  return 0;
});

// Virtual for formatted duration
courseSchema.virtual('formattedDuration').get(function() {
  if (this.duration < 1) {
    return `${Math.round(this.duration * 60)} minutes`;
  }
  if (this.duration === 1) {
    return '1 hour';
  }
  return `${this.duration} hours`;
});

// Virtual for enrollment status
courseSchema.virtual('isFull').get(function() {
  return this.maxStudents ? this.currentStudents >= this.maxStudents : false;
});

// Virtual for available spots
courseSchema.virtual('availableSpots').get(function() {
  if (!this.maxStudents) return null;
  return Math.max(0, this.maxStudents - this.currentStudents);
});

// Ensure virtual fields are serialized
courseSchema.set('toJSON', { virtuals: true });

// Method to update rating
courseSchema.methods.updateRating = function() {
  if (this.reviews.length === 0) {
    this.rating.average = 0;
    this.rating.count = 0;
  } else {
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.rating.average = totalRating / this.reviews.length;
    this.rating.count = this.reviews.length;
  }
  return this.save();
};

// Method to add review
courseSchema.methods.addReview = function(userId, rating, comment) {
  // Remove existing review by same user
  this.reviews = this.reviews.filter(review => review.user.toString() !== userId.toString());
  
  // Add new review
  this.reviews.push({ user: userId, rating, comment });
  
  // Update rating
  return this.updateRating();
};

// Method to increment enrollment
courseSchema.methods.incrementEnrollment = function() {
  this.enrollmentCount += 1;
  this.currentStudents += 1;
  return this.save();
};

// Pre-save middleware to generate slug
courseSchema.pre('save', function(next) {
  if (!this.isModified('title')) {
    return next();
  }
  
  this.slug = this.title
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim('-');
    
  next();
});

module.exports = mongoose.model('Course', courseSchema);


