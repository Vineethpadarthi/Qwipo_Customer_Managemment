import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  Users, 
  MapPin, 
  Eye,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Home,
  Building,
  MoreHorizontal
} from 'lucide-react';
import { customerAPI } from '../services/api';

const MultipleAddresses = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('address_count');
  const [sortOrder, setSortOrder] = useState('DESC');

  const limit = 10;

  // Fetch customers with multiple addresses
  const { data, isLoading, error } = useQuery(
    ['multiple-addresses', currentPage, sortBy, sortOrder],
    () => customerAPI.getMultipleAddresses({
      page: currentPage,
      limit,
      sortBy,
      sortOrder,
    }),
    {
      keepPreviousData: true,
    }
  );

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

  const customers = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <TrendingUp className="h-8 w-8 mr-3" />
            Multiple Addresses
          </h1>
          <p className="mt-2 text-gray-600">
            Customers with multiple address records
          </p>
        </div>
        <div className="flex items-center space-x-2 mt-4 sm:mt-0">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="form-select"
          >
            <option value="address_count">Address Count</option>
            <option value="created_at">Created Date</option>
            <option value="first_name">First Name</option>
            <option value="last_name">Last Name</option>
          </select>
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-500">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Customers</p>
              <p className="text-2xl font-bold text-gray-900">
                {pagination?.totalItems || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-500">
              <MapPin className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Addresses</p>
              <p className="text-2xl font-bold text-gray-900">
                {customers.reduce((sum, customer) => sum + customer.address_count, 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-500">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Addresses</p>
              <p className="text-2xl font-bold text-gray-900">
                {customers.length > 0 
                  ? (customers.reduce((sum, customer) => sum + customer.address_count, 0) / customers.length).toFixed(1)
                  : '0'
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="spinner mx-auto mb-4"></div>
            <p className="text-gray-600">Loading customers with multiple addresses...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-red-600">Error loading data: {error.message}</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="p-8 text-center">
            <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No customers with multiple addresses</h3>
            <p className="text-gray-600 mb-4">
              All customers currently have only one address or no addresses.
            </p>
            <Link to="/customers" className="btn btn-primary">
              <Users className="h-4 w-4" />
              View All Customers
            </Link>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Contact</th>
                    <th>Address Count</th>
                    <th>Cities</th>
                    <th>States</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <div>
                          <div className="font-medium text-gray-900">
                            {customer.first_name} {customer.last_name}
                          </div>
                          <div className="text-sm text-gray-500">ID: {customer.id}</div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div className="text-sm text-gray-900">{customer.phone_number}</div>
                          {customer.email && (
                            <div className="text-sm text-gray-500">{customer.email}</div>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center">
                          <span className="badge badge-primary">
                            {customer.address_count} address{customer.address_count !== 1 ? 'es' : ''}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="text-sm text-gray-900">
                          {customer.cities ? customer.cities.split(',').slice(0, 2).join(', ') : '-'}
                          {customer.cities && customer.cities.split(',').length > 2 && (
                            <span className="text-gray-500"> +{customer.cities.split(',').length - 2} more</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="text-sm text-gray-900">
                          {customer.states ? customer.states.split(',').slice(0, 2).join(', ') : '-'}
                          {customer.states && customer.states.split(',').length > 2 && (
                            <span className="text-gray-500"> +{customer.states.split(',').length - 2} more</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="text-sm text-gray-900">
                          {new Date(customer.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/customers/${customer.id}`}
                            className="btn btn-sm btn-outline"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/customers/${customer.id}/edit`}
                            className="btn btn-sm btn-outline"
                            title="Edit Customer"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Link>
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

      {/* Information Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-medium text-blue-900 mb-2">About Multiple Addresses</h3>
        <div className="text-sm text-blue-800 space-y-2">
          <p>
            This page shows customers who have more than one address registered in the system.
            Customers with multiple addresses can have different types of addresses such as:
          </p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li><strong>Home Address:</strong> Primary residential address</li>
            <li><strong>Work Address:</strong> Office or business location</li>
            <li><strong>Other Address:</strong> Additional addresses like vacation homes, etc.</li>
          </ul>
          <p>
            Each customer can have only one primary address, which is typically used for billing and shipping purposes.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MultipleAddresses;
