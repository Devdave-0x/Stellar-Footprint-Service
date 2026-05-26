import { getRpcServer } from "../config/stellar";
import { Network } from "../config/stellar";

// Stellar fee constants (CAP-0046)
// 1 XLM = 10_000_000 stroops
const STROOPS_PER_XLM = 10_000_000n;

// Soroban resource fee rate constants (network defaults, used as fallback)
const DEFAULT_FEE_RATE_PER_INSTRUCTION_INCREMENT = 25n; // stroops per 10k instructions
const INSTRUCTION_INCREMENT = 10_000n;
const DEFAULT_WRITE_FEE_PER_BYTE = 1_000n; // stroops per byte of write bandwidth
const DEFAULT_READ_FEE_PER_BYTE = 250n; // stroops per byte of read bandwidth
const DEFAULT_HISTORICAL_FEE_RATE = 100n; // stroops per byte of historical data
const DEFAULT_METADATA_FEE_RATE = 100n; // stroops per byte of metadata

// Typical overhead bytes for a Soroban transaction (approximate)
const TYPICAL_TX_OVERHEAD_BYTES = 300n;

export interface FeeEstimate {
  baseFee: string;
  resourceFee: string;
  totalFee: string;
  feeInXLM: string;
}

/**
 * Fetch the recommended inclusion fee (p50 of recent Soroban transactions)
 * from the RPC getFeeStats endpoint.
 */
async function fetchRecommendedInclusionFee(network: Network): Promise<bigint> {
  try {
    const server = getRpcServer(network);
    const stats = await server.getFeeStats();
    const p50 = BigInt(stats.sorobanInclusionFee.p50 ?? "100");
    return p50 > 0n ? p50 : 100n;
  } catch {
    return 100n; // fallback: 100 stroops (Stellar minimum base fee)
  }
}

/**
 * Estimate the Soroban resource fee from CPU instructions and memory bytes.
 */
function estimateResourceFee(cpuInsns: bigint, memBytes: bigint): bigint {
  const cpuFee =
    ((cpuInsns + INSTRUCTION_INCREMENT - 1n) / INSTRUCTION_INCREMENT) *
    DEFAULT_FEE_RATE_PER_INSTRUCTION_INCREMENT;

  const memFee = memBytes * DEFAULT_WRITE_FEE_PER_BYTE;

  const overhead =
    TYPICAL_TX_OVERHEAD_BYTES *
    (DEFAULT_HISTORICAL_FEE_RATE + DEFAULT_METADATA_FEE_RATE);

  const readFee = memBytes * DEFAULT_READ_FEE_PER_BYTE;

  return cpuFee + memFee + readFee + overhead;
}

/**
 * Estimate fees for a Soroban transaction given simulation cost output.
 * 
 * Calculates both base inclusion fee and resource fee (CPU + memory + overhead).
 * Fetches current recommended inclusion fee from network via getRpcServer.
 * Returns fees in both stroops (smallest unit) and XLM for user convenience.
 * 
 * @param {string} cpuInsns - CPU instructions consumed by transaction
 * @param {string} memBytes - Memory bytes consumed by transaction
 * @param {Network} [network="testnet"] - Network to fetch fee rates from
 * @returns {Promise<FeeEstimate>} Estimated fees with baseFee, resourceFee, totalFee, and feeInXLM
 * @throws {Error} If CPU/memory parameters are invalid or RPC is unreachable
 */
export async function estimateFee(
  cpuInsns: string,
  memBytes: string,
  network: Network = "testnet",
): Promise<FeeEstimate> {
  const cpu = BigInt(cpuInsns);
  const mem = BigInt(memBytes);

  const [baseFee, resourceFee] = await Promise.all([
    fetchRecommendedInclusionFee(network),
    Promise.resolve(estimateResourceFee(cpu, mem)),
  ]);

  const totalFee = baseFee + resourceFee;
  const xlmWhole = totalFee / STROOPS_PER_XLM;
  const xlmFrac = totalFee % STROOPS_PER_XLM;
  const feeInXLM = `${xlmWhole}.${xlmFrac.toString().padStart(7, "0")}`;

  return {
    baseFee: baseFee.toString(),
    resourceFee: resourceFee.toString(),
    totalFee: totalFee.toString(),
    feeInXLM,
  };
}
