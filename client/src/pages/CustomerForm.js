import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { ArrowLeft, Save, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { customerAPI } from '../services/api';
import { validateCustomer } from '../utils/validation';

const CustomerForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone_number: '',
    email: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch customer data for editing
  const { data: customerData, isLoading } = useQuery(
    ['customer', id],
    () => customerAPI.getById(id),
    {
      enabled: isEdit,
      onSuccess: (data) => {
        const customer = data.data;
        setFormData({
          first_name: customer.first_name || '',
          last_name: customer.last_name || '',
          phone_number: customer.phone_number || '',
          email: customer.email || '',
        });
      },
    }
  );

  // Create customer mutation
  const createMutation = useMutation(
    (data) => customerAPI.create(data),
    {
      onSuccess: (response) => {
        queryClient.invalidateQueries('customers');
        toast.success('Customer created successfully');
        navigate(`/customers/${response.data.data.id}`);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.message || 'Failed to create customer';
        toast.error(errorMessage);
        
        // Handle validation errors
        if (error.response?.data?.errors) {
          const validationErrors = {};
          error.response.data.errors.forEach(err => {
            validationErrors[err.field] = err.message;
          });
          setErrors(validationErrors);
        }
      },
    }
  );

  // Update customer mutation
  const updateMutation = useMutation(
    (data) => customerAPI.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('customers');
        queryClient.invalidateQueries(['customer', id]);
        toast.success('Customer updated successfully');
        navigate(`/customers/${id}`);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.message || 'Failed to update customer';
        toast.error(errorMessage);
        
        // Handle validation errors
        if (error.response?.data?.errors) {
          const validationErrors = {};
          error.response.data.errors.forEach(err => {
            validationErrors[err.field] = err.message;
          });
          setErrors(validationErrors);
        }
      },
    }
  );

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Client-side validation
    const validation = validateCustomer(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      setIsSubmitting(false);
      return;
    }

    // Clear previous errors
    setErrors({});

    try {
      if (isEdit) {
        await updateMutation.mutateAsync(formData);
      } else {
        await createMutation.mutateAsync(formData);
      }
    } catch (error) {
      // Error handling is done in the mutation onError
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEdit && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading customer data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to={isEdit ? `/customers/${id}` : '/customers'}
          className="btn btn-outline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <User className="h-8 w-8 mr-3" />
            {isEdit ? 'Edit Customer' : 'Add New Customer'}
          </h1>
          <p className="mt-2 text-gray-600">
            {isEdit ? 'Update customer information' : 'Create a new customer record'}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* First Name */}
            <div className="form-group">
              <label htmlFor="first_name" className="form-label">
                First Name *
              </label>
              <input
                type="text"
                id="first_name"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                className={`form-input ${errors.first_name ? 'error' : ''}`}
                placeholder="Enter first name"
                required
              />
              {errors.first_name && (
                <p className="form-error">{errors.first_name}</p>
              )}
            </div>

            {/* Last Name */}
            <div className="form-group">
              <label htmlFor="last_name" className="form-label">
                Last Name *
              </label>
              <input
                type="text"
                id="last_name"
                name="last_name"
                value={formData.last_name}
                onChange={handleInputChange}
                className={`form-input ${errors.last_name ? 'error' : ''}`}
                placeholder="Enter last name"
                required
              />
              {errors.last_name && (
                <p className="form-error">{errors.last_name}</p>
              )}
            </div>
          </div>

          {/* Phone Number */}
          <div className="form-group">
            <label htmlFor="phone_number" className="form-label">
              Phone Number *
            </label>
            <input
              type="tel"
              id="phone_number"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleInputChange}
              className={`form-input ${errors.phone_number ? 'error' : ''}`}
              placeholder="Enter phone number (e.g., +91-9876543210)"
              required
            />
            {errors.phone_number && (
              <p className="form-error">{errors.phone_number}</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Enter a valid Indian mobile number (10 digits starting with 6-9)
            </p>
          </div>

          {/* Email */}
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="Enter email address (optional)"
            />
            {errors.email && (
              <p className="form-error">{errors.email}</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Email address is optional but must be valid if provided
            </p>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t">
            <Link
              to={isEdit ? `/customers/${id}` : '/customers'}
              className="btn btn-secondary"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary"
            >
              {isSubmitting ? (
                <>
                  <div className="spinner mr-2"></div>
                  {isEdit ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {isEdit ? 'Update Customer' : 'Create Customer'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Help Text */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">Form Guidelines</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• All fields marked with * are required</li>
          <li>• Phone number must be a valid Indian mobile number</li>
          <li>• Email address is optional but must be valid if provided</li>
          <li>• Names should contain only letters and spaces</li>
          <li>• After creating a customer, you can add addresses from their profile page</li>
        </ul>
      </div>
    </div>
  );
};

export default CustomerForm;
