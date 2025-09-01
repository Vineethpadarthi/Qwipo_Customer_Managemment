const request = require('supertest');
const app = require('../index');

describe('Address API Tests', () => {
  let customerId;
  let addressId;

  // Test data
  const testCustomer = {
    first_name: 'Address',
    last_name: 'Test',
    phone_number: '+91-9876543212',
    email: 'addresstest@example.com'
  };

  const testAddress = {
    customer_id: 1, // Will be updated after customer creation
    address_line1: '123 Test Street',
    address_line2: 'Apt 1A',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400001',
    country: 'India',
    address_type: 'home',
    is_primary: true
  };

  const updatedAddress = {
    address_line1: '456 Updated Street',
    address_line2: 'Apt 2B',
    city: 'Delhi',
    state: 'Delhi',
    pincode: '110001',
    country: 'India',
    address_type: 'work',
    is_primary: false
  };

  beforeAll(async () => {
    // Create a test customer first
    const customerResponse = await request(app)
      .post('/api/customers')
      .send(testCustomer);
    
    customerId = customerResponse.body.data.id;
    testAddress.customer_id = customerId;
  });

  afterAll(async () => {
    // Clean up test customer
    if (customerId) {
      await request(app).delete(`/api/customers/${customerId}`);
    }
  });

  describe('POST /api/addresses', () => {
    it('should create a new address', async () => {
      const response = await request(app)
        .post('/api/addresses')
        .send(testAddress)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.address_line1).toBe(testAddress.address_line1);
      expect(response.body.data.city).toBe(testAddress.city);
      expect(response.body.data.state).toBe(testAddress.state);
      expect(response.body.data.pincode).toBe(testAddress.pincode);
      expect(response.body.data.address_type).toBe(testAddress.address_type);
      expect(response.body.data.is_primary).toBe(testAddress.is_primary);

      addressId = response.body.data.id;
    });

    it('should return validation error for invalid data', async () => {
      const invalidAddress = {
        customer_id: customerId,
        address_line1: '',
        city: '',
        state: '',
        pincode: 'invalid',
        address_type: 'invalid'
      };

      const response = await request(app)
        .post('/api/addresses')
        .send(invalidAddress)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should return error for non-existent customer', async () => {
      const addressWithInvalidCustomer = {
        ...testAddress,
        customer_id: 99999
      };

      const response = await request(app)
        .post('/api/addresses')
        .send(addressWithInvalidCustomer)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('Customer not found');
    });
  });

  describe('GET /api/addresses', () => {
    it('should get all addresses', async () => {
      const response = await request(app)
        .get('/api/addresses')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.pagination).toBeDefined();
    });

    it('should get addresses with pagination', async () => {
      const response = await request(app)
        .get('/api/addresses?page=1&limit=5')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.pagination.currentPage).toBe(1);
      expect(response.body.pagination.itemsPerPage).toBe(5);
    });

    it('should filter addresses by city', async () => {
      const response = await request(app)
        .get('/api/addresses?city=Mumbai')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });
  });

  describe('GET /api/addresses/:id', () => {
    it('should get address by ID', async () => {
      const response = await request(app)
        .get(`/api/addresses/${addressId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(addressId);
      expect(response.body.data.address_line1).toBe(testAddress.address_line1);
    });

    it('should return 404 for non-existent address', async () => {
      const response = await request(app)
        .get('/api/addresses/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('PUT /api/addresses/:id', () => {
    it('should update address', async () => {
      const response = await request(app)
        .put(`/api/addresses/${addressId}`)
        .send(updatedAddress)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.address_line1).toBe(updatedAddress.address_line1);
      expect(response.body.data.city).toBe(updatedAddress.city);
      expect(response.body.data.state).toBe(updatedAddress.state);
      expect(response.body.data.pincode).toBe(updatedAddress.pincode);
    });

    it('should return 404 for non-existent address', async () => {
      const response = await request(app)
        .put('/api/addresses/99999')
        .send(updatedAddress)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('PUT /api/addresses/:id/set-primary', () => {
    it('should set address as primary', async () => {
      const response = await request(app)
        .put(`/api/addresses/${addressId}/set-primary`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.is_primary).toBe(true);
    });

    it('should return error if address is already primary', async () => {
      const response = await request(app)
        .put(`/api/addresses/${addressId}/set-primary`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('already set as primary');
    });
  });

  describe('GET /api/addresses/search', () => {
    it('should search addresses by city', async () => {
      const response = await request(app)
        .get('/api/addresses/search?city=Delhi')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });

    it('should search addresses by state', async () => {
      const response = await request(app)
        .get('/api/addresses/search?state=Delhi')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });

    it('should search addresses by pincode', async () => {
      const response = await request(app)
        .get('/api/addresses/search?pincode=110001')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });

    it('should return error if no search parameters provided', async () => {
      const response = await request(app)
        .get('/api/addresses/search')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('search parameter');
    });
  });

  describe('DELETE /api/addresses/:id', () => {
    it('should delete address', async () => {
      const response = await request(app)
        .delete(`/api/addresses/${addressId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted successfully');
    });

    it('should return 404 for non-existent address', async () => {
      const response = await request(app)
        .delete('/api/addresses/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });
});
