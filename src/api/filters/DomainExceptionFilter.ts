import { Catch } from '@nestjs/common';
import { ApiExceptionFilter } from './ApiExceptionFilter';

@Catch()
export class DomainExceptionFilter extends ApiExceptionFilter {}

export { ApiExceptionFilter };
