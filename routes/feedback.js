const express = require('express');
const { body, validationResult } = require('express-validator');
const Feedback = require('../models/Feedback');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Submit feedback (general) or review (with rating)
// @route   POST /api/feedback
// @access  Public (optional auth)
router.post('/', [
	body('type').isIn(['review', 'feedback']).withMessage('Type must be review or feedback'),
	body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
	body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
	body('message').trim().isLength({ min: 10, max: 1000 }).withMessage('Message must be 10-1000 characters'),
	body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5')
], async (req, res) => {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ success: false, message: 'Validation errors', errors: errors.array() });
		}

		const { type, name, email, message, rating } = req.body;
		const payload = { type, name, email, message };
		if (type === 'review') payload.rating = rating;
		if (req.user) payload.submittedBy = req.user._id;

		const feedback = await Feedback.create(payload);
		res.status(201).json({ success: true, message: 'Thank you! Your submission is awaiting approval.', data: feedback });
	} catch (error) {
		console.error('Create feedback error:', error);
		res.status(500).json({ success: false, message: 'Error submitting feedback' });
	}
});

// @desc    Public list of approved feedback (reviews or general)
// @route   GET /api/feedback
// @access  Public
router.get('/', async (req, res) => {
	try {
		const { type, page = 1, limit = 10 } = req.query;
		const query = { isApproved: true };
		if (type) query.type = type;

		const items = await Feedback.find(query)
			.sort({ createdAt: -1 })
			.limit(parseInt(limit))
			.skip((parseInt(page) - 1) * parseInt(limit));

		const total = await Feedback.countDocuments(query);

		res.json({ success: true, data: { items, pagination: { currentPage: parseInt(page), totalPages: Math.ceil(total / limit), total } } });
	} catch (error) {
		console.error('List feedback error:', error);
		res.status(500).json({ success: false, message: 'Error fetching feedback' });
	}
});

// @desc    Admin: list all submissions (any status)
// @route   GET /api/feedback/admin
// @access  Private/Admin
router.get('/admin', protect, authorize('admin'), async (req, res) => {
	try {
		const { type, isApproved, page = 1, limit = 20 } = req.query;
		const query = {};
		if (type) query.type = type;
		if (isApproved !== undefined) query.isApproved = isApproved === 'true';

		const items = await Feedback.find(query)
			.sort({ createdAt: -1 })
			.limit(parseInt(limit))
			.skip((parseInt(page) - 1) * parseInt(limit));

		const total = await Feedback.countDocuments(query);

		res.json({ success: true, data: { items, pagination: { currentPage: parseInt(page), totalPages: Math.ceil(total / limit), total } } });
	} catch (error) {
		console.error('Admin list feedback error:', error);
		res.status(500).json({ success: false, message: 'Error fetching feedback' });
	}
});

// @desc    Admin: approve/reject feedback
// @route   PUT /api/feedback/:id/approve
// @access  Private/Admin
router.put('/:id/approve', protect, authorize('admin'), [
	body('isApproved').isBoolean().withMessage('isApproved must be boolean')
], async (req, res) => {
	try {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({ success: false, message: 'Validation errors', errors: errors.array() });
		}
		const { isApproved } = req.body;
		const updated = await Feedback.findByIdAndUpdate(req.params.id, { isApproved }, { new: true });
		if (!updated) return res.status(404).json({ success: false, message: 'Item not found' });
		res.json({ success: true, message: `Submission ${isApproved ? 'approved' : 'rejected'}`, data: updated });
	} catch (error) {
		console.error('Approve feedback error:', error);
		res.status(500).json({ success: false, message: 'Error updating feedback' });
	}
});

module.exports = router;


