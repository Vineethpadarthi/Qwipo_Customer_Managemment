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

// Get all addresses with pagination and filters
const getAllAddresses = (req, res) => {
  const {
    page = 1,
    limit = 10,
    sortBy = 'created_at',
    sortOrder = 'DESC',
    city,
    state,
    pincode,
    address_type
  } = req.query;

  const offset = (parseInt(page) - 1) * parseInt(limit);
  const db = getDb();

  let whereConditions = [];
  let params = [];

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

  if (address_type) {
    whereConditions.push('a.address_type = ?');
    params.push(address_type);
  }

  const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

  // Validate sortBy to prevent SQL injection
  const allowedSortFields = ['id', 'city', 'state', 'pincode', 'address_type', 'is_primary', 'created_at', 'updated_at'];
  const validSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
  const validSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const countQuery = `
    SELECT COUNT(*) as total 
    FROM addresses a
    INNER JOIN customers c ON a.customer_id = c.id
    ${whereClause}
  `;

  const dataQuery = `
    SELECT 
      a.*,
      c.first_name,
      c.last_name,
      c.phone_number,
      c.email
    FROM addresses a
    INNER JOIN customers c ON a.customer_id = c.id
    ${whereClause}
    ORDER BY a.${validSortBy} ${validSortOrder}
    LIMIT ? OFFSET ?
  `;

  db.get(countQuery, params, (err, countRow) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'getAllAddresses - count');
    }

    const total = countRow.total;
    const totalPages = Math.ceil(total / parseInt(limit));

    db.all(dataQuery, [...params, parseInt(limit), offset], (err, rows) => {
      db.close();
      
      if (err) {
        return handleDbError(err, res, 'getAllAddresses - data');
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

// Search addresses by city, state, pincode
const searchAddresses = (req, res) => {
  const {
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

  if (whereConditions.length === 0) {
    db.close();
    return res.status(400).json({
      success: false,
      message: 'At least one search parameter (city, state, pincode) is required'
    });
  }

  const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

  const countQuery = `
    SELECT COUNT(*) as total 
    FROM addresses a
    INNER JOIN customers c ON a.customer_id = c.id
    ${whereClause}
  `;

  const dataQuery = `
    SELECT 
      a.*,
      c.first_name,
      c.last_name,
      c.phone_number,
      c.email
    FROM addresses a
    INNER JOIN customers c ON a.customer_id = c.id
    ${whereClause}
    ORDER BY a.is_primary DESC, a.created_at DESC
    LIMIT ? OFFSET ?
  `;

  db.get(countQuery, params, (err, countRow) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'searchAddresses - count');
    }

    const total = countRow.total;
    const totalPages = Math.ceil(total / parseInt(limit));

    db.all(dataQuery, [...params, parseInt(limit), offset], (err, rows) => {
      db.close();
      
      if (err) {
        return handleDbError(err, res, 'searchAddresses - data');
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

// Get address by ID
const getAddressById = (req, res) => {
  const { id } = req.params;
  const db = getDb();

  const query = `
    SELECT 
      a.*,
      c.first_name,
      c.last_name,
      c.phone_number,
      c.email
    FROM addresses a
    INNER JOIN customers c ON a.customer_id = c.id
    WHERE a.id = ?
  `;

  db.get(query, [id], (err, row) => {
    db.close();
    
    if (err) {
      return handleDbError(err, res, 'getAddressById');
    }

    if (!row) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    res.json({
      success: true,
      data: row
    });
  });
};

// Create new address
const createAddress = (req, res) => {
  const { customer_id, address_line1, address_line2, city, state, pincode, country, address_type, is_primary } = req.validatedData;
  const db = getDb();

  // Check if customer exists
  db.get('SELECT id FROM customers WHERE id = ?', [customer_id], (err, customer) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'createAddress - check customer');
    }

    if (!customer) {
      db.close();
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // If this is being set as primary, unset other primary addresses for this customer
    if (is_primary) {
      db.run('UPDATE addresses SET is_primary = 0 WHERE customer_id = ?', [customer_id], (err) => {
        if (err) {
          db.close();
          return handleDbError(err, res, 'createAddress - unset primary');
        }

        insertAddress();
      });
    } else {
      insertAddress();
    }

    function insertAddress() {
      const insertQuery = `
        INSERT INTO addresses (customer_id, address_line1, address_line2, city, state, pincode, country, address_type, is_primary)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.run(insertQuery, [customer_id, address_line1, address_line2, city, state, pincode, country, address_type, is_primary], function(err) {
        db.close();
        
        if (err) {
          return handleDbError(err, res, 'createAddress - insert');
        }

        logger.info(`Address created with ID: ${this.lastID} for customer: ${customer_id}`);
        
        res.status(201).json({
          success: true,
          message: 'Address created successfully',
          data: {
            id: this.lastID,
            customer_id,
            address_line1,
            address_line2,
            city,
            state,
            pincode,
            country,
            address_type,
            is_primary
          }
        });
      });
    }
  });
};

// Update address
const updateAddress = (req, res) => {
  const { id } = req.params;
  const updateData = req.validatedData;
  const db = getDb();

  // Check if address exists
  db.get('SELECT * FROM addresses WHERE id = ?', [id], (err, address) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'updateAddress - check existence');
    }

    if (!address) {
      db.close();
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // If this is being set as primary, unset other primary addresses for this customer
    if (updateData.is_primary && !address.is_primary) {
      db.run('UPDATE addresses SET is_primary = 0 WHERE customer_id = ? AND id != ?', [address.customer_id, id], (err) => {
        if (err) {
          db.close();
          return handleDbError(err, res, 'updateAddress - unset primary');
        }

        performUpdate();
      });
    } else {
      performUpdate();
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

      const updateQuery = `UPDATE addresses SET ${fields.join(', ')} WHERE id = ?`;

      db.run(updateQuery, values, function(err) {
        db.close();
        
        if (err) {
          return handleDbError(err, res, 'updateAddress - update');
        }

        if (this.changes === 0) {
          return res.status(404).json({
            success: false,
            message: 'Address not found or no changes made'
          });
        }

        logger.info(`Address updated with ID: ${id}`);
        
        res.json({
          success: true,
          message: 'Address updated successfully',
          data: {
            id: parseInt(id),
            ...updateData
          }
        });
      });
    }
  });
};

// Delete address
const deleteAddress = (req, res) => {
  const { id } = req.params;
  const db = getDb();

  // Check if address exists
  db.get('SELECT * FROM addresses WHERE id = ?', [id], (err, address) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'deleteAddress - check existence');
    }

    if (!address) {
      db.close();
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    // Check if this is the only address for the customer
    db.get('SELECT COUNT(*) as count FROM addresses WHERE customer_id = ?', [address.customer_id], (err, countRow) => {
      if (err) {
        db.close();
        return handleDbError(err, res, 'deleteAddress - count addresses');
      }

      if (countRow.count === 1) {
        db.close();
        return res.status(400).json({
          success: false,
          message: 'Cannot delete the only address for a customer'
        });
      }

      // Delete address
      db.run('DELETE FROM addresses WHERE id = ?', [id], function(err) {
        db.close();
        
        if (err) {
          return handleDbError(err, res, 'deleteAddress - delete');
        }

        logger.info(`Address deleted with ID: ${id}`);
        
        res.json({
          success: true,
          message: 'Address deleted successfully'
        });
      });
    });
  });
};

// Set address as primary
const setPrimaryAddress = (req, res) => {
  const { id } = req.params;
  const db = getDb();

  // Check if address exists
  db.get('SELECT * FROM addresses WHERE id = ?', [id], (err, address) => {
    if (err) {
      db.close();
      return handleDbError(err, res, 'setPrimaryAddress - check existence');
    }

    if (!address) {
      db.close();
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      });
    }

    if (address.is_primary) {
      db.close();
      return res.status(400).json({
        success: false,
        message: 'Address is already set as primary'
      });
    }

    // Start transaction
    db.serialize(() => {
      // Unset all primary addresses for this customer
      db.run('UPDATE addresses SET is_primary = 0 WHERE customer_id = ?', [address.customer_id], (err) => {
        if (err) {
          db.close();
          return handleDbError(err, res, 'setPrimaryAddress - unset primary');
        }

        // Set this address as primary
        db.run('UPDATE addresses SET is_primary = 1 WHERE id = ?', [id], function(err) {
          db.close();
          
          if (err) {
            return handleDbError(err, res, 'setPrimaryAddress - set primary');
          }

          logger.info(`Address set as primary with ID: ${id}`);
          
          res.json({
            success: true,
            message: 'Address set as primary successfully',
            data: {
              id: parseInt(id),
              customer_id: address.customer_id,
              is_primary: true
            }
          });
        });
      });
    });
  });
};

module.exports = {
  getAllAddresses,
  searchAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
  setPrimaryAddress
};
