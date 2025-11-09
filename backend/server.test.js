const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Create a test version of the server
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const JWT_SECRET = 'your-secret-key';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

// Test data - separate from main server data
let testUsers = [
  {
    id: '1',
    username: 'admin',
    email: 'admin@school.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
    role: 'admin',
    name: 'Test Administrator'
  },
  {
    id: '2',
    username: 'student1',
    email: 'student1@school.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
    role: 'student',
    name: 'Test Student'
  },
  {
    id: '3',
    username: 'staff1',
    email: 'staff1@school.com',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
    role: 'staff',
    name: 'Test Staff'
  }
];

let testEquipment = [
  {
    id: '1',
    name: 'Test Camera',
    category: 'Camera',
    condition: 'Good',
    quantity: 3,
    available: 2,
    status: 'available',
    location: 'Test Storage',
    description: 'Test camera for testing'
  },
  {
    id: '2',
    name: 'Test Laptop',
    category: 'Laptop',
    condition: 'Excellent',
    quantity: 5,
    available: 3,
    status: 'available',
    location: 'IT Room',
    description: 'Test laptop for testing'
  }
];

let testRequests = [
  {
    id: '1',
    userId: '2',
    userName: 'Test Student',
    equipmentId: '1',
    equipmentName: 'Test Camera',
    requestedAt: new Date('2024-01-15'),
    expectedReturnDate: new Date('2024-01-22'),
    status: 'pending',
    purpose: 'Test purpose'
  }
];

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Test Routes Implementation
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = testUsers.find(u => u.username === username || u.email === username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        name: user.name
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, role, name } = req.body;
    
    const existingUser = testUsers.find(u => u.username === username || u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    const newUser = {
      id: uuidv4(),
      username,
      email,
      password: hashedPassword,
      role: role || 'student',
      name
    };
    
    testUsers.push(newUser);

    const token = jwt.sign(
      { id: newUser.id, username: newUser.username, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
        name: newUser.name
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/equipment', authenticateToken, (req, res) => {
  const { category, search, available } = req.query;
  let filteredEquipment = [...testEquipment];

  if (category) {
    filteredEquipment = filteredEquipment.filter(item => 
      item.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (search) {
    filteredEquipment = filteredEquipment.filter(item =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (available === 'true') {
    filteredEquipment = filteredEquipment.filter(item => item.available > 0);
  }

  res.json(filteredEquipment);
});

app.post('/api/equipment', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const { name, category, condition, quantity, description } = req.body;
  
  const newEquipment = {
    id: uuidv4(),
    name,
    category,
    condition,
    quantity: parseInt(quantity),
    available: parseInt(quantity),
    description
  };

  testEquipment.push(newEquipment);
  res.status(201).json(newEquipment);
});

app.get('/api/requests', authenticateToken, (req, res) => {
  let filteredRequests = [...testRequests];
  
  if (req.user.role === 'student') {
    filteredRequests = filteredRequests.filter(r => r.userId === req.user.id);
  }

  res.json(filteredRequests);
});

app.post('/api/requests', authenticateToken, (req, res) => {
  const { equipmentId, dueDate, purpose } = req.body;
  
  const equipmentItem = testEquipment.find(e => e.id === equipmentId);
  if (!equipmentItem) {
    return res.status(404).json({ error: 'Equipment not found' });
  }

  if (equipmentItem.available <= 0) {
    return res.status(400).json({ error: 'Equipment not available' });
  }

  const user = testUsers.find(u => u.id === req.user.id);
  const newRequest = {
    id: uuidv4(),
    userId: req.user.id,
    userName: user.name,
    equipmentId,
    equipmentName: equipmentItem.name,
    requestedAt: new Date(),
    expectedReturnDate: new Date(dueDate),
    status: 'pending',
    purpose
  };

  testRequests.push(newRequest);
  res.status(201).json(newRequest);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'School Equipment Lending Portal API is running' });
});

// Test Suites
describe('School Equipment Portal API Tests', () => {
  let adminToken, studentToken, staffToken;

  beforeAll(async () => {
    // Get tokens for different user types
    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'password' });
    adminToken = adminLogin.body.token;

    const studentLogin = await request(app)
      .post('/api/auth/login')
      .send({ username: 'student1', password: 'password' });
    studentToken = studentLogin.body.token;

    const staffLogin = await request(app)
      .post('/api/auth/login')
      .send({ username: 'staff1', password: 'password' });
    staffToken = staffLogin.body.token;
  });

  beforeEach(() => {
    // Reset test data before each test
    testUsers = [
      {
        id: '1',
        username: 'admin',
        email: 'admin@school.com',
        password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        role: 'admin',
        name: 'Test Administrator'
      },
      {
        id: '2',
        username: 'student1',
        email: 'student1@school.com',
        password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        role: 'student',
        name: 'Test Student'
      },
      {
        id: '3',
        username: 'staff1',
        email: 'staff1@school.com',
        password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
        role: 'staff',
        name: 'Test Staff'
      }
    ];

    testEquipment = [
      {
        id: '1',
        name: 'Test Camera',
        category: 'Camera',
        condition: 'Good',
        quantity: 3,
        available: 2,
        status: 'available',
        location: 'Test Storage',
        description: 'Test camera for testing'
      },
      {
        id: '2',
        name: 'Test Laptop',
        category: 'Laptop',
        condition: 'Excellent',
        quantity: 5,
        available: 3,
        status: 'available',
        location: 'IT Room',
        description: 'Test laptop for testing'
      }
    ];

    testRequests = [
      {
        id: '1',
        userId: '2',
        userName: 'Test Student',
        equipmentId: '1',
        equipmentName: 'Test Camera',
        requestedAt: new Date('2024-01-15'),
        expectedReturnDate: new Date('2024-01-22'),
        status: 'pending',
        purpose: 'Test purpose'
      }
    ];
  });

  // Authentication Tests
  describe('Authentication API', () => {
    test('POST /api/auth/login - Should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'admin',
          password: 'password'
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
      expect(response.body).toHaveProperty('user');
      expect(response.body.user.username).toBe('admin');
      expect(response.body.user.role).toBe('admin');
    });

    test('POST /api/auth/login - Should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          username: 'admin',
          password: 'wrongpassword'
        });

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid credentials');
    });

    test('POST /api/auth/register - Should register new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'newuser',
          email: 'newuser@school.com',
          password: 'password123',
          name: 'New User'
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.username).toBe('newuser');
      expect(response.body.user.role).toBe('student'); // default role
    });

    test('POST /api/auth/register - Should reject duplicate user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'admin',
          email: 'admin@school.com',
          password: 'password123',
          name: 'Duplicate Admin'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('User already exists');
    });
  });

  // Equipment Tests
  describe('Equipment API', () => {
    test('GET /api/equipment - Should get all equipment with valid token', async () => {
      const response = await request(app)
        .get('/api/equipment')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    test('GET /api/equipment - Should reject without token', async () => {
      const response = await request(app)
        .get('/api/equipment');

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Access token required');
    });

    test('GET /api/equipment - Should filter by category', async () => {
      const response = await request(app)
        .get('/api/equipment?category=Camera')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.every(item => item.category === 'Camera')).toBe(true);
    });

    test('GET /api/equipment - Should filter by search term', async () => {
      const response = await request(app)
        .get('/api/equipment?search=camera')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.every(item => 
        item.name.toLowerCase().includes('camera') || 
        item.description.toLowerCase().includes('camera')
      )).toBe(true);
    });

    test('POST /api/equipment - Should create equipment as admin', async () => {
      const newEquipment = {
        name: 'Test Projector',
        category: 'Projector',
        condition: 'Excellent',
        quantity: 2,
        description: 'Test projector'
      };

      const response = await request(app)
        .post('/api/equipment')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newEquipment);

      expect(response.status).toBe(201);
      expect(response.body.name).toBe(newEquipment.name);
      expect(response.body.quantity).toBe(newEquipment.quantity);
      expect(response.body.available).toBe(newEquipment.quantity);
    });

    test('POST /api/equipment - Should reject non-admin user', async () => {
      const newEquipment = {
        name: 'Test Projector',
        category: 'Projector',
        condition: 'Excellent',
        quantity: 2,
        description: 'Test projector'
      };

      const response = await request(app)
        .post('/api/equipment')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(newEquipment);

      expect(response.status).toBe(403);
      expect(response.body.error).toBe('Admin access required');
    });
  });

  // Request Tests
  describe('Request API', () => {
    test('GET /api/requests - Should get all requests for admin', async () => {
      const response = await request(app)
        .get('/api/requests')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    test('GET /api/requests - Should get only user requests for student', async () => {
      const response = await request(app)
        .get('/api/requests')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      // All returned requests should belong to the student
      expect(response.body.every(req => req.userId === '2')).toBe(true);
    });

    test('POST /api/requests - Should create new request', async () => {
      const newRequest = {
        equipmentId: '2',
        dueDate: '2024-12-31',
        purpose: 'Test project'
      };

      const response = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(newRequest);

      expect(response.status).toBe(201);
      expect(response.body.equipmentId).toBe(newRequest.equipmentId);
      expect(response.body.purpose).toBe(newRequest.purpose);
      expect(response.body.status).toBe('pending');
    });

    test('POST /api/requests - Should reject request for non-existent equipment', async () => {
      const newRequest = {
        equipmentId: 'nonexistent',
        dueDate: '2024-12-31',
        purpose: 'Test project'
      };

      const response = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(newRequest);

      expect(response.status).toBe(404);
      expect(response.body.error).toBe('Equipment not found');
    });

    test('POST /api/requests - Should reject request for unavailable equipment', async () => {
      // Make equipment unavailable
      testEquipment[0].available = 0;

      const newRequest = {
        equipmentId: '1',
        dueDate: '2024-12-31',
        purpose: 'Test project'
      };

      const response = await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${studentToken}`)
        .send(newRequest);

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Equipment not available');
    });
  });

  // Health Check Tests
  describe('Health API', () => {
    test('GET /api/health - Should return health status', async () => {
      const response = await request(app)
        .get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
      expect(response.body.message).toBe('School Equipment Lending Portal API is running');
    });
  });

  // Security Tests
  describe('Security Tests', () => {
    test('Should reject requests with invalid token', async () => {
      const response = await request(app)
        .get('/api/equipment')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(403);
      expect(response.body.error).toBe('Invalid or expired token');
    });

    test('Should reject requests without Bearer prefix', async () => {
      const response = await request(app)
        .get('/api/equipment')
        .set('Authorization', adminToken); // Missing Bearer prefix

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Access token required');
    });

    test('Should properly hash passwords', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'testpassword',
          email: 'test@school.com',
          password: 'plaintext',
          name: 'Test User'
        });

      expect(response.status).toBe(201);
      
      // Check that the password in the users array is hashed
      const newUser = testUsers.find(u => u.username === 'testpassword');
      expect(newUser.password).not.toBe('plaintext');
      expect(newUser.password.startsWith('$2a$')).toBe(true);
    });
  });

  // Role-based Access Tests
  describe('Role-based Access Control', () => {
    test('Student should only see their own requests', async () => {
      // Add a request from a different user
      testRequests.push({
        id: '2',
        userId: '1', // Different user
        userName: 'Test Admin',
        equipmentId: '1',
        equipmentName: 'Test Camera',
        requestedAt: new Date('2024-01-16'),
        expectedReturnDate: new Date('2024-01-23'),
        status: 'pending',
        purpose: 'Admin test purpose'
      });

      const response = await request(app)
        .get('/api/requests')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      // Should only see requests from student (userId '2')
      expect(response.body.every(req => req.userId === '2')).toBe(true);
    });

    test('Admin should see all requests', async () => {
      // Add requests from multiple users
      testRequests.push({
        id: '2',
        userId: '3', // Staff user
        userName: 'Test Staff',
        equipmentId: '1',
        equipmentName: 'Test Camera',
        requestedAt: new Date('2024-01-16'),
        expectedReturnDate: new Date('2024-01-23'),
        status: 'pending',
        purpose: 'Staff test purpose'
      });

      const response = await request(app)
        .get('/api/requests')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.length).toBe(2); // Should see all requests
    });
  });

  // Edge Cases and Error Handling
  describe('Edge Cases', () => {
    test('Should handle empty request body for login', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({});

      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Invalid credentials');
    });

    test('Should handle missing fields in equipment creation', async () => {
      const response = await request(app)
        .post('/api/equipment')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Incomplete Equipment'
          // Missing required fields
        });

      expect(response.status).toBe(201); // The API doesn't validate required fields yet
      expect(response.body.name).toBe('Incomplete Equipment');
    });

    test('Should handle invalid JSON in request', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('invalid json');

      expect(response.status).toBe(400);
    });
  });

  // Data Integrity Tests
  describe('Data Integrity', () => {
    test('Should maintain equipment availability count', async () => {
      const initialAvailable = testEquipment[1].available;
      
      // Create a request
      await request(app)
        .post('/api/requests')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          equipmentId: '2',
          dueDate: '2024-12-31',
          purpose: 'Test project'
        });

      // Equipment availability should remain the same in this test version
      // (In real implementation, it would decrease when approved)
      expect(testEquipment[1].available).toBe(initialAvailable);
    });

    test('Should prevent duplicate usernames', async () => {
      // First registration
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'unique',
          email: 'unique@school.com',
          password: 'password',
          name: 'Unique User'
        });

      // Second registration with same username
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'unique',
          email: 'different@school.com',
          password: 'password',
          name: 'Another User'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('User already exists');
    });
  });
});
