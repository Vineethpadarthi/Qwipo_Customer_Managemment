const Joi = require('joi');

// Customer validation schemas
const customerSchema = Joi.object({
  first_name: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.pattern.base': 'First name should only contain letters and spaces',
      'string.min': 'First name must be at least 2 characters long',
      'string.max': 'First name cannot exceed 50 characters',
      'any.required': 'First name is required'
    }),
  
  last_name: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.pattern.base': 'Last name should only contain letters and spaces',
      'string.min': 'Last name must be at least 2 characters long',
      'string.max': 'Last name cannot exceed 50 characters',
      'any.required': 'Last name is required'
    }),
  
  phone_number: Joi.string()
    .pattern(/^(\+91|91)?[6-9]\d{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please enter a valid Indian mobile number',
      'any.required': 'Phone number is required'
    }),
  
  email: Joi.string()
    .email()
    .optional()
    .messages({
      'string.email': 'Please enter a valid email address'
    })
});

const customerUpdateSchema = Joi.object({
  first_name: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .optional()
    .messages({
      'string.pattern.base': 'First name should only contain letters and spaces',
      'string.min': 'First name must be at least 2 characters long',
      'string.max': 'First name cannot exceed 50 characters'
    }),
  
  last_name: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .optional()
    .messages({
      'string.pattern.base': 'Last name should only contain letters and spaces',
      'string.min': 'Last name must be at least 2 characters long',
      'string.max': 'Last name cannot exceed 50 characters'
    }),
  
  phone_number: Joi.string()
    .pattern(/^(\+91|91)?[6-9]\d{9}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Please enter a valid Indian mobile number'
    }),
  
  email: Joi.string()
    .email()
    .optional()
    .messages({
      'string.email': 'Please enter a valid email address'
    })
});

// Address validation schemas
const addressSchema = Joi.object({
  customer_id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      'number.base': 'Customer ID must be a number',
      'number.integer': 'Customer ID must be an integer',
      'number.positive': 'Customer ID must be positive',
      'any.required': 'Customer ID is required'
    }),
  
  address_line1: Joi.string()
    .min(5)
    .max(100)
    .required()
    .messages({
      'string.min': 'Address line 1 must be at least 5 characters long',
      'string.max': 'Address line 1 cannot exceed 100 characters',
      'any.required': 'Address line 1 is required'
    }),
  
  address_line2: Joi.string()
    .max(100)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Address line 2 cannot exceed 100 characters'
    }),
  
  city: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.pattern.base': 'City should only contain letters and spaces',
      'string.min': 'City must be at least 2 characters long',
      'string.max': 'City cannot exceed 50 characters',
      'any.required': 'City is required'
    }),
  
  state: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.pattern.base': 'State should only contain letters and spaces',
      'string.min': 'State must be at least 2 characters long',
      'string.max': 'State cannot exceed 50 characters',
      'any.required': 'State is required'
    }),
  
  pincode: Joi.string()
    .pattern(/^[1-9][0-9]{5}$/)
    .required()
    .messages({
      'string.pattern.base': 'Please enter a valid 6-digit pincode',
      'any.required': 'Pincode is required'
    }),
  
  country: Joi.string()
    .max(50)
    .optional()
    .default('India')
    .messages({
      'string.max': 'Country cannot exceed 50 characters'
    }),
  
  address_type: Joi.string()
    .valid('home', 'work', 'other')
    .optional()
    .default('home')
    .messages({
      'any.only': 'Address type must be one of: home, work, other'
    }),
  
  is_primary: Joi.boolean()
    .optional()
    .default(false)
    .messages({
      'boolean.base': 'is_primary must be a boolean value'
    })
});

const addressUpdateSchema = Joi.object({
  address_line1: Joi.string()
    .min(5)
    .max(100)
    .optional()
    .messages({
      'string.min': 'Address line 1 must be at least 5 characters long',
      'string.max': 'Address line 1 cannot exceed 100 characters'
    }),
  
  address_line2: Joi.string()
    .max(100)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Address line 2 cannot exceed 100 characters'
    }),
  
  city: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .optional()
    .messages({
      'string.pattern.base': 'City should only contain letters and spaces',
      'string.min': 'City must be at least 2 characters long',
      'string.max': 'City cannot exceed 50 characters'
    }),
  
  state: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .optional()
    .messages({
      'string.pattern.base': 'State should only contain letters and spaces',
      'string.min': 'State must be at least 2 characters long',
      'string.max': 'State cannot exceed 50 characters'
    }),
  
  pincode: Joi.string()
    .pattern(/^[1-9][0-9]{5}$/)
    .optional()
    .messages({
      'string.pattern.base': 'Please enter a valid 6-digit pincode'
    }),
  
  country: Joi.string()
    .max(50)
    .optional()
    .messages({
      'string.max': 'Country cannot exceed 50 characters'
    }),
  
  address_type: Joi.string()
    .valid('home', 'work', 'other')
    .optional()
    .messages({
      'any.only': 'Address type must be one of: home, work, other'
    }),
  
  is_primary: Joi.boolean()
    .optional()
    .messages({
      'boolean.base': 'is_primary must be a boolean value'
    })
});

// Validation middleware functions
const validateCustomer = (req, res, next) => {
  const { error, value } = customerSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  
  req.validatedData = value;
  next();
};

const validateCustomerUpdate = (req, res, next) => {
  const { error, value } = customerUpdateSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  
  req.validatedData = value;
  next();
};

const validateAddress = (req, res, next) => {
  const { error, value } = addressSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  
  req.validatedData = value;
  next();
};

const validateAddressUpdate = (req, res, next) => {
  const { error, value } = addressUpdateSchema.validate(req.body, { abortEarly: false });
  
  if (error) {
    const errors = error.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }
  
  req.validatedData = value;
  next();
};

module.exports = {
  validateCustomer,
  validateCustomerUpdate,
  validateAddress,
  validateAddressUpdate
};
