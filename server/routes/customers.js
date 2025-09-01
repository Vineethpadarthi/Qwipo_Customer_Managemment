const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { validateCustomer, validateCustomerUpdate } = require('../middleware/validation');

// GET /api/customers - Get all customers with pagination and search
router.get('/', customerController.getAllCustomers);

// GET /api/customers/search - Search customers by various criteria
router.get('/search', customerController.searchCustomers);

// GET /api/customers/:id - Get customer by ID
router.get('/:id', customerController.getCustomerById);

// POST /api/customers - Create new customer
router.post('/', validateCustomer, customerController.createCustomer);

// PUT /api/customers/:id - Update customer
router.put('/:id', validateCustomerUpdate, customerController.updateCustomer);

// DELETE /api/customers/:id - Delete customer
router.delete('/:id', customerController.deleteCustomer);

// GET /api/customers/:id/addresses - Get customer addresses
router.get('/:id/addresses', customerController.getCustomerAddresses);

// GET /api/customers/multiple-addresses - Get customers with multiple addresses
router.get('/multiple-addresses/list', customerController.getCustomersWithMultipleAddresses);

// PUT /api/customers/:id/single-address - Mark customer as having only one address
router.put('/:id/single-address', customerController.markAsSingleAddress);

module.exports = router;
