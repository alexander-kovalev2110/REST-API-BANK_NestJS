import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
  BadRequestException,
  ValidationError,
} from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/infrastructure/database/prisma.service';
import { DomainExceptionFilter } from './../src/api/filters/DomainExceptionFilter';

function getFirstErrorMessage(errors: ValidationError[]): string {
  for (const err of errors) {
    if (err.constraints) {
      const messages = Object.values(err.constraints);
      if (messages.length > 0) {
        return messages[0];
      }
    }
    if (err.children && err.children.length > 0) {
      const childMsg = getFirstErrorMessage(err.children);
      if (childMsg !== 'Validation failed.') {
        return childMsg;
      }
    }
  }
  return 'Validation failed.';
}

describe('API E2E Tests', () => {
  let app: INestApplication<App>;
  let moduleFixture: TestingModule;
  let prisma: PrismaService;

  const username = `e2e_user_${Date.now()}`;
  const password = 'Password1234';
  let token: string;
  let transactionId: number;

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        exceptionFactory: (errors: ValidationError[]) => {
          return new BadRequestException(getFirstErrorMessage(errors));
        },
      }),
    );
    app.useGlobalFilters(new DomainExceptionFilter());

    await app.init();
    prisma = moduleFixture.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    // Cleanup test database entries
    try {
      const customer = await prisma.customers.findUnique({
        where: { name: username },
      });
      if (customer) {
        await prisma.transactions.deleteMany({
          where: { customer_id: customer.id },
        });
        await prisma.customers.delete({
          where: { id: customer.id },
        });
      }
    } catch (e) {
      console.error('Cleanup failed:', e);
    }
    await app.close();
  });

  describe('/customers', () => {
    it('POST /customers/register - should register a new customer', async () => {
      const response = await request(app.getHttpServer())
        .post('/customers/register')
        .send({ name: username, password })
        .expect(201);

      expect(response.body).toHaveProperty('token');
      expect(typeof response.body.token).toBe('string');
    });

    it('POST /customers/register - should fail with 409 if user already exists', async () => {
      const response = await request(app.getHttpServer())
        .post('/customers/register')
        .send({ name: username, password })
        .expect(409);

      expect(response.body).toEqual({ error: 'Customer already exists.' });
    });

    it('POST /customers/login - should authenticate customer and return token', async () => {
      const response = await request(app.getHttpServer())
        .post('/customers/login')
        .send({ name: username, password })
        .expect(200);

      expect(response.body).toHaveProperty('token');
      token = response.body.token;
    });

    it('POST /customers/login - should fail with 401 for non-existent user', async () => {
      const response = await request(app.getHttpServer())
        .post('/customers/login')
        .send({ name: 'non_existent_user', password })
        .expect(401);

      expect(response.body).toEqual({ error: 'Invalid credentials.' });
    });
  });

  describe('/transactions', () => {
    it('POST /transactions - should fail without authentication', async () => {
      await request(app.getHttpServer())
        .post('/transactions')
        .send({ amount: 150.0 })
        .expect(401);
    });

    it('POST /transactions - should create a transaction for authenticated user', async () => {
      const response = await request(app.getHttpServer())
        .post('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .send({ amount: 150.0 })
        .expect(201);

      expect(response.body).toHaveProperty('transactions');
      expect(response.body).toHaveProperty('total');
      expect(response.body.total).toBe(1);
      expect(response.body.transactions[0]).toHaveProperty('transactionId');
      expect(response.body.transactions[0]).toHaveProperty('customerId');
      expect(response.body.transactions[0].amount).toBe(150.0);
      expect(response.body.transactions[0]).toHaveProperty('date');

      transactionId = response.body.transactions[0].transactionId;
    });

    it('GET /transactions - should return list of user transactions', async () => {
      const response = await request(app.getHttpServer())
        .get('/transactions')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('transactions');
      expect(response.body).toHaveProperty('total');
      expect(response.body.total).toBeGreaterThanOrEqual(1);
      expect(Array.isArray(response.body.transactions)).toBe(true);
    });

    it('GET /transactions/:id - should return single transaction detail', async () => {
      const response = await request(app.getHttpServer())
        .get(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toHaveProperty('transactions');
      expect(response.body).toHaveProperty('total');
      expect(response.body.total).toBe(1);
      expect(response.body.transactions[0].transactionId).toBe(transactionId);
      expect(response.body.transactions[0].amount).toBe(150.0);
    });

    it('PATCH /transactions/:id - should update the transaction amount', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ amount: 200.0 })
        .expect(200);

      expect(response.body).toHaveProperty('transactions');
      expect(response.body).toHaveProperty('total');
      expect(response.body.total).toBe(1);
      expect(response.body.transactions[0].transactionId).toBe(transactionId);
      expect(response.body.transactions[0].amount).toBe(200.0);
    });

    it('DELETE /transactions/:id - should delete the transaction', async () => {
      const response = await request(app.getHttpServer())
        .delete(`/transactions/${transactionId}`)
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body).toEqual({ transactions: [], total: 0 });
    });
  });
});
