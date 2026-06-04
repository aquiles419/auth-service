import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiErrorResponse } from '../interfaces/api-response.interface';

interface ValidationErrorResponse {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    let message: string | string[] =
      exception.message || 'Internal server error';

    if (exception instanceof BadRequestException) {
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as ValidationErrorResponse;

        if (responseObj.message && Array.isArray(responseObj.message)) {
          message = responseObj.message.join(' - ');
        } else if (responseObj.message) {
          message = responseObj.message;
        }
      }
    }

    const errorResponse: ApiErrorResponse = {
      success: false,
      statusCode: status,
      message: Array.isArray(message) ? message.join(' - ') : message,
      error: exception.name,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    response.status(status).json(errorResponse);
  }
}
