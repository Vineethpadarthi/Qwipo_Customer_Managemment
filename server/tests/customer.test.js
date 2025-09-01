const request = require('supertest');
const app = require('../index');

describe('Customer API Tests', () => {
  let customerId;

  // Test data
  const testCustomer = {
    first_name: 'Test',
    last_name: 'User',
    phone_number: '+91-9876543210',
    email: 'test@example.com'
  };

  const updatedCustomer = {
    first_name: 'Updated',
    last_name: 'User',
    phone_number: '+91-9876543211',
    email: 'updated@example.com'
  };

  describe('POST /api/customers', () => {
    it('should create a new customer', async () => {
      const response = await request(app)
        .post('/api/customers')
        .send(testCustomer)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.first_name).toBe(testCustomer.first_name);
      expect(response.body.data.last_name).toBe(testCustomer.last_name);
      expect(response.body.data.phone_number).toBe(testCustomer.phone_number);
      expect(response.body.data.email).toBe(testCustomer.email);

      customerId = response.body.data.id;
    });

    it('should return validation error for invalid data', async () => {
      const invalidCustomer = {
        first_name: '',
        last_name: 'User',
        phone_number: 'invalid-phone',
        email: 'invalid-email'
      };

      const response = await request(app)
        .post('/api/customers')
        .send(invalidCustomer)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors).toBeDefined();
    });

    it('should return error for duplicate phone number', async () => {
      const duplicateCustomer = {
        ...testCustomer,
        email: 'different@example.com'
      };

      const response = await request(app)
        .post('/api/customers')
        .send(duplicateCustomer)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('phone number already exists');
    });
  });

  describe('GET /api/customers', () => {
    it('should get all customers', async () => {
      const response = await request(app)
        .get('/api/customers')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.pagination).toBeDefined();
    });

    it('should get customers with pagination', async () => {
      const response = await request(app)
        .get('/api/customers?page=1&limit=5')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.pagination.currentPage).toBe(1);
      expect(response.body.pagination.itemsPerPage).toBe(5);
    });
  });

  describe('GET /api/customers/:id', () => {
    it('should get customer by ID', async () => {
      const response = await request(app)
        .get(`/api/customers/${customerId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(customerId);
      expect(response.body.data.first_name).toBe(testCustomer.first_name);
    });

    it('should return 404 for non-existent customer', async () => {
      const response = await request(app)
        .get('/api/customers/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('PUT /api/customers/:id', () => {
    it('should update customer', async () => {
      const response = await request(app)
        .put(`/api/customers/${customerId}`)
        .send(updatedCustomer)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.first_name).toBe(updatedCustomer.first_name);
      expect(response.body.data.phone_number).toBe(updatedCustomer.phone_number);
    });

    it('should return 404 for non-existent customer', async () => {
      const response = await request(app)
        .put('/api/customers/99999')
        .send(updatedCustomer)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('DELETE /api/customers/:id', () => {
    it('should delete customer', async () => {
      const response = await request(app)
        .delete(`/api/customers/${customerId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted successfully');
    });

    it('should return 404 for non-existent customer', async () => {
      const response = await request(app)
        .delete('/api/customers/99999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });
  });

  describe('GET /api/customers/search', () => {
    it('should search customers by name', async () => {
      const response = await request(app)
        .get('/api/customers/search?name=John')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });

    it('should search customers by phone', async () => {
      const response = await request(app)
        .get('/api/customers/search?phone=987')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
    });
  });
});
