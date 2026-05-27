/**
 * Custom application error with HTTP status code.
 *
 * All controller errors should be thrown as AppError instances
 * and passed to Express error handler via next(error).
 * The error handler middleware formats all AppError instances
 * into consistent JSON responses.
 *
 * @example
 * ```typescript
 * // In a controller:
 * if (!data) {
 *   return next(new AppError("Data not found", 404));
 * }
 * ```
 */
export class AppError extends Error {
  /**
   * Whether this is an expected operational error (true) or a programmer error (false).
   * Operational errors are logged at warn level; programmer errors at error level.
   */
  readonly isOperational: boolean;

  /**
   * Create a new AppError
   * @param message - Error message (user-facing description)
   * @param statusCode - HTTP status code (defaults to 500)
   * @param isOperational - Whether this is an expected operational error (defaults to true)
   */
  constructor(
    message: string,
    public statusCode: number = 500,
    isOperational = true,
  ) {
    super(message);
    this.isOperational = isOperational;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
