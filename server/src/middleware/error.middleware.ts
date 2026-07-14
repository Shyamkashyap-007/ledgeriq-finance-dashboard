import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import crypto from 'crypto';

export class AppError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = 'AppError';
  }
}

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID();
  const timestamp = new Date().toISOString();

  console.error(`[${timestamp}] [${requestId}] ${err.name}: ${err.message}`);

  if (err instanceof ZodError) {
    res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: err.errors,
      timestamp,
      requestId,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      timestamp,
      requestId,
    });
    return;
  }

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    timestamp,
    requestId,
  });
};
