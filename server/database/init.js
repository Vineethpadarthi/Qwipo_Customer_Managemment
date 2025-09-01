const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'qwipo.db');

// Ensure logs directory exists
const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
        reject(err);
        return;
      }
      console.log('Connected to SQLite database');
    });

    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON');

    // Create customers table
    const createCustomersTable = `
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone_number TEXT NOT NULL UNIQUE,
        email TEXT UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create addresses table
    const createAddressesTable = `
      CREATE TABLE IF NOT EXISTS addresses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_id INTEGER NOT NULL,
        address_line1 TEXT NOT NULL,
        address_line2 TEXT,
        city TEXT NOT NULL,
        state TEXT NOT NULL,
        pincode TEXT NOT NULL,
        country TEXT DEFAULT 'India',
        address_type TEXT DEFAULT 'home' CHECK (address_type IN ('home', 'work', 'other')),
        is_primary BOOLEAN DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE
      )
    `;

    // Create indexes for better performance
    const createIndexes = [
      'CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone_number)',
      'CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email)',
      'CREATE INDEX IF NOT EXISTS idx_addresses_customer_id ON addresses(customer_id)',
      'CREATE INDEX IF NOT EXISTS idx_addresses_city ON addresses(city)',
      'CREATE INDEX IF NOT EXISTS idx_addresses_state ON addresses(state)',
      'CREATE INDEX IF NOT EXISTS idx_addresses_pincode ON addresses(pincode)',
      'CREATE INDEX IF NOT EXISTS idx_addresses_primary ON addresses(is_primary)'
    ];

    // Create triggers for updated_at timestamps
    const createTriggers = [
      `CREATE TRIGGER IF NOT EXISTS update_customers_timestamp 
       AFTER UPDATE ON customers
       BEGIN
         UPDATE customers SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
       END`,
      `CREATE TRIGGER IF NOT EXISTS update_addresses_timestamp 
       AFTER UPDATE ON addresses
       BEGIN
         UPDATE addresses SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
       END`
    ];

    // Execute all SQL statements
    const statements = [
      createCustomersTable,
      createAddressesTable,
      ...createIndexes,
      ...createTriggers
    ];

    let completed = 0;
    const total = statements.length;

    statements.forEach((sql, index) => {
      db.run(sql, (err) => {
        if (err) {
          console.error(`Error executing statement ${index + 1}:`, err.message);
          reject(err);
          return;
        }
        
        completed++;
        if (completed === total) {
          console.log('Database tables and indexes created successfully');
          
          // Insert sample data if tables are empty
          insertSampleData(db)
            .then(() => {
              db.close((err) => {
                if (err) {
                  console.error('Error closing database:', err.message);
                  reject(err);
                } else {
                  console.log('Database connection closed');
                  resolve();
                }
              });
            })
            .catch(reject);
        }
      });
    });
  });
};

const insertSampleData = (db) => {
  return new Promise((resolve, reject) => {
    // Check if customers table is empty
    db.get('SELECT COUNT(*) as count FROM customers', (err, row) => {
      if (err) {
        reject(err);
        return;
      }

      if (row.count > 0) {
        console.log('Sample data already exists');
        resolve();
        return;
      }

      console.log('Inserting sample data...');

      const sampleCustomers = [
        {
          first_name: 'John',
          last_name: 'Doe',
          phone_number: '+91-9876543210',
          email: 'john.doe@example.com'
        },
        {
          first_name: 'Jane',
          last_name: 'Smith',
          phone_number: '+91-9876543211',
          email: 'jane.smith@example.com'
        },
        {
          first_name: 'Mike',
          last_name: 'Johnson',
          phone_number: '+91-9876543212',
          email: 'mike.johnson@example.com'
        }
      ];

      const sampleAddresses = [
        {
          customer_id: 1,
          address_line1: '123 Main Street',
          address_line2: 'Apt 4B',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          address_type: 'home',
          is_primary: 1
        },
        {
          customer_id: 1,
          address_line1: '456 Business Park',
          address_line2: 'Office 201',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400002',
          address_type: 'work',
          is_primary: 0
        },
        {
          customer_id: 2,
          address_line1: '789 Residential Complex',
          address_line2: 'Block A, Unit 5',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110001',
          address_type: 'home',
          is_primary: 1
        },
        {
          customer_id: 3,
          address_line1: '321 Garden Villa',
          address_line2: 'Villa 12',
          city: 'Bangalore',
          state: 'Karnataka',
          pincode: '560001',
          address_type: 'home',
          is_primary: 1
        }
      ];

      let customersInserted = 0;
      let addressesInserted = 0;

      // Insert customers
      sampleCustomers.forEach((customer, index) => {
        const stmt = db.prepare(`
          INSERT INTO customers (first_name, last_name, phone_number, email)
          VALUES (?, ?, ?, ?)
        `);
        
        stmt.run([customer.first_name, customer.last_name, customer.phone_number, customer.email], (err) => {
          if (err) {
            console.error('Error inserting customer:', err.message);
            reject(err);
            return;
          }
          
          customersInserted++;
          if (customersInserted === sampleCustomers.length) {
            // Insert addresses
            sampleAddresses.forEach((address, index) => {
              const stmt = db.prepare(`
                INSERT INTO addresses (customer_id, address_line1, address_line2, city, state, pincode, address_type, is_primary)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
              `);
              
              stmt.run([
                address.customer_id,
                address.address_line1,
                address.address_line2,
                address.city,
                address.state,
                address.pincode,
                address.address_type,
                address.is_primary
              ], (err) => {
                if (err) {
                  console.error('Error inserting address:', err.message);
                  reject(err);
                  return;
                }
                
                addressesInserted++;
                if (addressesInserted === sampleAddresses.length) {
                  console.log('Sample data inserted successfully');
                  resolve();
                }
              });
            });
          }
        });
      });
    });
  });
};

module.exports = { initializeDatabase };
