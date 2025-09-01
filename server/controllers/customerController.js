const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const winston = require('winston');

const dbPath = path.join(__dirname, '..', 'database', 'qwipo.db');

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({ format: winston.format.simple() })
  ]
});

// Helper function to get database connection
const getDb = () => {
  return new sqlite3.Database(dbPath);
};

// Helper function to handle database errors
const handleDbError = (err, res, operation) => {
  logger.error(`Database error during ${operation}:`, err);
  res.status(500).json({
    success: false,
    message: 'Database error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
};

// Get all customers with pagination and search
const getAllCustomers = (req, res) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'created_at',
    sortOrder = 'DESC',
    search = ''
  } = req.query;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const db = getDb();

  let whereClause = '';
  let params = [];

  if (search) {
    whereClause = `WHERE (first_name LIKE ? OR last_name LIKE ? OR phone_number LIKE ? OR email LIKE ?)`;
    const searchTerm = `%${search}%`;
    params = [searchTerm, searchTerm, searchTerm, searchTerm];
  }

  // Validate sortBy to prevent SQL injection
  const allowedSortFields = ['id', 'first_name', 'last_name', 'phone_number', 'email', 'created_at', 'updated_at'];
  const validSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
  const validSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const countQuery = `SELECT COUNT(*) as total FROM customers ${whereClause}`;
  const dataQuery = `
    SELECT 
      c.*,
      COUNT(a.id) as address_count,
      GROUP_CONCAT(a.city) as cities
    FROM customers c
    LEFT JOIN addresses a ON c.id = a.customer_id
    ${whereClause}
    GROUP BY c.id
    ORDER BY c.${validSortBy} ${validSortOrder}
    LIMIT ? OFFSET ?
  `;

  db.get(countQuery, params, (err, countRow) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'getAllCustomers - count');
    }

    const total = countRow.total;
    const totalPages = Math.ceil(total / parseInt(limit));

    db.all(dataQuery, [...params, parseInt(limit), offset], (err, rows) => {
      db.close();
      
      if (err) {
        return handleDbError(err, res, 'getAllCustomers - data');
      }

      res.json({
        success: true,
        data: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      });
    });
  });
};

// Search customers by various criteria
const searchCustomers = (req, res) => {
  const {
    name,
    phone,
    email,
    city,
    state,
    pincode,
    page = 1,
    limit = 10
  } = req.query;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const db = getDb();

  let whereConditions = [];
  let params = [];

  if (name) {
    whereConditions.push('(c.first_name LIKE ? OR c.last_name LIKE ?)');
    const nameTerm = `%${name}%`;
    params.push(nameTerm, nameTerm);
  }

  if (phone) {
    whereConditions.push('c.phone_number LIKE ?');
    params.push(`%${phone}%`);
  }

  if (email) {
    whereConditions.push('c.email LIKE ?');
    params.push(`%${email}%`);
  }

  if (city) {
    whereConditions.push('a.city LIKE ?');
    params.push(`%${city}%`);
  }

  if (state) {
    whereConditions.push('a.state LIKE ?');
    params.push(`%${state}%`);
  }

  if (pincode) {
    whereConditions.push('a.pincode LIKE ?');
    params.push(`%${pincode}%`);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  const countQuery = `
    SELECT COUNT(DISTINCT c.id) as total 
    FROM customers c
    LEFT JOIN addresses a ON c.id = a.customer_id
    ${whereClause}
  `;

  const dataQuery = `
    SELECT DISTINCT
      c.*,
      COUNT(DISTINCT a.id) as address_count,
      GROUP_CONCAT(DISTINCT a.city) as cities
    FROM customers c
    LEFT JOIN addresses a ON c.id = a.customer_id
    ${whereClause}
    GROUP BY c.id
    ORDER BY c.created_at DESC
    LIMIT ? OFFSET ?
  `;

  db.get(countQuery, params, (err, countRow) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'searchCustomers - count');
    }

    const total = countRow.total;
    const totalPages = Math.ceil(total / parseInt(limit));

    db.all(dataQuery, [...params, parseInt(limit), offset], (err, rows) => {
      db.close();
      
      if (err) {
        return handleDbError(err, res, 'searchCustomers - data');
      }

      res.json({
        success: true,
        data: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      });
    });
  });
};

