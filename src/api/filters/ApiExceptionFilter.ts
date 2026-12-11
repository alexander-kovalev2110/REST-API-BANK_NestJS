import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { DomainException } from '../../domain/shared/DomainException';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    // 1. Business exceptions (DomainException: 400, 401, 403, 404, 409 etc.)
    if (exception instanceof DomainException) {
      response.status(exception.statusCode).json({
        error: exception.message,
      });
      return;
    }

    // 2. HTTP exceptions (ValidationPipe, ParseIntPipe, Route Not Found, Guards, etc.)
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const res = exception.getResponse();

      let errorMessage: string = exception.message || 'Http Error';

      if (typeof res === 'string') {
        errorMessage = res;
      } else if (typeof res === 'object' && res !== null) {
        const resObj = res as Record<string, any>;
        if (
          typeof resObj.error === 'string' &&
          resObj.error !== 'Bad Request' &&
          !resObj.message
        ) {
          errorMessage = resObj.error;
        } else if (Array.isArray(resObj.message) && resObj.message.length > 0) {
          errorMessage = String(resObj.message[0]);
        } else if (typeof resObj.message === 'string') {
          errorMessage = resObj.message;
        } else if (typeof resObj.error === 'string') {
          errorMessage = resObj.error;
        }
      }

      response.status(status).json({
        error: errorMessage,
      });
      return;
    }

    if (exception instanceof Error && exception.message.includes('JWT_SECRET')) {
      this.logger.error(exception.message);
      response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        error: 'Server authentication is not configured.',
      });
      return;
    }

    // 3. All other unhandled exceptions (500)
    this.logger.error('Unhandled exception:', exception);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: 'Internal Server Error',
    });
  }
}
