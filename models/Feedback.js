const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
	name: {
		type: String,
		required: [true, 'Please provide your name'],
		trim: true,
		maxlength: [50, 'Name cannot be more than 50 characters']
	},
	email: {
		type: String,
		trim: true,
		lowercase: true,
		match: [
			/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
			'Please provide a valid email'
		],
	},
	type: {
		type: String,
		enum: ['review', 'feedback'],
		required: true,
	},
	rating: {
		type: Number,
		min: [1, 'Rating must be at least 1'],
		max: [5, 'Rating cannot exceed 5'],
	},
	message: {
		type: String,
		required: [true, 'Please provide your message'],
		trim: true,
		maxlength: [1000, 'Message cannot be more than 1000 characters']
	},
	isApproved: {
		type: Boolean,
		default: false
	},
	submittedBy: {
		type: mongoose.Schema.Types.ObjectId,
		ref: 'User'
	}
}, { timestamps: true });

// Enforce rating requirement for reviews
feedbackSchema.pre('validate', function(next) {
	if (this.type === 'review' && (this.rating === undefined || this.rating === null)) {
		this.invalidate('rating', 'Rating is required for reviews');
	}
	next();
});

feedbackSchema.index({ type: 1, isApproved: 1, createdAt: -1 });
feedbackSchema.index({ name: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);


