// AppError: the one error type services throw. The HTTP status comes from the shared
// error code list (API document section 3), so a code always has the same status.
import { ERROR_STATUS, type ApiErrorBody, type ErrorCode } from '@mmm/shared';

type ErrorDetails = ApiErrorBody['error']['details'];

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly details: ErrorDetails;

  constructor(code: ErrorCode, message: string, details?: ErrorDetails) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = ERROR_STATUS[code];
    this.details = details;
  }
}
