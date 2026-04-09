const express = require('express');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const Image = require('../models/Image');
const { protect, authorize, checkOwnership } = require('../middleware/auth');

const router = express.Router();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure Multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Rate limiting for image uploads
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 uploads per windowMs
  message: 'Too many image uploads, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// @desc    Upload single image
// @route   POST /api/images/upload
// @access  Private
router.post('/upload', uploadLimiter, protect, upload.single('image'), [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot be more than 500 characters'),
  body('category')
    .isIn(['classes', 'professors', 'students', 'events', 'facilities', 'other'])
    .withMessage('Invalid category specified'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 20 })
    .withMessage('Each tag must be between 1 and 20 characters')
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

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image'
      });
    }

    const { title, description, category, tags = [], dateTaken } = req.body;

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'cp_acharya',
          resource_type: 'image',
          transformation: [
            { quality: 'auto:good' },
            { fetch_format: 'auto' }
          ]
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(req.file.buffer);
    });

    // Create image record
    const image = await Image.create({
      title,
      description,
      category,
      tags: tags.filter(tag => tag.trim()),
      imageUrl: result.secure_url,
      cloudinaryId: result.public_id,
      thumbnailUrl: result.secure_url.replace('/upload/', '/upload/c_thumb,g_face,h_200,w_200/'),
      originalName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      dimensions: {
        width: result.width,
        height: result.height
      },
      uploadedBy: req.user._id,
      metadata: {
        dateTaken: dateTaken || new Date()
      }
    });

    // Populate user info
    await image.populate('uploadedBy', 'name email');

    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      data: image
    });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Upload multiple images
