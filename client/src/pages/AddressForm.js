import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { ArrowLeft, Save, MapPin, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { addressAPI, customerAPI } from '../services/api';
import { validateAddress } from '../utils/validation';

const AddressForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const isEdit = Boolean(id);
  const customerId = searchParams.get('customer_id');

  const [formData, setFormData] = useState({
    customer_id: customerId || '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    address_type: 'home',
    is_primary: false,
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch address data for editing
  const { data: addressData, isLoading: addressLoading } = useQuery(
    ['address', id],
    () => addressAPI.getById(id),
    {
      enabled: isEdit,
      onSuccess: (data) => {
        const address = data.data;
        setFormData({
          customer_id: address.customer_id,
          address_line1: address.address_line1 || '',
          address_line2: address.address_line2 || '',
          city: address.city || '',
          state: address.state || '',
          pincode: address.pincode || '',
          country: address.country || 'India',
          address_type: address.address_type || 'home',
          is_primary: Boolean(address.is_primary),
        });
      },
    }
  );

  // Fetch customers for dropdown
  const { data: customersData } = useQuery(
    'customers-for-address',
    () => customerAPI.getAll({ limit: 1000 }),
    {
      select: (data) => data.data,
      enabled: !isEdit, // Only fetch if creating new address
    }
  );

  // Create address mutation
  const createMutation = useMutation(
    (data) => addressAPI.create(data),
    {
      onSuccess: (response) => {
        queryClient.invalidateQueries('addresses');
        queryClient.invalidateQueries(['customer-addresses', formData.customer_id]);
        queryClient.invalidateQueries(['customer', formData.customer_id]);
        toast.success('Address created successfully');
        navigate(`/customers/${formData.customer_id}`);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.message || 'Failed to create address';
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

  // Update address mutation
  const updateMutation = useMutation(
    (data) => addressAPI.update(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('addresses');
        queryClient.invalidateQueries(['address', id]);
        queryClient.invalidateQueries(['customer-addresses', formData.customer_id]);
        queryClient.invalidateQueries(['customer', formData.customer_id]);
        toast.success('Address updated successfully');
        navigate(`/customers/${formData.customer_id}`);
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.message || 'Failed to update address';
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
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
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
    const validation = validateAddress(formData);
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

  if (isEdit && addressLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading address data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to={isEdit ? `/customers/${formData.customer_id}` : '/addresses'}
          className="btn btn-outline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <MapPin className="h-8 w-8 mr-3" />
            {isEdit ? 'Edit Address' : 'Add New Address'}
          </h1>
          <p className="mt-2 text-gray-600">
            {isEdit ? 'Update address information' : 'Create a new address record'}
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Customer Selection (only for new addresses) */}
          {!isEdit && (
            <div className="form-group">
              <label htmlFor="customer_id" className="form-label">
                Customer *
              </label>
              <select
                id="customer_id"
                name="customer_id"
                value={formData.customer_id}
                onChange={handleInputChange}
                className={`form-select ${errors.customer_id ? 'error' : ''}`}
                required
              >
                <option value="">Select a customer</option>
                {customersData?.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.first_name} {customer.last_name} ({customer.phone_number})
                  </option>
                ))}
              </select>
              {errors.customer_id && (
                <p className="form-error">{errors.customer_id}</p>
              )}
            </div>
          )}

          {/* Address Line 1 */}
          <div className="form-group">
            <label htmlFor="address_line1" className="form-label">
              Address Line 1 *
            </label>
            <input
              type="text"
              id="address_line1"
              name="address_line1"
              value={formData.address_line1}
              onChange={handleInputChange}
              className={`form-input ${errors.address_line1 ? 'error' : ''}`}
              placeholder="Enter street address, building name, etc."
              required
            />
            {errors.address_line1 && (
              <p className="form-error">{errors.address_line1}</p>
            )}
          </div>

          {/* Address Line 2 */}
          <div className="form-group">
            <label htmlFor="address_line2" className="form-label">
              Address Line 2
            </label>
            <input
              type="text"
              id="address_line2"
              name="address_line2"
              value={formData.address_line2}
              onChange={handleInputChange}
              className={`form-input ${errors.address_line2 ? 'error' : ''}`}
              placeholder="Apartment, suite, unit, building, floor, etc. (optional)"
            />
            {errors.address_line2 && (
              <p className="form-error">{errors.address_line2}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* City */}
            <div className="form-group">
              <label htmlFor="city" className="form-label">
                City *
              </label>
              <input
                type="text"
                id="city"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className={`form-input ${errors.city ? 'error' : ''}`}
                placeholder="Enter city name"
                required
              />
              {errors.city && (
                <p className="form-error">{errors.city}</p>
              )}
            </div>

            {/* State */}
            <div className="form-group">
              <label htmlFor="state" className="form-label">
                State *
              </label>
              <input
                type="text"
                id="state"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                className={`form-input ${errors.state ? 'error' : ''}`}
                placeholder="Enter state name"
                required
              />
              {errors.state && (
                <p className="form-error">{errors.state}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pincode */}
            <div className="form-group">
              <label htmlFor="pincode" className="form-label">
                Pincode *
              </label>
              <input
                type="text"
                id="pincode"
                name="pincode"
                value={formData.pincode}
                onChange={handleInputChange}
                className={`form-input ${errors.pincode ? 'error' : ''}`}
                placeholder="Enter 6-digit pincode"
                maxLength="6"
                required
              />
              {errors.pincode && (
                <p className="form-error">{errors.pincode}</p>
              )}
            </div>

            {/* Country */}
            <div className="form-group">
              <label htmlFor="country" className="form-label">
                Country
              </label>
              <input
                type="text"
                id="country"
                name="country"
                value={formData.country}
                onChange={handleInputChange}
                className={`form-input ${errors.country ? 'error' : ''}`}
                placeholder="Enter country name"
              />
              {errors.country && (
                <p className="form-error">{errors.country}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Address Type */}
            <div className="form-group">
              <label htmlFor="address_type" className="form-label">
                Address Type
              </label>
              <select
                id="address_type"
                name="address_type"
                value={formData.address_type}
                onChange={handleInputChange}
                className={`form-select ${errors.address_type ? 'error' : ''}`}
              >
                <option value="home">Home</option>
                <option value="work">Work</option>
                <option value="other">Other</option>
              </select>
              {errors.address_type && (
                <p className="form-error">{errors.address_type}</p>
              )}
            </div>

            {/* Primary Address */}
            <div className="form-group">
              <label className="form-label">Options</label>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_primary"
                  name="is_primary"
                  checked={formData.is_primary}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="is_primary" className="text-sm text-gray-700">
                  Set as primary address
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Only one address can be primary per customer
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t">
            <Link
              to={isEdit ? `/customers/${formData.customer_id}` : '/addresses'}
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
                  {isEdit ? 'Update Address' : 'Create Address'}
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
          <li>• Pincode must be a valid 6-digit Indian pincode</li>
          <li>• City and state should contain only letters and spaces</li>
          <li>• Only one address can be set as primary per customer</li>
          <li>• Address type helps categorize the address (home, work, other)</li>
        </ul>
      </div>
    </div>
  );
};

export default AddressForm;
