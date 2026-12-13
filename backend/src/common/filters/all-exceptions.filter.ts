import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';

import { MESSAGES } from '../constants/messages';

const FILE_TOO_LARGE_STATUS = 413;

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;
    const message =
      status === FILE_TOO_LARGE_STATUS
        ? MESSAGES.budget.fileTooLarge
        : this.getMessage(exceptionResponse);

    response.status(status).json({ data: null, message, status });
  }

  private getMessage(exceptionResponse: string | object | null): string {
    if (typeof exceptionResponse === 'string') return exceptionResponse;
    if (exceptionResponse && 'message' in exceptionResponse) {
      const message = exceptionResponse.message;
      return Array.isArray(message) ? message.join('. ') : String(message);
    }
    return MESSAGES.common.unexpected;
  }
}