// @route   POST /api/images/upload-multiple
// @access  Private
router.post('/upload-multiple', uploadLimiter, protect, upload.array('images', 10), [
  body('images.*.title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('images.*.description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot be more than 500 characters'),
  body('images.*.category')
    .isIn(['classes', 'professors', 'students', 'events', 'facilities', 'other'])
    .withMessage('Invalid category specified'),
  body('images.*.tags')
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

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please upload at least one image'
      });
    }

    const imagesData = req.body.images || [];
    const uploadedImages = [];

    // Process each image
    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      const imageData = imagesData[i] || {};

      try {
        // Upload to Cloudinary
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            {
              folder: 'cp_acharya',
              resource_type: 'image',
              transformation: [
                { quality: 'auto:good' },
                { fetch_format: 'auto' }
              ]
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );

          stream.end(file.buffer);
        });

        // Create image record
        const image = await Image.create({
          title: imageData.title || `Image ${i + 1}`,
          description: imageData.description || '',
          category: imageData.category || 'other',
          tags: (imageData.tags || []).filter(tag => tag.trim()),
          imageUrl: result.secure_url,
          cloudinaryId: result.public_id,
          thumbnailUrl: result.secure_url.replace('/upload/', '/upload/c_thumb,g_face,h_200,w_200/'),
          originalName: file.originalname,
          fileSize: file.size,
          mimeType: file.mimetype,
          dimensions: {
            width: result.width,
            height: result.height
          },
          uploadedBy: req.user._id,
          metadata: {
            dateTaken: imageData.dateTaken || new Date()
          }
        });

        await image.populate('uploadedBy', 'name email');
        uploadedImages.push(image);
      } catch (uploadError) {
        console.error(`Error uploading image ${i + 1}:`, uploadError);
        // Continue with other images
      }
    }

    res.status(201).json({
      success: true,
      message: `${uploadedImages.length} images uploaded successfully`,
      data: {
        uploadedImages,
        totalRequested: req.files.length,
        successfullyUploaded: uploadedImages.length
      }
    });
  } catch (error) {
    console.error('Multiple image upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading images',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get all images (public)
// @route   GET /api/images
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 12, 
      category, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query - only show approved and public images
    const query = { isApproved: true, isPublic: true };
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query with pagination
    const images = await Image.find(query)
      .populate('uploadedBy', 'name')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    // Get total count
    const total = await Image.countDocuments(query);

    res.json({
      success: true,
      data: {
        images,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalImages: total,
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get images error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching images',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get single image (public)
// @route   GET /api/images/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const image = await Image.findById(req.params.id)
      .populate('uploadedBy', 'name email')
      .populate('likes.user', 'name')
      .populate('comments.user', 'name');

    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    if (!image.isApproved || !image.isPublic) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    // Increment view count
    await image.incrementViews();

    res.json({
      success: true,
      data: image
    });
  } catch (error) {
    console.error('Get image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Update image
// @route   PUT /api/images/:id
// @access  Private (owner or admin)
router.put('/:id', protect, checkOwnership('Image'), [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot be more than 500 characters'),
  body('category')
    .optional()
    .isIn(['classes', 'professors', 'students', 'events', 'facilities', 'other'])
    .withMessage('Invalid category specified'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean')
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

    const { title, description, category, tags, isPublic } = req.body;
    const updateData = {};

    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (category) updateData.category = category;
    if (tags) updateData.tags = tags.filter(tag => tag.trim());
    if (isPublic !== undefined) updateData.isPublic = isPublic;

    const image = await Image.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('uploadedBy', 'name email');

    res.json({
      success: true,
      message: 'Image updated successfully',
      data: image
    });
  } catch (error) {
    console.error('Update image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Delete image
// @route   DELETE /api/images/:id
// @access  Private (owner or admin)
router.delete('/:id', protect, checkOwnership('Image'), async (req, res) => {
  try {
    const image = req.resource;

    // Delete from Cloudinary
    try {
      await cloudinary.uploader.destroy(image.cloudinaryId);
    } catch (cloudinaryError) {
      console.error('Error deleting from Cloudinary:', cloudinaryError);
      // Continue with database deletion even if Cloudinary fails
    }

    // Delete from database
    await Image.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting image',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Like/unlike image
// @route   POST /api/images/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    if (!image.isApproved || !image.isPublic) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    const hasLiked = image.likes.some(like => like.user.toString() === req.user._id.toString());

    if (hasLiked) {
      await image.removeLike(req.user._id);
      res.json({
        success: true,
        message: 'Image unliked',
        data: { liked: false, likeCount: image.likes.length }
      });
    } else {
      await image.addLike(req.user._id);
      res.json({
        success: true,
        message: 'Image liked',
        data: { liked: true, likeCount: image.likes.length }
      });
    }
  } catch (error) {
    console.error('Like image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing like',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Add comment to image
// @route   POST /api/images/:id/comments
// @access  Private
router.post('/:id/comments', protect, [
  body('content')
    .trim()
    .isLength({ min: 1, max: 300 })
    .withMessage('Comment must be between 1 and 300 characters')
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

    const { content } = req.body;

    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    if (!image.isApproved || !image.isPublic) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    await image.addComment(req.user._id, content);

    const populatedImage = await Image.findById(req.params.id)
      .populate('uploadedBy', 'name email')
      .populate('likes.user', 'name')
      .populate('comments.user', 'name');

    res.json({
      success: true,
      message: 'Comment added successfully',
      data: populatedImage
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding comment',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Get user's images
// @route   GET /api/images/user/me
// @access  Private
router.get('/user/me', protect, async (req, res) => {
  try {
    const { page = 1, limit = 12 } = req.query;

    const images = await Image.find({ uploadedBy: req.user._id })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const total = await Image.countDocuments({ uploadedBy: req.user._id });

    res.json({
      success: true,
      data: {
        images,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalImages: total,
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    console.error('Get user images error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user images',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @desc    Approve/reject image (admin only)
// @route   PUT /api/images/:id/approve
// @access  Private/Admin
router.put('/:id/approve', protect, authorize('admin'), [
  body('isApproved')
    .isBoolean()
    .withMessage('isApproved must be a boolean')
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

    const { isApproved } = req.body;

    const image = await Image.findByIdAndUpdate(
      req.params.id,
      { isApproved },
      { new: true, runValidators: true }
    ).populate('uploadedBy', 'name email');

    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    res.json({
      success: true,
      message: `Image ${isApproved ? 'approved' : 'rejected'} successfully`,
      data: image
    });
  } catch (error) {
    console.error('Approve image error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating image approval status',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;


