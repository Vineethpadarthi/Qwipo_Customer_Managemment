import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Plus, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar,
  User,
  Home,
  Building,
  MoreHorizontal
} from 'lucide-react';
import toast from 'react-hot-toast';
import { customerAPI, addressAPI } from '../services/api';

const CustomerDetail = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  // Fetch customer data
  const { data: customerData, isLoading: customerLoading } = useQuery(
    ['customer', id],
    () => customerAPI.getById(id),
    {
      select: (data) => data.data,
    }
  );

  // Fetch customer addresses
  const { data: addressesData, isLoading: addressesLoading } = useQuery(
    ['customer-addresses', id],
    () => customerAPI.getAddresses(id),
    {
      select: (data) => data.data,
    }
  );

  // Delete customer mutation
  const deleteMutation = useMutation(
    () => customerAPI.delete(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('customers');
        toast.success('Customer deleted successfully');
        // Navigate to customers list
        window.location.href = '/customers';
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete customer');
      },
    }
  );

  // Delete address mutation
  const deleteAddressMutation = useMutation(
    (addressId) => addressAPI.delete(addressId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['customer-addresses', id]);
        queryClient.invalidateQueries(['customer', id]);
        toast.success('Address deleted successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete address');
      },
    }
  );

  // Set primary address mutation
  const setPrimaryMutation = useMutation(
    (addressId) => addressAPI.setPrimary(addressId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['customer-addresses', id]);
        toast.success('Primary address updated successfully');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update primary address');
      },
    }
  );

  const handleDeleteCustomer = () => {
    deleteMutation.mutate();
  };

  const handleDeleteAddress = (addressId) => {
    if (addressesData.length === 1) {
      toast.error('Cannot delete the only address for a customer');
      return;
    }
    deleteAddressMutation.mutate(addressId);
  };

  const handleSetPrimary = (addressId) => {
    setPrimaryMutation.mutate(addressId);
  };

  const getAddressIcon = (type) => {
    switch (type) {
      case 'home':
        return <Home className="h-4 w-4" />;
      case 'work':
        return <Building className="h-4 w-4" />;
      default:
        return <MapPin className="h-4 w-4" />;
    }
  };

  const getAddressTypeColor = (type) => {
    switch (type) {
      case 'home':
        return 'badge-success';
      case 'work':
        return 'badge-primary';
      default:
        return 'badge-warning';
    }
  };

  if (customerLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Loading customer data...</p>
        </div>
      </div>
    );
  }

  if (!customerData) {
    return (
      <div className="text-center py-12">
        <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Customer not found</h3>
        <p className="text-gray-600 mb-4">The customer you're looking for doesn't exist.</p>
        <Link to="/customers" className="btn btn-primary">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Customers
        </Link>
      </div>
    );
  }

  const customer = customerData;
  const addresses = addressesData || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/customers" className="btn btn-outline">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <User className="h-8 w-8 mr-3" />
              {customer.first_name} {customer.last_name}
            </h1>
            <p className="mt-2 text-gray-600">Customer ID: {customer.id}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 mt-4 sm:mt-0">
          <Link
            to={`/customers/${id}/edit`}
            className="btn btn-primary"
          >
            <Edit className="h-4 w-4" />
            Edit
          </Link>
          <button
            onClick={() => setDeleteConfirm(true)}
            className="btn btn-danger"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Customer Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="card-header">
              <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Full Name</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {customer.first_name} {customer.last_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Phone className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Phone Number</p>
                    <p className="text-lg font-semibold text-gray-900">{customer.phone_number}</p>
                  </div>
                </div>

                {customer.email && (
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Mail className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Email Address</p>
                      <p className="text-lg font-semibold text-gray-900">{customer.email}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Calendar className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Member Since</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {new Date(customer.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Addresses */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Addresses ({addresses.length})
                </h2>
                <Link
                  to={`/addresses/new?customer_id=${id}`}
                  className="btn btn-sm btn-primary"
                >
                  <Plus className="h-4 w-4" />
                  Add Address
                </Link>
              </div>
            </div>
            <div className="card-body">
              {addressesLoading ? (
                <div className="text-center py-8">
                  <div className="spinner mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading addresses...</p>
                </div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-8">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No addresses</h3>
                  <p className="text-gray-600 mb-4">This customer doesn't have any addresses yet.</p>
                  <Link
                    to={`/addresses/new?customer_id=${id}`}
                    className="btn btn-primary"
                  >
                    <Plus className="h-4 w-4" />
                    Add First Address
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className={`border rounded-lg p-4 ${
                        address.is_primary ? 'border-blue-200 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            {getAddressIcon(address.address_type)}
                            <span className={`badge ${getAddressTypeColor(address.address_type)}`}>
                              {address.address_type}
                            </span>
                            {address.is_primary && (
                              <span className="badge badge-primary">Primary</span>
                            )}
                          </div>
                          <div className="space-y-1">
                            <p className="font-medium text-gray-900">
                              {address.address_line1}
                            </p>
                            {address.address_line2 && (
                              <p className="text-gray-600">{address.address_line2}</p>
                            )}
                            <p className="text-gray-600">
                              {address.city}, {address.state} - {address.pincode}
                            </p>
                            {address.country && address.country !== 'India' && (
                              <p className="text-gray-600">{address.country}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 ml-4">
                          {!address.is_primary && (
                            <button
                              onClick={() => handleSetPrimary(address.id)}
                              disabled={setPrimaryMutation.isLoading}
                              className="btn btn-sm btn-outline"
                              title="Set as Primary"
                            >
                              Set Primary
                            </button>
                          )}
                          <Link
                            to={`/addresses/${address.id}/edit`}
                            className="btn btn-sm btn-outline"
                            title="Edit Address"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDeleteAddress(address.id)}
                            disabled={deleteAddressMutation.isLoading}
                            className="btn btn-sm btn-danger"
                            title="Delete Address"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900">Quick Stats</h3>
            </div>
            <div className="card-body">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Addresses</span>
                  <span className="font-semibold text-gray-900">{addresses.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Primary Address</span>
                  <span className="font-semibold text-gray-900">
                    {addresses.find(addr => addr.is_primary) ? 'Set' : 'None'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Last Updated</span>
                  <span className="font-semibold text-gray-900">
                    {new Date(customer.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="card-header">
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
            </div>
            <div className="card-body">
              <div className="space-y-3">
                <Link
                  to={`/customers/${id}/edit`}
                  className="btn btn-outline w-full justify-center"
                >
                  <Edit className="h-4 w-4" />
                  Edit Customer
                </Link>
                <Link
                  to={`/addresses/new?customer_id=${id}`}
                  className="btn btn-primary w-full justify-center"
                >
                  <Plus className="h-4 w-4" />
                  Add Address
                </Link>
                {addresses.length > 1 && (
                  <Link
                    to="/multiple-addresses"
                    className="btn btn-outline w-full justify-center"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                    View Multiple Addresses
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Confirm Delete</h3>
              <button
                onClick={() => setDeleteConfirm(false)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p className="text-gray-600">
                Are you sure you want to delete customer{' '}
                <strong>{customer.first_name} {customer.last_name}</strong>?
                This action cannot be undone and will also delete all associated addresses.
              </p>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setDeleteConfirm(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCustomer}
                disabled={deleteMutation.isLoading}
                className="btn btn-danger"
              >
                {deleteMutation.isLoading ? (
                  <>
                    <div className="spinner mr-2"></div>
                    Deleting...
                  </>
                ) : (
                  'Delete'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetail;
