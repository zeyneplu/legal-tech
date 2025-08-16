import { Request, Response, NextFunction } from 'express'

interface ErrorWithStatus extends Error {
  status?: number
  statusCode?: number
}

export const notFound = (req: Request, res: Response, next: NextFunction): void => {
  const error = new Error(`Not Found - ${req.originalUrl}`) as ErrorWithStatus
  error.status = 404
  next(error)
}

export const errorHandler = (
  error: ErrorWithStatus,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let statusCode = error.statusCode || error.status || 500
  let message = error.message || 'Internal Server Error'

  // Mongoose bad ObjectId
  if (error.name === 'CastError') {
    statusCode = 400
    message = 'Resource not found'
  }

  // Mongoose duplicate key
  if (error.name === 'MongoServerError' && (error as any).code === 11000) {
    statusCode = 400
    message = 'Duplicate field value entered'
  }

  // Mongoose validation error
  if (error.name === 'ValidationError') {
    statusCode = 400
    message = Object.values((error as any).errors).map((val: any) => val.message).join(', ')
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
  }

  if (error.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired'
  }

  res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    }
  })
}
