import { processOrder as processLocalOrder } from './providers/local.js';
import { processOrder as processSquareOrder } from './providers/square.js';
import { processOrder as processToastOrder } from './providers/toast.js';

// The active POS provider configured for this environment.
// Can be 'local', 'square', or 'toast'. Defaults to 'local'.
const ACTIVE_PROVIDER = process.env.POS_PROVIDER || 'local';

/**
 * Adapter layer router.
 * Maps incoming AI payloads to the configured POS provider integration.
 */
export function processOrder(orderPayload) {
  console.log(`Processing order via provider: ${ACTIVE_PROVIDER}`);
  
  switch (ACTIVE_PROVIDER.toLowerCase()) {
    case 'square':
      // Optionally also save to local DB to keep the local demo dashboard working
      // processLocalOrder(orderPayload);
      return processSquareOrder(orderPayload);
    case 'toast':
      // processLocalOrder(orderPayload);
      return processToastOrder(orderPayload);
    case 'local':
    default:
      return processLocalOrder(orderPayload);
  }
}
