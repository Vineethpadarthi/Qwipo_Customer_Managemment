const express = require('express');
const router = express.Router();
const addressController = require('../controllers/addressController');
const { validateAddress, validateAddressUpdate } = require('../middleware/validation');

// GET /api/addresses - Get all addresses with pagination and filters
router.get('/', addressController.getAllAddresses);

// GET /api/addresses/search - Search addresses by city, state, pincode
router.get('/search', addressController.searchAddresses);

// GET /api/addresses/:id - Get address by ID
router.get('/:id', addressController.getAddressById);

// POST /api/addresses - Create new address
router.post('/', validateAddress, addressController.createAddress);

// PUT /api/addresses/:id - Update address
router.put('/:id', validateAddressUpdate, addressController.updateAddress);

// DELETE /api/addresses/:id - Delete address
router.delete('/:id', addressController.deleteAddress);

// PUT /api/addresses/:id/set-primary - Set address as primary
router.put('/:id/set-primary', addressController.setPrimaryAddress);

module.exports = router;
