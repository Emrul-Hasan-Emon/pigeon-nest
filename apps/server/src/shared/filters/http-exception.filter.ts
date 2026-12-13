import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { EntityNotFoundError, QueryFailedError } from 'typeorm';

interface ErrorBody {
  statusCode: number;
  error: string;
  message: string | string[];
  [key: string]: unknown;
}

const STATUS_TEXT: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'Bad Request',
  [HttpStatus.UNAUTHORIZED]: 'Unauthorized',
  [HttpStatus.FORBIDDEN]: 'Forbidden',
  [HttpStatus.NOT_FOUND]: 'Not Found',
  [HttpStatus.CONFLICT]: 'Conflict',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'Unprocessable Entity',
  [HttpStatus.INTERNAL_SERVER_ERROR]: 'Internal Server Error',
};

/**
 * Catches every exception that reaches here, so the API never answers with a
 * raw stack trace or an inconsistent body. A thrown HttpException keeps its
 * own response payload (so a service's custom `issues` field on a
 * ConflictException, for instance, survives untouched) — this filter only
 * fills in whatever's missing and gives everything else a safe, uniform
 * `{ statusCode, error, message }` shape instead of leaking internals.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const body = this.toErrorBody(exception);

    if (body.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception instanceof Error ? exception.message : String(exception), exception instanceof Error ? exception.stack : undefined);
    }

    response.status(body.statusCode).json(body);
  }

  private toErrorBody(exception: unknown): ErrorBody {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();
      if (typeof payload === 'string') {
        return { statusCode: status, error: STATUS_TEXT[status] ?? 'Error', message: payload };
      }
      // Spread last: a service's own statusCode/error/message (e.g. a custom
      // `issues` array) always wins over these defaults, never the reverse.
      return { statusCode: status, error: STATUS_TEXT[status] ?? 'Error', message: 'An error occurred.', ...(payload as object) };
    }

    if (exception instanceof EntityNotFoundError) {
      return { statusCode: HttpStatus.NOT_FOUND, error: STATUS_TEXT[HttpStatus.NOT_FOUND], message: 'The requested record was not found.' };
    }

    if (exception instanceof QueryFailedError) {
      // Postgres: 23505 = unique_violation.
      if ((exception as QueryFailedError & { code?: string }).code === '23505') {
        return { statusCode: HttpStatus.CONFLICT, error: STATUS_TEXT[HttpStatus.CONFLICT], message: 'That already exists.' };
      }
      return { statusCode: HttpStatus.UNPROCESSABLE_ENTITY, error: STATUS_TEXT[HttpStatus.UNPROCESSABLE_ENTITY], message: 'The request could not be processed.' };
    }

    return { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, error: STATUS_TEXT[HttpStatus.INTERNAL_SERVER_ERROR], message: 'Something went wrong. Please try again.' };
  }
}
