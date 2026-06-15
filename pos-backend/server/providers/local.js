import db from '../db.js';

/**
 * Local POS provider mapping.
 * Inserts the order directly into the local SQLite database.
 */
export function processOrder(orderPayload) {
  const { order_id, source, line_items, total, status, fulfillment } = orderPayload;

  const insertOrder = db.prepare(`
    INSERT INTO orders (source, total, status, fulfillment)
    VALUES (?, ?, ?, ?)
  `);

  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, item_id, name, qty, unit_price, modifiers)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  let generatedOrderId;

  const transaction = db.transaction(() => {
    // Start status as 'new'
    const initialStatus = 'new';
    const info = insertOrder.run(source, total, initialStatus, fulfillment);
    generatedOrderId = info.lastInsertRowid;

    for (const item of line_items) {
      insertItem.run(
        generatedOrderId,
        item.item_id,
        item.name,
        item.qty,
        item.unit_price,
        JSON.stringify(item.modifiers || [])
      );
    }
  });

  transaction();
  
  return { success: true, order_id: generatedOrderId, provider: 'local' };
}
