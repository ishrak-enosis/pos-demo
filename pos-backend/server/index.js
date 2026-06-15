import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import db from './db.js';
import { processOrder } from './adapter.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// API to receive orders from the voice AI agent
app.post('/api/orders', async (req, res) => {
  try {
    const orderPayload = req.body;
    // Validate basic requirements
    if (!orderPayload.line_items) {
      return res.status(400).json({ error: 'Invalid order payload' });
    }

    const result = await processOrder(orderPayload);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error processing order:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API for the POS dashboard to fetch orders
app.get('/api/orders', (req, res) => {
  try {
    // Fetch orders, ordered by created_at descending
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    
    // Fetch items for each order
    const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?');
    
    for (const order of orders) {
      const items = getItems.all(order.id);
      // Parse modifiers back to array
      order.items = items.map(item => ({
        ...item,
        modifiers: JSON.parse(item.modifiers)
      }));
    }
    
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// API for the POS dashboard to update order status
app.patch('/api/orders/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const update = db.prepare('UPDATE orders SET status = ? WHERE id = ?');
    const info = update.run(status, id);
    
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json({ success: true, id, status });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`POS API Server running on port ${PORT}`);
});
