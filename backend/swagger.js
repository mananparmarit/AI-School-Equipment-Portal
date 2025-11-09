const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'School Equipment Lending Portal API',
      version: '1.0.0',
      description: 'A comprehensive API for managing school equipment loans, requests, and user management',
      contact: {
        name: 'API Support',
        email: 'support@school.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['username', 'email', 'role', 'name'],
          properties: {
            id: {
              type: 'string',
              description: 'Unique user identifier'
            },
            username: {
              type: 'string',
              description: 'User login name'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address'
            },
            role: {
              type: 'string',
              enum: ['admin', 'staff', 'student'],
              description: 'User role in the system'
            },
            name: {
              type: 'string',
              description: 'Full name of the user'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation date'
            }
          }
        },
        Equipment: {
          type: 'object',
          required: ['name', 'category', 'condition', 'quantity'],
          properties: {
            id: {
              type: 'string',
              description: 'Unique equipment identifier'
            },
            name: {
              type: 'string',
              description: 'Equipment name'
            },
            category: {
              type: 'string',
              description: 'Equipment category'
            },
            condition: {
              type: 'string',
              enum: ['Excellent', 'Good', 'Fair', 'Poor'],
              description: 'Current condition of equipment'
            },
            quantity: {
              type: 'integer',
              minimum: 0,
              description: 'Total quantity available'
            },
            available: {
              type: 'integer',
              minimum: 0,
              description: 'Currently available quantity'
            },
            status: {
              type: 'string',
              enum: ['available', 'unavailable', 'maintenance'],
              description: 'Equipment status'
            },
            location: {
              type: 'string',
              description: 'Physical location of equipment'
            },
            description: {
              type: 'string',
              description: 'Detailed description of equipment'
            }
          }
        },
        Request: {
          type: 'object',
          required: ['userId', 'equipmentId', 'expectedReturnDate', 'purpose'],
          properties: {
            id: {
              type: 'string',
              description: 'Unique request identifier'
            },
            userId: {
              type: 'string',
              description: 'ID of user making request'
            },
            userName: {
              type: 'string',
              description: 'Name of user making request'
            },
            equipmentId: {
              type: 'string',
              description: 'ID of requested equipment'
            },
            equipmentName: {
              type: 'string',
              description: 'Name of requested equipment'
            },
            requestedAt: {
              type: 'string',
              format: 'date-time',
              description: 'When request was made'
            },
            expectedReturnDate: {
              type: 'string',
              format: 'date',
              description: 'Expected return date'
            },
            status: {
              type: 'string',
              enum: ['pending', 'approved', 'rejected', 'returned'],
              description: 'Current request status'
            },
            purpose: {
              type: 'string',
              description: 'Purpose of equipment usage'
            },
            approvedBy: {
              type: 'string',
              description: 'ID of staff who approved/rejected request'
            },
            approvedDate: {
              type: 'string',
              format: 'date-time',
              description: 'When request was approved/rejected'
            },
            returnDate: {
              type: 'string',
              format: 'date-time',
              description: 'When equipment was returned'
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: {
              type: 'string',
              description: 'Username or email'
            },
            password: {
              type: 'string',
              description: 'User password'
            }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['username', 'email', 'password', 'name'],
          properties: {
            username: {
              type: 'string',
              description: 'Desired username'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email'
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'Password (minimum 6 characters)'
            },
            role: {
              type: 'string',
              enum: ['admin', 'staff', 'student'],
              default: 'student',
              description: 'User role'
            },
            name: {
              type: 'string',
              description: 'Full name'
            }
          }
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: {
              type: 'string',
              description: 'JWT authentication token'
            },
            user: {
              $ref: '#/components/schemas/User'
            }
          }
        },
        CreateEquipmentRequest: {
          type: 'object',
          required: ['name', 'category', 'condition', 'quantity'],
          properties: {
            name: {
              type: 'string',
              description: 'Equipment name'
            },
            category: {
              type: 'string',
              description: 'Equipment category'
            },
            condition: {
              type: 'string',
              enum: ['Excellent', 'Good', 'Fair', 'Poor'],
              description: 'Equipment condition'
            },
            quantity: {
              type: 'integer',
              minimum: 1,
              description: 'Total quantity'
            },
            location: {
              type: 'string',
              description: 'Storage location'
            },
            description: {
              type: 'string',
              description: 'Equipment description'
            }
          }
        },
        CreateRequestRequest: {
          type: 'object',
          required: ['equipmentId', 'dueDate', 'purpose'],
          properties: {
            equipmentId: {
              type: 'string',
              description: 'ID of equipment to request'
            },
            dueDate: {
              type: 'string',
              format: 'date',
              description: 'Expected return date'
            },
            purpose: {
              type: 'string',
              description: 'Purpose of equipment usage'
            }
          }
        },
        CreateUserRequest: {
          type: 'object',
          required: ['username', 'email', 'password', 'role', 'name'],
          properties: {
            username: {
              type: 'string',
              description: 'Username'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email address'
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'Password'
            },
            role: {
              type: 'string',
              enum: ['admin', 'staff', 'student'],
              description: 'User role'
            },
            name: {
              type: 'string',
              description: 'Full name'
            }
          }
        },
        DashboardAnalytics: {
          type: 'object',
          properties: {
            totalEquipment: {
              type: 'integer',
              description: 'Total equipment count'
            },
            availableEquipment: {
              type: 'integer',
              description: 'Available equipment count'
            },
            totalRequests: {
              type: 'integer',
              description: 'Total requests made'
            },
            pendingApprovals: {
              type: 'integer',
              description: 'Requests pending approval'
            },
            activeLoans: {
              type: 'integer',
              description: 'Currently active loans'
            },
            overdueCount: {
              type: 'integer',
              description: 'Overdue items count'
            },
            categoryStats: {
              type: 'object',
              description: 'Equipment count by category'
            },
            recentActivity: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/Request'
              }
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Success message'
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Authentication',
        description: 'User authentication and registration endpoints'
      },
      {
        name: 'Equipment',
        description: 'Equipment management endpoints'
      },
      {
        name: 'Requests',
        description: 'Equipment request and loan management endpoints'
      },
      {
        name: 'Users',
        description: 'User management endpoints (admin/staff only)'
      },
      {
        name: 'Analytics',
        description: 'Dashboard analytics and reporting endpoints'
      },
      {
        name: 'Health',
        description: 'API health check endpoints'
      }
    ]
  },
  apis: ['./server.js'] // Path to the API files
};

const specs = swaggerJsdoc(options);

module.exports = specs;
