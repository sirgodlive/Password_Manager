const { body, validationResult } = require('express-validator');

// Validation rules
const validateRegistration = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 20 })
    .withMessage('Username must be 3-20 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores'),
  
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  
  body('phoneNumber')
    .notEmpty()
    .withMessage('Phone number is required'),
];

const validateLogin = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

const validateGroup = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Group name is required')
    .isLength({ max: 50 })
    .withMessage('Group name cannot exceed 50 characters'),
  
  body('totalSlots')
    .isInt({ min: 2, max: 10 })
    .withMessage('Total slots must be between 2 and 10'),
  
  body('basePrice')
    .isFloat({ min: 0.99 })
    .withMessage('Base price must be at least $0.99'),
  
  body('platform')
    .isIn(['spotify', 'netflix', 'showmax', 'youtube', 'disney', 'hbo', 'apple', 'amazon', 'other'])
    .withMessage('Invalid platform selected'),
];

const validateReview = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('comment')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters'),
];

// Validation result handler
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateGroup,
  validateReview,
  validate,
};