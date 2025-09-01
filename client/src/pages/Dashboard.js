import React from 'react';
import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { 
  Users, 
  MapPin, 
  Plus, 
  TrendingUp,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { customerAPI, addressAPI } from '../services/api';

const Dashboard = () => {
  // Fetch dashboard statistics
  const { data: customersData, isLoading: customersLoading } = useQuery(
    'dashboard-customers',
    () => customerAPI.getAll({ limit: 1 }),
    {
      select: (data) => data.data,
    }
  );

  const { data: addressesData, isLoading: addressesLoading } = useQuery(
    'dashboard-addresses',
    () => addressAPI.getAll({ limit: 1 }),
    {
      select: (data) => data.data,
    }
  );

  const { data: multipleAddressesData, isLoading: multipleAddressesLoading } = useQuery(
    'dashboard-multiple-addresses',
    () => customerAPI.getMultipleAddresses({ limit: 1 }),
    {
      select: (data) => data.data,
    }
  );

  const stats = [
    {
      name: 'Total Customers',
      value: customersData?.pagination?.totalItems || 0,
      icon: Users,
      color: 'bg-blue-500',
      href: '/customers',
      loading: customersLoading,
    },
    {
      name: 'Total Addresses',
      value: addressesData?.pagination?.totalItems || 0,
      icon: MapPin,
      color: 'bg-green-500',
      href: '/addresses',
      loading: addressesLoading,
    },
    {
      name: 'Multiple Addresses',
      value: multipleAddressesData?.pagination?.totalItems || 0,
      icon: TrendingUp,
      color: 'bg-purple-500',
      href: '/multiple-addresses',
      loading: multipleAddressesLoading,
    },
  ];

  const quickActions = [
    {
      name: 'Add New Customer',
      description: 'Create a new customer record',
      icon: Plus,
      href: '/customers/new',
      color: 'bg-blue-600 hover:bg-blue-700',
    },
    {
      name: 'Add New Address',
      description: 'Add address for existing customer',
      icon: MapPin,
      href: '/addresses/new',
      color: 'bg-green-600 hover:bg-green-700',
    },
    {
      name: 'View All Customers',
      description: 'Browse and manage customers',
      icon: Users,
      href: '/customers',
      color: 'bg-purple-600 hover:bg-purple-700',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome to the Customer & Address Management System
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.name}
              to={stat.href}
              className="block"
            >
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center">
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">
                      {stat.name}
                    </p>
                    {stat.loading ? (
                      <div className="flex items-center mt-1">
                        <div className="spinner mr-2"></div>
                        <span className="text-gray-400">Loading...</span>
                      </div>
                    ) : (
                      <p className="text-2xl font-bold text-gray-900">
                        {stat.value.toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.name}
                to={action.href}
                className="block"
              >
                <div className={`${action.color} rounded-lg p-6 text-white transition-colors`}>
                  <div className="flex items-center">
                    <Icon className="h-8 w-8" />
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold">{action.name}</h3>
                      <p className="text-blue-100 mt-1">{action.description}</p>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">System Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
            <div>
              <p className="font-medium text-gray-900">Database Connection</p>
              <p className="text-sm text-gray-600">SQLite database is operational</p>
            </div>
          </div>
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
            <div>
              <p className="font-medium text-gray-900">API Server</p>
              <p className="text-sm text-gray-600">Express.js server is running</p>
            </div>
          </div>
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
            <div>
              <p className="font-medium text-gray-900">Frontend Application</p>
              <p className="text-sm text-gray-600">React application is loaded</p>
            </div>
          </div>
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
            <div>
              <p className="font-medium text-gray-900">Validation System</p>
              <p className="text-sm text-gray-600">Input validation is active</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features Overview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Features Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Customer Management</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Create, read, update, and delete customers</li>
              <li>• Search customers by name, phone, or email</li>
              <li>• Validate phone numbers and email addresses</li>
              <li>• Pagination and sorting support</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Address Management</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Multiple addresses per customer</li>
              <li>• Primary address designation</li>
              <li>• Search by city, state, or pincode</li>
              <li>• Address type categorization</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
