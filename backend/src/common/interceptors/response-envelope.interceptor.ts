import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { map, Observable } from 'rxjs';

import { MESSAGES } from '../constants/messages';
import { RESPONSE_MESSAGE } from '../decorators/response-message.decorator';

@Injectable()
export class ResponseEnvelopeInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const message = this.reflector.getAllAndOverride<string>(RESPONSE_MESSAGE, [
      context.getHandler(),
      context.getClass(),
    ]);
    const status = context
      .switchToHttp()
      .getResponse<{ statusCode: number }>().statusCode;
    return next.handle().pipe(
      map((data: unknown) => {
        const envelope = {
          data,
          message: message ?? MESSAGES.common.actionCompleted,
          status,
        };
        if (!isPaginatedResult(data)) return envelope;
        return { ...envelope, data: data.data, metadata: data.metadata };
      }),
    );
  }
}

function isPaginatedResult(
  value: unknown,
): value is { data: unknown[]; metadata: unknown } {
  if (!value || typeof value !== 'object') return false;
  const result = value as Record<string, unknown>;
  return Array.isArray(result.data) && 'metadata' in result;
}