// Get customer by ID
const getCustomerById = (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const query = `
    SELECT 
      c.*,
      COUNT(a.id) as address_count
    FROM customers c
    LEFT JOIN addresses a ON c.id = a.customer_id
    WHERE c.id = ?
    GROUP BY c.id
  `;

  db.get(query, [id], (err, row) => {
    db.close();
    
    if (err) {
      return handleDbError(err, res, 'getCustomerById');
    }

    if (!row) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.json({
      success: true,
      data: row
    });
  });
};

// Create new customer
const createCustomer = (req, res) => {
  const { first_name, last_name, phone_number, email } = req.validatedData;
  const db = getDb();

  // Check if phone number already exists
  const checkPhoneQuery = 'SELECT id FROM customers WHERE phone_number = ?';
  
  db.get(checkPhoneQuery, [phone_number], (err, existingCustomer) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'createCustomer - phone check');
    }

    if (existingCustomer) {
      db.close();
      return res.status(409).json({
        success: false,
        message: 'Customer with this phone number already exists'
      });
    }

    // Check if email already exists (if provided)
    if (email) {
      const checkEmailQuery = 'SELECT id FROM customers WHERE email = ?';
      db.get(checkEmailQuery, [email], (err, existingEmail) => {
        if (err) {
          db.close();
          return handleDbError(err, res, 'createCustomer - email check');
        }

        if (existingEmail) {
          db.close();
          return res.status(409).json({
            success: false,
            message: 'Customer with this email already exists'
          });
        }

        // Insert customer
        insertCustomer();
      });
    } else {
      insertCustomer();
    }

    function insertCustomer() {
      const insertQuery = `
        INSERT INTO customers (first_name, last_name, phone_number, email)
        VALUES (?, ?, ?, ?)
      `;

      db.run(insertQuery, [first_name, last_name, phone_number, email], function(err) {
        db.close();
        
        if (err) {
          return handleDbError(err, res, 'createCustomer - insert');
        }

        logger.info(`Customer created with ID: ${this.lastID}`);
        
        res.status(201).json({
          success: true,
          message: 'Customer created successfully',
          data: {
            id: this.lastID,
            first_name,
            last_name,
            phone_number,
            email
          }
        });
      });
    }
  });
};

// Update customer
const updateCustomer = (req, res) => {
  const { id } = req.params;
  const updateData = req.validatedData;
  const db = getDb();

  // Check if customer exists
  db.get('SELECT * FROM customers WHERE id = ?', [id], (err, customer) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'updateCustomer - check existence');
    }

    if (!customer) {
      db.close();
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Check for duplicate phone number (if phone_number is being updated)
    if (updateData.phone_number && updateData.phone_number !== customer.phone_number) {
      db.get('SELECT id FROM customers WHERE phone_number = ? AND id != ?', [updateData.phone_number, id], (err, existingPhone) => {
        if (err) {
          db.close();
          return handleDbError(err, res, 'updateCustomer - phone check');
        }

        if (existingPhone) {
          db.close();
          return res.status(409).json({
            success: false,
            message: 'Customer with this phone number already exists'
          });
        }

        checkEmailAndUpdate();
      });
    } else {
      checkEmailAndUpdate();
    }

    function checkEmailAndUpdate() {
      // Check for duplicate email (if email is being updated)
      if (updateData.email && updateData.email !== customer.email) {
        db.get('SELECT id FROM customers WHERE email = ? AND id != ?', [updateData.email, id], (err, existingEmail) => {
          if (err) {
            db.close();
            return handleDbError(err, res, 'updateCustomer - email check');
          }

          if (existingEmail) {
            db.close();
            return res.status(409).json({
              success: false,
              message: 'Customer with this email already exists'
            });
          }

          performUpdate();
        });
      } else {
        performUpdate();
      }
    }

    function performUpdate() {
      const fields = [];
      const values = [];

      Object.keys(updateData).forEach(key => {
        if (updateData[key] !== undefined) {
          fields.push(`${key} = ?`);
          values.push(updateData[key]);
        }
      });

      if (fields.length === 0) {
        db.close();
        return res.status(400).json({
          success: false,
          message: 'No valid fields to update'
        });
      }

      values.push(id);

      const updateQuery = `UPDATE customers SET ${fields.join(', ')} WHERE id = ?`;

      db.run(updateQuery, values, function(err) {
        db.close();
        
        if (err) {
          return handleDbError(err, res, 'updateCustomer - update');
        }

        if (this.changes === 0) {
          return res.status(404).json({
            success: false,
            message: 'Customer not found or no changes made'
          });
        }

        logger.info(`Customer updated with ID: ${id}`);
        
        res.json({
          success: true,
          message: 'Customer updated successfully',
          data: {
            id: parseInt(id),
            ...updateData
          }
        });
      });
    }
  });
};

