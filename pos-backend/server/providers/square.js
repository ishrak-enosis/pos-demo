import squarePkg from 'square';
const { SquareClient, SquareEnvironment } = squarePkg;
import crypto from 'crypto';

// Initialize the Square client with Sandbox credentials
const client = new SquareClient({
  token: process.env.SQUARE_ACCESS_TOKEN,
  environment: SquareEnvironment.Sandbox,
});

const locationId = process.env.SQUARE_LOCATION_ID;

/**
 * Square POS provider.
 * Creates an order in Square and processes a sandbox payment.
 *
 * Flow:
 *   1. Map the standard order payload → Square Order schema
 *   2. POST to Square Orders API to create the order
 *   3. POST to Square Payments API with the sandbox test nonce
 *      to simulate a successful card payment
 *   4. Return order + payment IDs back to the caller
 */
export async function processOrder(orderPayload) {
  const { line_items, total, fulfillment } = orderPayload;

  try {
    // ── Step 1: Create the Order in Square ──────────────────────
    const orderResponse = await client.orders.create({
      idempotencyKey: crypto.randomUUID(),
      order: {
        locationId: locationId,
        lineItems: line_items.map(item => ({
          name: item.name,
          quantity: String(item.qty),
          basePriceMoney: {
            amount: BigInt(Math.round((item.unit_price || 0) * 100)), // dollars → cents
            currency: 'USD',
          },
          note: item.modifiers?.join(', ') || '',
        })),
        // Map fulfillment type
        fulfillments: [{
          type: 'PICKUP',
          state: 'PROPOSED',
          pickupDetails: {
            recipient: {
              displayName: fulfillment === 'drive_thru'
                ? 'Drive-Thru Customer'
                : 'Dine-In Customer',
            },
            scheduleType: 'ASAP',
          },
        }],
      },
    });

    const squareOrder = orderResponse.order;
    console.log('✅ Square Order created:', squareOrder.id);

    // ── Step 2: Process a Sandbox Payment ───────────────────────
    // 'cnon:card-nonce-ok' is a magic sandbox nonce that always succeeds.
    // Swap to 'cnon:card-nonce-declined' to test failure flows.
    const paymentResponse = await client.payments.create({
      sourceId: 'cnon:card-nonce-ok',
      idempotencyKey: crypto.randomUUID(),
      amountMoney: {
        amount: squareOrder.totalMoney.amount,
        currency: 'USD',
      },
      orderId: squareOrder.id,
      locationId: locationId,
    });

    const payment = paymentResponse.payment;
    console.log('✅ Square Payment processed:', payment.id, '→', payment.status);

    return {
      success: true,
      order_id: squareOrder.id,
      payment_id: payment.id,
      payment_status: payment.status, // "COMPLETED" in sandbox
      provider: 'square',
    };

  } catch (error) {
    console.error('❌ Square API Error:', JSON.stringify(error.errors || error.message, null, 2));
    throw error;
  }
}
