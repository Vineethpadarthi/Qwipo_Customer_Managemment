// Validation utility functions

// Phone number validation for Indian mobile numbers
export const validatePhoneNumber = (phone) => {
  const phoneRegex = /^(\+91|91)?[6-9]\d{9}$/;
  return phoneRegex.test(phone);
};

// Email validation
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Pincode validation for Indian pincodes
export const validatePincode = (pincode) => {
  const pincodeRegex = /^[1-9][0-9]{5}$/;
  return pincodeRegex.test(pincode);
};

// Name validation (letters and spaces only)
export const validateName = (name) => {
  const nameRegex = /^[a-zA-Z\s]+$/;
  return nameRegex.test(name) && name.trim().length >= 2;
};

// Customer validation
export const validateCustomer = (customer) => {
  const errors = {};

  if (!customer.first_name || !validateName(customer.first_name)) {
    errors.first_name = 'First name is required and should contain only letters (min 2 characters)';
  }

  if (!customer.last_name || !validateName(customer.last_name)) {
    errors.last_name = 'Last name is required and should contain only letters (min 2 characters)';
  }

  if (!customer.phone_number || !validatePhoneNumber(customer.phone_number)) {
    errors.phone_number = 'Please enter a valid Indian mobile number';
  }

  if (customer.email && !validateEmail(customer.email)) {
    errors.email = 'Please enter a valid email address';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Address validation
export const validateAddress = (address) => {
  const errors = {};

  if (!address.customer_id || !Number.isInteger(Number(address.customer_id))) {
    errors.customer_id = 'Customer ID is required and must be a valid number';
  }

  if (!address.address_line1 || address.address_line1.trim().length < 5) {
    errors.address_line1 = 'Address line 1 is required and must be at least 5 characters long';
  }

  if (address.address_line2 && address.address_line2.length > 100) {
    errors.address_line2 = 'Address line 2 cannot exceed 100 characters';
  }

  if (!address.city || !validateName(address.city)) {
    errors.city = 'City is required and should contain only letters (min 2 characters)';
  }

  if (!address.state || !validateName(address.state)) {
    errors.state = 'State is required and should contain only letters (min 2 characters)';
  }

  if (!address.pincode || !validatePincode(address.pincode)) {
    errors.pincode = 'Please enter a valid 6-digit pincode';
  }

  if (address.country && address.country.length > 50) {
    errors.country = 'Country cannot exceed 50 characters';
  }

  if (address.address_type && !['home', 'work', 'other'].includes(address.address_type)) {
    errors.address_type = 'Address type must be one of: home, work, other';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Format phone number for display
export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  
  // Format as +91-XXXXXXXXXX
  if (cleaned.length === 10) {
    return `+91-${cleaned}`;
  } else if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return `+${cleaned.slice(0, 2)}-${cleaned.slice(2)}`;
  }
  
  return phone;
};

// Format pincode for display
export const formatPincode = (pincode) => {
  if (!pincode) return '';
  return pincode.toString().padStart(6, '0');
};

// Sanitize input to prevent XSS
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/[<>]/g, '') // Remove < and >
    .trim();
};

// Validate search parameters
export const validateSearchParams = (params) => {
  const errors = {};

  if (params.page && (isNaN(params.page) || params.page < 1)) {
    errors.page = 'Page must be a positive number';
  }

  if (params.limit && (isNaN(params.limit) || params.limit < 1 || params.limit > 100)) {
    errors.limit = 'Limit must be between 1 and 100';
  }

  if (params.sortBy && typeof params.sortBy !== 'string') {
    errors.sortBy = 'Sort field must be a string';
  }

  if (params.sortOrder && !['ASC', 'DESC'].includes(params.sortOrder.toUpperCase())) {
    errors.sortOrder = 'Sort order must be ASC or DESC';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
