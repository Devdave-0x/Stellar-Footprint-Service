import { logger } from "./logger";

/**
 * Sanitize raw RPC error messages to user-friendly messages.
 * 
 * Maps known Stellar RPC error patterns to safe, informative user-facing messages
 * while logging raw errors internally for debugging. Prevents exposure of internal
 * implementation details and RPC internals to API consumers.
 * 
 * Handles common error patterns:
 * - Contract not found
 * - Invalid XDR format
 * - Insufficient balance
 * - CPU/memory limits exceeded
 * - Contract execution failures
 * - Network timeouts
 * 
 * @param {string} raw - Raw RPC error message
 * @returns {string} User-friendly error message
 */
export function sanitizeRpcError(raw: string): string {
  logger.debug({ rawError: raw }, "RPC simulation error (raw)");

  if (/contract.*not.*found|no such contract/i.test(raw)) {
    return "Contract not found on the specified network.";
  }
  if (/invalid xdr|failed to decode/i.test(raw)) {
    return "Invalid transaction XDR provided.";
  }
  if (/insufficient.*balance|account.*not.*found/i.test(raw)) {
    return "Source account not found or has insufficient balance.";
  }
  if (/exceeded.*instructions|cpu.*limit/i.test(raw)) {
    return "Transaction exceeded CPU instruction limit.";
  }
  if (/exceeded.*memory|memory.*limit/i.test(raw)) {
    return "Transaction exceeded memory limit.";
  }
  if (/host.*error|wasm.*trap/i.test(raw)) {
    return "Contract execution failed during simulation.";
  }
  if (/network.*timeout|connection.*refused|econnrefused/i.test(raw)) {
    return "RPC network error. Please try again.";
  }

  return raw;
}
