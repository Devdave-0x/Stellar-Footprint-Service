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
   * Create a new AppError
   * @param message - Error message (user-facing description)
   * @param statusCode - HTTP status code (defaults to 500)
   */
  constructor(
    message: string,
    public statusCode: number = 500,
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
