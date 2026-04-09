const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const { protect, authorize, checkOwnership } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all published courses (public)
// @route   GET /api/courses
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      category, 
      level,
      search,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query - only show published courses
    const query = { isPublished: true };
    if (category) query.category = category;
    if (level) query.level = level;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { shortDescription: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const courses = await Course.find(query)
      .populate('instructor', 'name email profileImage')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count
    const total = await Course.countDocuments(query);

    res.json({
      success: true,
      data: {
        courses,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalCourses: total,
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching courses',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get featured courses (public)
// @route   GET /api/courses/featured
// @access  Public
router.get('/featured', async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const courses = await Course.find({ 
      isPublished: true, 
      isFeatured: true 
    })
      .populate('instructor', 'name email profileImage')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .exec();

    res.json({
      success: true,
      data: courses
    });
  } catch (error) {
    console.error('Get featured courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching featured courses',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get single course (public)
// @route   GET /api/courses/:slug
// @access  Public
router.get('/:slug', async (req, res) => {
  try {
    const course = await Course.findOne({ 
      slug: req.params.slug,
      isPublished: true 
    })
      .populate('instructor', 'name email profileImage bio')
      .populate('reviews.user', 'name profileImage');

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching course',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Create new course
// @route   POST /api/courses
// @access  Private (teacher or admin)
router.post('/', protect, authorize('teacher', 'admin'), [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 1000 })
    .withMessage('Description must be between 20 and 1000 characters'),
  body('shortDescription')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Short description cannot be more than 200 characters'),
  body('category')
    .isIn(['mathematics', 'science', 'english', 'computer-science', 'arts', 'other'])
    .withMessage('Invalid category specified'),
  body('level')
    .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
    .withMessage('Invalid level specified'),
  body('duration')
    .isFloat({ min: 0.1 })
    .withMessage('Duration must be a positive number'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('originalPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Original price must be a positive number'),
  body('thumbnail')
    .notEmpty()
    .withMessage('Thumbnail is required'),
  body('requirements')
    .optional()
    .isArray()
    .withMessage('Requirements must be an array'),
  body('learningOutcomes')
    .optional()
    .isArray()
    .withMessage('Learning outcomes must be an array'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      title,
      description,
      shortDescription,
      category,
      level,
      duration,
      price,
      originalPrice,
      thumbnail,
      requirements = [],
      learningOutcomes = [],
      tags = [],
      startDate,
      endDate,
      maxStudents
    } = req.body;

    // Create course
    const course = await Course.create({
      title,
      description,
      shortDescription,
      category,
      level,
      duration,
      price,
      originalPrice,
      thumbnail,
      requirements: requirements.filter(req => req.trim()),
      learningOutcomes: learningOutcomes.filter(outcome => outcome.trim()),
      tags: tags.filter(tag => tag.trim()),
      instructor: req.user._id,
      startDate,
      endDate,
      maxStudents: maxStudents ? parseInt(maxStudents) : null
    });

    // Populate instructor info
    await course.populate('instructor', 'name email profileImage');

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: course
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating course',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (instructor or admin)
router.put('/:id', protect, checkOwnership('Course'), [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 20, max: 1000 })
    .withMessage('Description must be between 20 and 1000 characters'),
  body('shortDescription')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Short description cannot be more than 200 characters'),
  body('category')
    .optional()
    .isIn(['mathematics', 'science', 'english', 'computer-science', 'arts', 'other'])
    .withMessage('Invalid category specified'),
  body('level')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced', 'expert'])
    .withMessage('Invalid level specified'),
  body('duration')
    .optional()
    .isFloat({ min: 0.1 })
    .withMessage('Duration must be a positive number'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('originalPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Original price must be a positive number'),
  body('thumbnail')
    .optional()
    .notEmpty()
    .withMessage('Thumbnail cannot be empty if provided'),
  body('requirements')
    .optional()
    .isArray()
    .withMessage('Requirements must be an array'),
  body('learningOutcomes')
    .optional()
    .isArray()
    .withMessage('Learning outcomes must be an array'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const {
      title,
      description,
      shortDescription,
      category,
      level,
      duration,
      price,
      originalPrice,
      thumbnail,
      requirements,
      learningOutcomes,
      tags,
      startDate,
      endDate,
      maxStudents
    } = req.body;

    const updateData = {};

    if (title) updateData.title = title;
    if (description) updateData.description = description;
    if (shortDescription !== undefined) updateData.shortDescription = shortDescription;
    if (category) updateData.category = category;
    if (level) updateData.level = level;
    if (duration) updateData.duration = duration;
    if (price) updateData.price = price;
    if (originalPrice !== undefined) updateData.originalPrice = originalPrice;
    if (thumbnail) updateData.thumbnail = thumbnail;
    if (requirements) updateData.requirements = requirements.filter(req => req.trim());
    if (learningOutcomes) updateData.learningOutcomes = learningOutcomes.filter(outcome => outcome.trim());
    if (tags) updateData.tags = tags.filter(tag => tag.trim());
    if (startDate !== undefined) updateData.startDate = startDate;
    if (endDate !== undefined) updateData.endDate = endDate;
    if (maxStudents !== undefined) updateData.maxStudents = maxStudents ? parseInt(maxStudents) : null;

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('instructor', 'name email profileImage');

    res.json({
      success: true,
      message: 'Course updated successfully',
      data: course
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating course',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (instructor or admin)
router.delete('/:id', protect, checkOwnership('Course'), async (req, res) => {
  try {
    const course = req.resource;

    // Check if course has enrolled students
    if (course.currentStudents > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete course with enrolled students'
      });
    }

    await Course.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting course',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Publish/unpublish course
// @route   PUT /api/courses/:id/publish
// @access  Private (instructor or admin)
router.put('/:id/publish', protect, checkOwnership('Course'), [
  body('isPublished')
    .isBoolean()
    .withMessage('isPublished must be a boolean')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { isPublished } = req.body;

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { isPublished },
      { new: true, runValidators: true }
    ).populate('instructor', 'name email profileImage');

    res.json({
      success: true,
      message: `Course ${isPublished ? 'published' : 'unpublished'} successfully`,
      data: course
    });
  } catch (error) {
    console.error('Publish course error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating course publication status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Feature/unfeature course
// @route   PUT /api/courses/:id/feature
// @access  Private (admin only)
router.put('/:id/feature', protect, authorize('admin'), [
  body('isFeatured')
    .isBoolean()
    .withMessage('isFeatured must be a boolean')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { isFeatured } = req.body;

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { isFeatured },
      { new: true, runValidators: true }
    ).populate('instructor', 'name email profileImage');

    res.json({
      success: true,
      message: `Course ${isFeatured ? 'featured' : 'unfeatured'} successfully`,
      data: course
    });
  } catch (error) {
    console.error('Feature course error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating course feature status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Add course material
// @route   POST /api/courses/:id/materials
// @access  Private (instructor or admin)
router.post('/:id/materials', protect, checkOwnership('Course'), [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('type')
    .isIn(['pdf', 'video', 'audio', 'link', 'other'])
    .withMessage('Invalid material type specified'),
  body('url')
    .notEmpty()
    .withMessage('URL is required'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description cannot be more than 200 characters'),
  body('isFree')
    .optional()
    .isBoolean()
    .withMessage('isFree must be a boolean')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { title, type, url, description, isFree = false } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    course.materials.push({
      title,
      type,
      url,
      description,
      isFree
    });

    await course.save();

    const populatedCourse = await Course.findById(req.params.id)
      .populate('instructor', 'name email profileImage');

    res.json({
      success: true,
      message: 'Material added successfully',
      data: populatedCourse
    });
  } catch (error) {
    console.error('Add material error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding material',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Add course review
// @route   POST /api/courses/:id/reviews
// @access  Private
router.post('/:id/reviews', protect, [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment cannot be more than 500 characters')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { rating, comment } = req.body;

    const course = await Course.findOne({ 
      slug: req.params.id,
      isPublished: true 
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    await course.addReview(req.user._id, rating, comment);

    const populatedCourse = await Course.findOne({ slug: req.params.id })
      .populate('instructor', 'name email profileImage')
      .populate('reviews.user', 'name profileImage');

    res.json({
      success: true,
      message: 'Review added successfully',
      data: populatedCourse
    });
  } catch (error) {
    console.error('Add review error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding review',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get instructor's courses
// @route   GET /api/courses/instructor/me
// @access  Private (teacher or admin)
router.get('/instructor/me', protect, authorize('teacher', 'admin'), async (req, res) => {
  try {
    const { page = 1, limit = 12, status } = req.query;

    // Build query
    const query = { instructor: req.user._id };
    if (status) query.status = status;

    const courses = await Course.find(query)
      .populate('instructor', 'name email profileImage')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Course.countDocuments(query);

    res.json({
      success: true,
      data: {
        courses,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalCourses: total,
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get instructor courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching instructor courses',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get course statistics (admin only)
// @route   GET /api/courses/stats/overview
// @access  Private/Admin
router.get('/stats/overview', protect, authorize('admin'), async (req, res) => {
  try {
    const totalCourses = await Course.countDocuments();
    const publishedCourses = await Course.countDocuments({ isPublished: true });
    const draftCourses = await Course.countDocuments({ isPublished: false });
    const featuredCourses = await Course.countDocuments({ isFeatured: true });

    const totalEnrollments = await Course.aggregate([
      { $group: { _id: null, total: { $sum: '$enrollmentCount' } } }
    ]);

    const categoryStats = await Course.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const levelStats = await Course.aggregate([
      { $group: { _id: '$level', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        totalCourses,
        publishedCourses,
        draftCourses,
        featuredCourses,
        totalEnrollments: totalEnrollments[0]?.total || 0,
        categoryStats,
        levelStats
      }
    });
  } catch (error) {
    console.error('Get course stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching course statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;


