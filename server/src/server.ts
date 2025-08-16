import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import rateLimit from 'express-rate-limit'
import swaggerJsdoc from 'swagger-jsdoc'
import swaggerUi from 'swagger-ui-express'
import { connectDB } from './config/database'
import { errorHandler, notFound } from './middleware/errorMiddleware'
import authRoutes from './routes/authRoutes'
import userRoutes from './routes/userRoutes'
import caseRoutes from './routes/caseRoutes'
import documentRoutes from './routes/documentRoutes'
import clientRoutes from './routes/clientRoutes'
import researchRoutes from './routes/researchRoutes'

// Load environment variables
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Connect to MongoDB
connectDB()

// Security middleware
app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
})
app.use('/api/', limiter)

// Body parsing middleware
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// Swagger documentation setup
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LegalTech Pro API',
      version: '1.0.0',
      description: 'Revolutionary Legal Technology Platform API',
      contact: {
        name: 'LegalTech Pro Support',
        email: 'support@legaltech.com'
      }
    },
    servers: [
      {
        url: process.env.API_URL || `http://localhost:${PORT}`,
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./src/routes/*.ts', './src/models/*.ts']
}

const swaggerSpec = swaggerJsdoc(swaggerOptions)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'LegalTech Pro API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/cases', caseRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/clients', clientRoutes)
app.use('/api/research', researchRoutes)

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to LegalTech Pro API',
    version: '1.0.0',
    documentation: '/api-docs',
    health: '/health'
  })
})

// Error handling middleware
app.use(notFound)
app.use(errorHandler)

// Start server
app.listen(PORT, () => {
  console.log(`🚀 LegalTech Pro API server running on port ${PORT}`)
  console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`)
  console.log(`❤️ Health Check: http://localhost:${PORT}/health`)
})

export default app
