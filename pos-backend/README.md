# Drive-Thru POS Demo System

A simulated interactive dashboard that demonstrates integration between an AI-powered Drive-Thru Voice Agent and a cashier-facing Point of Sale (POS) system.

## 🚀 Key Features

* **AI Voice Agent Simulation**: Run interactive scenario simulations (e.g., *Simple Combo*, *Modified Order*, and *Chicken Order*) showing voice transcripts, real-time speech processing, and state transitions.
* **Smart Upsell Prompts**: Real-time upsell suggestions driven by customized rules based on current shopping cart context.
* **Cashier Dashboard**: Track active orders, status progressions (New ➔ Preparing ➔ Ready ➔ Complete), and order volumes in real-time.
* **POS Adapter Payload Visualizer**: View the raw JSON data schema (`POST /orders`) being compiled and dispatched to simulated POS terminals.
* **Responsive Layouts**: Toggle between Split View (both AI agent flow and cashier queue) or Cashier Only views.

---

## 🛠️ Project Structure

* **[drivethrough_pos_demo.jsx](file:///c:/Users/ishrak/Desktop/pos-demo/drivethrough_pos_demo.jsx)**: Main React component containing application state, layout styling, ordering rules, and scenarios.
* **[index.html](file:///c:/Users/ishrak/Desktop/pos-demo/index.html)**: HTML entry point that loads the application.
* **[main.jsx](file:///c:/Users/ishrak/Desktop/pos-demo/main.jsx)**: Entry script that hooks React up to the DOM.
* **[vite.config.js](file:///c:/Users/ishrak/Desktop/pos-demo/vite.config.js)**: Configures Vite to build and serve the React source code.

---

## 💻 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation
Clone or navigate to the directory and install dependencies:
```bash
npm install
```

### Running Locally
To launch the development server:
```bash
npm run dev
```

The app will start running locally at:
👉 **[http://localhost:5173/](http://localhost:5173/)**

---

## 🧩 AI to POS Payload Format
Orders dispatched by the AI Voice Agent simulate a `POST` request payload to standard cloud POS APIs:

```json
{
  "order_id": "1021",
  "source": "voice_ai",
  "line_items": [
    { "item_id": "item_001", "name": "Cheeseburger", "qty": 2, "unit_price": 5.99, "modifiers": [] }
  ],
  "total": 11.98,
  "status": "OPEN",
  "fulfillment": "drive_thru"
}
```
