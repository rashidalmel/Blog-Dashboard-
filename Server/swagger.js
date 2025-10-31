const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Angular Node Auth API',
      version: '1.0.0',
      description: 'Authentication API with JWT tokens for Angular Node application',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            id: {
              type: 'string',
              description: 'User ID',
            },
            username: {
              type: 'string',
              description: 'Username (min 3 characters)',
              minLength: 3,
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
            },
            password: {
              type: 'string',
              format: 'password',
              description: 'User password (min 6 characters)',
              minLength: 6,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Account creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp',
            },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['username', 'email', 'password'],
          properties: {
            username: {
              type: 'string',
              example: 'string',
              minLength: 3,
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'string',
            },
            password: {
              type: 'string',
              format: 'password',
              example: 'string',
              minLength: 6,
            },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              description: 'Email or username',
              example: 'string',
            },
            password: {
              type: 'string',
              format: 'password',
              example: 'string',
            },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'string',
            },
            token: {
              type: 'string',
              example: 'string',
            },
            user: {
              type: 'object',
              properties: {
                id: {
                  type: 'string',
                },
                username: {
                  type: 'string',
                },
                email: {
                  type: 'string',
                },
              },
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'string',
            },
          },
        },
        Tag: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Tag ID',
            },
            name: {
              type: 'string',
              description: 'Tag name',
              example: 'string',
            },
            slug: {
              type: 'string',
              description: 'URL-friendly slug',
              example: 'string',
            },
            description: {
              type: 'string',
              description: 'Tag description',
              example: 'string',
            },
            postCount: {
              type: 'number',
              description: 'Number of posts with this tag',
              example: 0,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        CreateTagRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: {
              type: 'string',
              example: 'string',
            },
            description: {
              type: 'string',
              example: 'string',
            },
          },
        },
      },
    },
    security: [],
  },
  // Include all route files for Swagger UI documentation
  // Dashboard, users, tags, posts, and comments endpoints
  apis: [
    './routes/authRoutes.js',
    './routes/tagRoutes.js',
    './routes/postRoutes.js',
    './routes/commentRoutes.js'
  ],
};

const specs = swaggerJsdoc(options);

module.exports = {
  swaggerUi,
  specs,
};
