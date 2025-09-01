# Qwipo CRUD Assessment

A comprehensive Customer and Address Management System built with React.js, Node.js, Express.js, and SQLite.

## 🚀 Features

### Customer Management
- ✅ Create, Read, Update, Delete customers
- ✅ Search customers by name, phone, or email
- ✅ Validate phone numbers (Indian mobile format)
- ✅ Email validation (optional field)
- ✅ Pagination and sorting
- ✅ Responsive design

### Address Management
- ✅ Multiple addresses per customer
- ✅ Primary address designation
- ✅ Address types (Home, Work, Other)
- ✅ Search by city, state, or pincode
- ✅ Address validation (Indian pincode format)
- ✅ CRUD operations for addresses

### Advanced Features
- ✅ Multiple address management view
- ✅ Comprehensive search and filtering
- ✅ Real-time validation
- ✅ Error handling and logging
- ✅ Responsive design for mobile and desktop
- ✅ Modern UI with Tailwind CSS

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI framework
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **React Hook Form** - Form management
- **React Hot Toast** - Notifications
- **Lucide React** - Icons
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **SQLite3** - Database
- **Joi** - Data validation
- **Winston** - Logging
- **Helmet** - Security
- **CORS** - Cross-origin resource sharing

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Qwipo_Assessment
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all dependencies (root, server, and client)
npm run install-all
```

### 3. Start the Application

#### Development Mode (Recommended)
```bash
# Start both frontend and backend concurrently
npm run dev
```

#### Manual Start
```bash
# Terminal 1 - Start Backend Server
npm run server

# Terminal 2 - Start Frontend
npm run client
```

### 4. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 📁 Project Structure

```
Qwipo_Assessment/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   └── index.js       # Entry point
│   └── package.json
├── server/                # Express backend
│   ├── controllers/       # Route controllers
│   ├── database/         # Database setup
│   ├── middleware/       # Custom middleware
│   ├── routes/          # API routes
│   ├── logs/            # Log files
│   └── index.js         # Server entry point
├── package.json          # Root package.json
└── README.md
```

## 🗄️ Database Schema

### Customers Table
```sql
CREATE TABLE customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  phone_number TEXT NOT NULL UNIQUE,
  email TEXT UNIQUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Addresses Table
```sql
CREATE TABLE addresses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  address_line1 TEXT NOT NULL,
  address_line2 TEXT,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT NOT NULL,
  country TEXT DEFAULT 'India',
  address_type TEXT DEFAULT 'home',
  is_primary BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
);
```

## 🔌 API Endpoints

### Customers
- `GET /api/customers` - Get all customers (with pagination)
- `GET /api/customers/search` - Search customers
- `GET /api/customers/:id` - Get customer by ID
- `POST /api/customers` - Create new customer
- `PUT /api/customers/:id` - Update customer
- `DELETE /api/customers/:id` - Delete customer
- `GET /api/customers/:id/addresses` - Get customer addresses
- `GET /api/customers/multiple-addresses/list` - Get customers with multiple addresses

### Addresses
- `GET /api/addresses` - Get all addresses (with pagination)
- `GET /api/addresses/search` - Search addresses
- `GET /api/addresses/:id` - Get address by ID
- `POST /api/addresses` - Create new address
- `PUT /api/addresses/:id` - Update address
- `DELETE /api/addresses/:id` - Delete address
- `PUT /api/addresses/:id/set-primary` - Set address as primary

## 🎯 Key Features Implementation

### 1. Customer CRUD Operations
- ✅ **Create**: Form validation, duplicate phone/email check
- ✅ **Read**: Paginated list, search functionality, detailed view
- ✅ **Update**: Edit form with validation, conflict resolution
- ✅ **Delete**: Confirmation modal, cascade delete addresses

### 2. Address Management
- ✅ **Multiple Addresses**: Support for multiple addresses per customer
- ✅ **Primary Address**: Only one primary address per customer
- ✅ **Address Types**: Home, Work, Other categorization
- ✅ **Validation**: Indian pincode format, required fields

### 3. Search & Filter
- ✅ **Customer Search**: By name, phone, email
- ✅ **Address Search**: By city, state, pincode
- ✅ **Advanced Filters**: Multiple criteria combination
- ✅ **Clear Filters**: Reset all applied filters

### 4. Pagination & Sorting
- ✅ **Pagination**: Configurable page size, navigation controls
- ✅ **Sorting**: Multiple sort fields, ascending/descending
- ✅ **Performance**: Efficient database queries with indexes

### 5. Validation & Error Handling
- ✅ **Client-side**: Real-time form validation
- ✅ **Server-side**: Joi schema validation
- ✅ **Error Messages**: User-friendly error display
- ✅ **Logging**: Comprehensive error logging with Winston

