import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  ValidationPipe,
  BadRequestException,
  ValidationError,
} from '@nestjs/common';
import { ApiExceptionFilter } from './api/filters/ApiExceptionFilter';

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

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const allowedOrigins = (process.env.CORS_ALLOWED_ORIGINS ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      exceptionFactory: (errors: ValidationError[]) => {
        return new BadRequestException(getFirstErrorMessage(errors));
      },
    }),
  );

  app.useGlobalFilters(new ApiExceptionFilter());

  const port = process.env.PORT || 8001;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}
void bootstrap();
