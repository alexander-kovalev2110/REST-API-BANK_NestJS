/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { ApiExceptionFilter } from './ApiExceptionFilter';
import { CustomerAlreadyExistsException } from '../../domain/customer/exceptions/CustomerAlreadyExistsException';
import { InvalidCredentialsException } from '../../domain/customer/exceptions/InvalidCredentialsException';
import { CustomerNotFoundException } from '../../domain/customer/exceptions/CustomerNotFoundException';
import { TransactionNotFoundException } from '../../domain/transaction/exceptions/TransactionNotFoundException';
import { AccessDeniedException } from '../../domain/shared/AccessDeniedException';

describe('ApiExceptionFilter', () => {
  let filter: ApiExceptionFilter;
  let mockResponse: any;
  let mockHost: ArgumentsHost;

  beforeEach(() => {
    filter = new ApiExceptionFilter();

    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    mockHost = {
      switchToHttp: jest.fn().mockReturnValue({
        getResponse: () => mockResponse,
        getRequest: () => ({}),
      }),
    } as unknown as ArgumentsHost;
  });

  describe('Domain Exceptions', () => {
    it('should format CustomerAlreadyExistsException as 409 with error string', () => {
      const exception = new CustomerAlreadyExistsException();
      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Customer already exists.',
      });
    });

    it('should format InvalidCredentialsException as 401 with error string', () => {
      const exception = new InvalidCredentialsException();
      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Invalid credentials.',
      });
    });

    it('should format CustomerNotFoundException as 404 with error string', () => {
      const exception = new CustomerNotFoundException();
      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Customer not found.',
      });
    });

    it('should format TransactionNotFoundException as 404 with error string', () => {
      const exception = new TransactionNotFoundException(123);
      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Transaction not found.',
      });
    });

    it('should format AccessDeniedException as 403 with error string', () => {
      const exception = new AccessDeniedException('Access denied to resource');
      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(403);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Access denied to resource',
      });
    });
  });

  describe('HttpExceptions and Validation', () => {
    it('should extract first message from validation error array', () => {
      const exception = new HttpException(
        {
          statusCode: 400,
          message: ['Name is required.', 'Password is required.'],
          error: 'Bad Request',
        },
        HttpStatus.BAD_REQUEST,
      );

      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Name is required.',
      });
    });

    it('should handle JWT guard error object { error: "JWT Token not found" }', () => {
      const exception = new HttpException(
        { error: 'JWT Token not found' },
        HttpStatus.UNAUTHORIZED,
      );

      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'JWT Token not found',
      });
    });

    it('should handle standard 404 route not found', () => {
      const exception = new HttpException(
        {
          statusCode: 404,
          message: 'Cannot GET /api/unknown',
          error: 'Not Found',
        },
        HttpStatus.NOT_FOUND,
      );

      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Cannot GET /api/unknown',
      });
    });
  });

  describe('Generic unhandled exceptions (500)', () => {
    it('should format unhandled exception as 500 with Internal Server Error', () => {
      const exception = new Error('Database connection failed');
      filter.catch(exception, mockHost);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Internal Server Error',
      });
    });
  });
});
