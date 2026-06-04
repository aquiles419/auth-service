import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request, Response } from 'express';
import { ApiResponse } from '../interfaces/api-response.interface';

@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    return next.handle().pipe(
      map((data: T) => {
        const statusCode = response.statusCode;

        if (
          data &&
          typeof data === 'object' &&
          'success' in data &&
          'statusCode' in data &&
          'timestamp' in data
        ) {
          return data as unknown as ApiResponse<T>;
        }

        let message: string | undefined;
        let responseData: T | undefined = data;

        if (data && typeof data === 'object' && 'message' in data) {
          const dataObj = data as Record<string, unknown>;
          message = dataObj.message as string;

          const rest = Object.keys(dataObj)
            .filter((key) => key !== 'message')
            .reduce(
              (acc, key) => {
                acc[key] = dataObj[key];
                return acc;
              },
              {} as Record<string, unknown>,
            );
          responseData =
            Object.keys(rest).length > 0 ? (rest as T | undefined) : undefined;
        }

        return {
          success: true,
          statusCode,
          message,
          data: responseData,
          timestamp: new Date().toISOString(),
          path: request.url,
        } as ApiResponse<T>;
      }),
    );
  }
}