### 6. Responsive Design
- ✅ **Mobile-first**: Optimized for mobile devices
- ✅ **Tablet**: Responsive layout for tablets
- ✅ **Desktop**: Full-featured desktop experience
- ✅ **CSS Media Queries**: Breakpoint-based styling

## 🧪 Testing

### Manual Testing Scenarios

#### Customer Management
1. **Create Customer**
   - Valid data submission
   - Invalid phone number format
   - Duplicate phone number
   - Missing required fields

2. **Read Customer**
   - View customer list
   - Search functionality
   - Pagination navigation
   - Customer detail view

3. **Update Customer**
   - Edit existing customer
   - Update phone number (duplicate check)
   - Update email (duplicate check)
   - Partial updates

4. **Delete Customer**
   - Delete confirmation
   - Cascade delete addresses
   - Error handling

#### Address Management
1. **Create Address**
   - Valid address data
   - Invalid pincode format
   - Set as primary address
   - Multiple addresses per customer

2. **Address Operations**
   - Edit address details
   - Set primary address
   - Delete address (only address check)
   - Address type changes

#### Search & Filter
1. **Customer Search**
   - Search by name
   - Search by phone
   - Search by email
   - Combined search criteria

2. **Address Search**
   - Search by city
   - Search by state
   - Search by pincode
   - Filter by address type

#### Multiple Addresses
1. **View Multiple Addresses**
   - List customers with multiple addresses
   - Address count display
   - City/state aggregation
   - Sorting options

## 🚀 Production Deployment

### Build for Production
```bash
# Build the React app
npm run build

# Start production server
npm start
```

### Environment Variables
Create a `.env` file in the server directory:
```env
NODE_ENV=production
PORT=5000
```

## 📝 API Documentation

### Request/Response Examples

#### Create Customer
```bash
POST /api/customers
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "phone_number": "+91-9876543210",
  "email": "john.doe@example.com"
}
```

#### Create Address
```bash
POST /api/addresses
Content-Type: application/json

{
  "customer_id": 1,
  "address_line1": "123 Main Street",
  "address_line2": "Apt 4B",
  "city": "Mumbai",
  "state": "Maharashtra",
  "pincode": "400001",
  "address_type": "home",
  "is_primary": true
}
```

## 🔧 Development

### Available Scripts
- `npm run dev` - Start development servers
- `npm run server` - Start backend server only
- `npm run client` - Start frontend only
- `npm run build` - Build for production
- `npm run install-all` - Install all dependencies

### Code Structure
- **Components**: Reusable UI components
- **Pages**: Route-specific page components
- **Services**: API communication layer
- **Utils**: Helper functions and validation
- **Controllers**: Backend business logic
- **Routes**: API endpoint definitions
- **Middleware**: Request processing middleware

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill process on port 5000
   npx kill-port 5000
   ```

2. **Database Connection Issues**
   - Check if SQLite database file exists
   - Verify file permissions
   - Check server logs

3. **CORS Issues**
   - Verify CORS configuration in server
   - Check frontend proxy settings

4. **Build Issues**
   - Clear node_modules and reinstall
   - Check Node.js version compatibility

## 📊 Performance Considerations

- **Database Indexes**: Optimized queries with proper indexing
- **Pagination**: Efficient data loading with pagination
- **Caching**: React Query for client-side caching
- **Lazy Loading**: Component-based code splitting
- **Image Optimization**: Optimized assets and icons

## 🔒 Security Features

- **Input Validation**: Client and server-side validation
- **SQL Injection Prevention**: Parameterized queries
- **XSS Protection**: Input sanitization
- **Rate Limiting**: API request limiting
- **CORS Configuration**: Secure cross-origin requests
- **Helmet.js**: Security headers

## 📈 Future Enhancements

- [ ] User authentication and authorization
- [ ] File upload for customer documents
- [ ] Email notifications
- [ ] Advanced reporting and analytics
- [ ] API rate limiting per user
- [ ] Database backup and recovery
- [ ] Unit and integration tests
- [ ] Docker containerization

## 📞 Support

For any issues or questions regarding this assessment:
1. Check the troubleshooting section
2. Review the API documentation
3. Check server logs in `server/logs/`
4. Verify database connectivity

## 🎉 Conclusion

This CRUD application demonstrates proficiency in:
- ✅ React.js with modern hooks and routing
- ✅ Node.js/Express.js backend development
- ✅ SQLite database management
- ✅ RESTful API design
- ✅ Form validation and error handling
- ✅ Responsive web design
- ✅ Search and filtering functionality
- ✅ Pagination and sorting
- ✅ Multiple address management
- ✅ Comprehensive CRUD operations

The application is production-ready with proper error handling, validation, logging, and security measures implemented throughout.
