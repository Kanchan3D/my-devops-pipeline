const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

describe('API Endpoints', () => {
  beforeAll(async () => {
    // Connect to test database
    const testMongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-devops-test';
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(testMongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
    }
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('status', 'healthy');
    });
  });

  describe('GET /api/tasks', () => {
    it('should return all tasks', async () => {
      const res = await request(app).get('/api/tasks');
      expect(res.statusCode).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });
});
