import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  MapPin,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Home,
  Building,
  MoreHorizontal
} from 'lucide-react';
import toast from 'react-hot-toast';
import { addressAPI } from '../services/api';

const Addresses = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');
  const [showFilters, setShowFilters] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [filters, setFilters] = useState({
    city: '',
    state: '',
    pincode: '',
    address_type: '',
  });

  const limit = 10;

  // Fetch addresses
  const { data, isLoading, error } = useQuery(
    ['addresses', currentPage, searchTerm, sortBy, sortOrder, filters],
    () => {
      const params = {
        page: currentPage,
        limit,
        sortBy,
        sortOrder,
        ...filters,
      };
      
      if (searchTerm.trim()) {
        return addressAPI.search(params);
      } else {
        return addressAPI.getAll(params);
      }
    },
    {
      keepPreviousData: true,
    }
  );

  // Delete address mutation
  const deleteMutation = useMutation(
    (id) => addressAPI.delete(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('addresses');
        toast.success('Address deleted successfully');
        setDeleteConfirm(null);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete address');
      },
    }
  );

  const handleDelete = (address) => {
    setDeleteConfirm(address);
  };

  const confirmDelete = () => {
    if (deleteConfirm) {
      deleteMutation.mutate(deleteConfirm.id);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setCurrentPage(1);
    setSortBy('created_at');
    setSortOrder('DESC');
    setFilters({
      city: '',
      state: '',
      pincode: '',
      address_type: '',
    });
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

  const addresses = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <MapPin className="h-8 w-8 mr-3" />
            Addresses
          </h1>
          <p className="mt-2 text-gray-600">
            Manage address records and information
          </p>
        </div>
        <Link
          to="/addresses/new"
          className="btn btn-primary mt-4 sm:mt-0"
        >
          <Plus className="h-4 w-4" />
          Add Address
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search addresses by city, state, or pincode..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="form-input pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="btn btn-outline"
              >
                <Filter className="h-4 w-4" />
                Filters
              </button>
              {(searchTerm || Object.values(filters).some(f => f) || sortBy !== 'created_at' || sortOrder !== 'DESC') && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn btn-outline"
                >
                  <X className="h-4 w-4" />
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="border-t pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    value={filters.city}
                    onChange={(e) => handleFilterChange('city', e.target.value)}
                    className="form-input"
                    placeholder="Filter by city"
                  />
                </div>
                <div>
                  <label className="form-label">State</label>
                  <input
                    type="text"
                    value={filters.state}
                    onChange={(e) => handleFilterChange('state', e.target.value)}
                    className="form-input"
                    placeholder="Filter by state"
                  />
                </div>
                <div>
                  <label className="form-label">Pincode</label>
                  <input
                    type="text"
                    value={filters.pincode}
                    onChange={(e) => handleFilterChange('pincode', e.target.value)}
                    className="form-input"
                    placeholder="Filter by pincode"
                  />
                </div>
                <div>
                  <label className="form-label">Address Type</label>
                  <select
                    value={filters.address_type}
                    onChange={(e) => handleFilterChange('address_type', e.target.value)}
                    className="form-select"
                  >
                    <option value="">All Types</option>
                    <option value="home">Home</option>
                    <option value="work">Work</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <label className="form-label">Sort By</label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="form-select"
                  >
                    <option value="created_at">Created Date</option>
                    <option value="city">City</option>
                    <option value="state">State</option>
                    <option value="pincode">Pincode</option>
                    <option value="address_type">Address Type</option>
                    <option value="is_primary">Primary Status</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Sort Order</label>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="form-select"
                  >
                    <option value="DESC">Descending</option>
                    <option value="ASC">Ascending</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Results */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Loading addresses...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-red-600">Error loading addresses: {error.message}</p>
          </div>
        ) : addresses.length === 0 ? (
          <div className="p-8 text-center">
            <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No addresses found</h3>
            <p className="text-gray-600 mb-4">
              {searchTerm || Object.values(filters).some(f => f) 
                ? 'Try adjusting your search criteria.' 
                : 'Get started by adding your first address.'}
            </p>
            {!searchTerm && !Object.values(filters).some(f => f) && (
              <Link to="/addresses/new" className="btn btn-primary">
                <Plus className="h-4 w-4" />
                Add Address
              </Link>
            )}
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Address</th>
                    <th>Type</th>
                    <th>Primary</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {addresses.map((address) => (
                    <tr key={address.id}>
                      <td>
                        <div>
                          <div className="font-medium text-gray-900">
                            {address.first_name} {address.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{address.phone_number}</div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div className="text-sm text-gray-900">{address.address_line1}</div>
                          {address.address_line2 && (
                            <div className="text-sm text-gray-500">{address.address_line2}</div>
                          )}
                          <div className="text-sm text-gray-500">
                            {address.city}, {address.state} - {address.pincode}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center">
                          {getAddressIcon(address.address_type)}
                          <span className={`badge ${getAddressTypeColor(address.address_type)} ml-2`}>
                            {address.address_type}
                          </span>
                        </div>
                      </td>
                      <td>
                        {address.is_primary ? (
                          <span className="badge badge-primary">Primary</span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td>
                        <div className="text-sm text-gray-900">
                          {new Date(address.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/customers/${address.customer_id}`}
                            className="btn btn-sm btn-outline"
                            title="View Customer"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/addresses/${address.id}/edit`}
                            className="btn btn-sm btn-outline"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(address)}
                            className="btn btn-sm btn-danger"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="border-t px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} to{' '}
                    {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
                    {pagination.totalItems} results
                  </div>
                  <div className="pagination">
                    <button
                      onClick={() => setCurrentPage(pagination.currentPage - 1)}
                      disabled={!pagination.hasPrevPage}
                      className="pagination-btn"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      const pageNum = Math.max(1, pagination.currentPage - 2) + i;
                      if (pageNum > pagination.totalPages) return null;
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`pagination-btn ${
                            pageNum === pagination.currentPage ? 'active' : ''
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={() => setCurrentPage(pagination.currentPage + 1)}
                      disabled={!pagination.hasNextPage}
                      className="pagination-btn"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Confirm Delete</h3>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="modal-close"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p className="text-gray-600">
                Are you sure you want to delete this address?
                This action cannot be undone.
              </p>
              <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Address:</strong> {deleteConfirm.address_line1}
                  {deleteConfirm.address_line2 && `, ${deleteConfirm.address_line2}`}
                </p>
                <p className="text-sm text-gray-700">
                  <strong>Location:</strong> {deleteConfirm.city}, {deleteConfirm.state} - {deleteConfirm.pincode}
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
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

export default Addresses;