// Delete customer
const deleteCustomer = (req, res) => {
  const { id } = req.params;
  const db = getDb();

  // Check if customer exists
  db.get('SELECT * FROM customers WHERE id = ?', [id], (err, customer) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'deleteCustomer - check existence');
    }

    if (!customer) {
      db.close();
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Delete customer (addresses will be deleted automatically due to CASCADE)
    db.run('DELETE FROM customers WHERE id = ?', [id], function(err) {
      db.close();
      
      if (err) {
        return handleDbError(err, res, 'deleteCustomer - delete');
      }

      logger.info(`Customer deleted with ID: ${id}`);
      
      res.json({
        success: true,
        message: 'Customer deleted successfully'
      });
    });
  });
};

// Get customer addresses
const getCustomerAddresses = (req, res) => {
  const { id } = req.params;
  const db = getDb();

  // Check if customer exists
  db.get('SELECT id FROM customers WHERE id = ?', [id], (err, customer) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'getCustomerAddresses - check customer');
    }

    if (!customer) {
      db.close();
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    const query = `
      SELECT * FROM addresses 
      WHERE customer_id = ? 
      ORDER BY is_primary DESC, created_at ASC
    `;

    db.all(query, [id], (err, rows) => {
      db.close();
      
      if (err) {
        return handleDbError(err, res, 'getCustomerAddresses');
      }

      res.json({
        success: true,
        data: rows
      });
    });
  });
};

// Get customers with multiple addresses
const getCustomersWithMultipleAddresses = (req, res) => {
  const {
    page = 1,
    limit = 10
  } = req.query;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const db = getDb();

  const countQuery = `
    SELECT COUNT(*) as total
    FROM customers c
    WHERE (
      SELECT COUNT(*) 
      FROM addresses a 
      WHERE a.customer_id = c.id
    ) > 1
  `;

  const dataQuery = `
    SELECT 
      c.*,
      COUNT(a.id) as address_count,
      GROUP_CONCAT(a.city) as cities,
      GROUP_CONCAT(a.state) as states
    FROM customers c
    INNER JOIN addresses a ON c.id = a.customer_id
    WHERE (
      SELECT COUNT(*) 
      FROM addresses a2 
      WHERE a2.customer_id = c.id
    ) > 1
    GROUP BY c.id
    ORDER BY address_count DESC, c.created_at DESC
    LIMIT ? OFFSET ?
  `;

  db.get(countQuery, [], (err, countRow) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'getCustomersWithMultipleAddresses - count');
    }

    const total = countRow.total;
    const totalPages = Math.ceil(total / parseInt(limit));

    db.all(dataQuery, [parseInt(limit), offset], (err, rows) => {
      db.close();
      
      if (err) {
        return handleDbError(err, res, 'getCustomersWithMultipleAddresses - data');
      }

      res.json({
        success: true,
        data: rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      });
    });
  });
};

// Mark customer as having only one address
const markAsSingleAddress = (req, res) => {
  const { id } = req.params;
  const db = getDb();

  // Check if customer exists and count addresses
  const checkQuery = `
    SELECT 
      c.*,
      COUNT(a.id) as address_count
    FROM customers c
    LEFT JOIN addresses a ON c.id = a.customer_id
    WHERE c.id = ?
    GROUP BY c.id
  `;

  db.get(checkQuery, [id], (err, customer) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'markAsSingleAddress - check');
    }

    if (!customer) {
      db.close();
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    if (customer.address_count > 1) {
      db.close();
      return res.status(400).json({
        success: false,
        message: 'Customer has multiple addresses. Cannot mark as single address.'
      });
    }

    if (customer.address_count === 0) {
      db.close();
      return res.status(400).json({
        success: false,
        message: 'Customer has no addresses'
      });
    }

    // Customer already has only one address
    res.json({
      success: true,
      message: 'Customer already has only one address',
      data: {
        id: customer.id,
        address_count: customer.address_count
      }
    });
  });
};

module.exports = {
  getAllCustomers,
  searchCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerAddresses,
  getCustomersWithMultipleAddresses,
  markAsSingleAddress
};
