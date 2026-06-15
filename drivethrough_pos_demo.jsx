import { useState, useEffect, useRef } from "react";

const MENU = [
  { id: "item_001", name: "Cheeseburger", price: 5.99, category: "Burgers", modifiers: ["No Pickle", "Extra Sauce", "Double Patty (+$1.50)"] },
  { id: "item_002", name: "Bacon Burger", price: 7.49, category: "Burgers", modifiers: ["No Onion", "Extra Bacon (+$1.00)", "Double Patty (+$1.50)"] },
  { id: "item_003", name: "Chicken Sandwich", price: 6.99, category: "Chicken", modifiers: ["No Mayo", "Spicy", "Grilled"] },
  { id: "item_004", name: "Fries", price: 2.99, category: "Sides", modifiers: ["Large (+$0.50)", "No Salt", "Extra Crispy"] },
  { id: "item_005", name: "Onion Rings", price: 3.49, category: "Sides", modifiers: ["Large (+$0.50)"] },
  { id: "item_006", name: "Coke", price: 1.99, category: "Drinks", modifiers: ["No Ice", "Large (+$0.50)", "Diet"] },
  { id: "item_007", name: "Lemonade", price: 2.49, category: "Drinks", modifiers: ["No Ice", "Large (+$0.50)"] },
  { id: "item_008", name: "Chocolate Shake", price: 4.49, category: "Desserts", modifiers: ["Extra Thick", "No Whip"] },
  { id: "item_009", name: "Apple Pie", price: 1.99, category: "Desserts", modifiers: [] },
];

const UPSELL_RULES = {
  "Burgers": { suggest: "Fries", line: "Want to make it a combo? I can add Fries for just $2.99." },
  "Sides": { suggest: "Coke", line: "Can I grab you a Coke to go with that? Only $1.99." },
  "Chicken": { suggest: "Fries", line: "A Chicken Sandwich pairs great with our crispy Fries — just $2.99." },
  "Drinks": { suggest: "Apple Pie", line: "How about an Apple Pie for dessert? Only $1.99." },
};

const SCENARIOS = [
  {
    label: "Simple combo",
    transcript: "Hi, can I get 2 cheeseburgers, a large fries, and a Coke please?",
    items: [
      { id: "item_001", name: "Cheeseburger", qty: 2, price: 5.99, modifiers: [] },
      { id: "item_004", name: "Fries", qty: 1, price: 3.49, modifiers: ["Large"] },
      { id: "item_006", name: "Coke", qty: 1, price: 1.99, modifiers: [] },
    ],
    upsell: "How about adding a Chocolate Shake for $4.49? Great finish to the meal!",
    upsellItem: { id: "item_008", name: "Chocolate Shake", qty: 1, price: 4.49, modifiers: [] },
  },
  {
    label: "Modified order",
    transcript: "I'd like a bacon burger — no onion, extra bacon — with onion rings and a diet Coke, no ice.",
    items: [
      { id: "item_002", name: "Bacon Burger", qty: 1, price: 8.49, modifiers: ["No Onion", "Extra Bacon"] },
      { id: "item_005", name: "Onion Rings", qty: 1, price: 3.49, modifiers: [] },
      { id: "item_006", name: "Coke", qty: 1, price: 1.99, modifiers: ["No Ice", "Diet"] },
    ],
    upsell: "Can I interest you in an Apple Pie to finish off? It's only $1.99.",
    upsellItem: { id: "item_009", name: "Apple Pie", qty: 1, price: 1.99, modifiers: [] },
  },
  {
    label: "Chicken order",
    transcript: "One grilled chicken sandwich please, and a large lemonade.",
    items: [
      { id: "item_003", name: "Chicken Sandwich", qty: 1, price: 6.99, modifiers: ["Grilled"] },
      { id: "item_007", name: "Lemonade", qty: 1, price: 2.99, modifiers: ["Large"] },
    ],
    upsell: "Want to add Fries to complete your meal? Just $2.99 and they're fresh out of the fryer.",
    upsellItem: { id: "item_004", name: "Fries", qty: 1, price: 2.99, modifiers: ["Large"] },
  },
];

function calcTotal(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

let orderCounter = 1020;

function formatTime() {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const [view, setView] = useState("split"); // split | cashier
  const [scenario, setScenario] = useState(null);
  const [stage, setStage] = useState("idle"); // idle | listening | processing | upsell | confirm | sent
  const [orders, setOrders] = useState([]);
  const [activeOrder, setActiveOrder] = useState(null);
  const [upsellAccepted, setUpsellAccepted] = useState(null);
  const [dot, setDot] = useState(0);
  const [selectedScenario, setSelectedScenario] = useState(0);
  const timerRef = useRef(null);

  // animated dots
  useEffect(() => {
    if (stage === "listening" || stage === "processing") {
      const t = setInterval(() => setDot(d => (d + 1) % 4), 400);
      return () => clearInterval(t);
    }
  }, [stage]);

  function startOrder() {
    const sc = SCENARIOS[selectedScenario];
    setScenario(sc);
    setUpsellAccepted(null);
    setActiveOrder(null);
    setStage("listening");
    timerRef.current = setTimeout(() => {
      setStage("processing");
      setTimeout(() => setStage("upsell"), 1800);
    }, 2200);
  }

  function acceptUpsell() {
    setUpsellAccepted(true);
    setStage("confirm");
  }

  function declineUpsell() {
    setUpsellAccepted(false);
    setStage("confirm");
  }

  function confirmOrder() {
    const sc = scenario;
    const items = upsellAccepted
      ? [...sc.items, sc.upsellItem]
      : sc.items;
    const order = {
      id: ++orderCounter,
      items,
      total: calcTotal(items),
      time: formatTime(),
      status: "new",
      scenario: sc.label,
    };
    setActiveOrder(order);
    setStage("sent");
    setTimeout(() => {
      setOrders(prev => [order, ...prev]);
    }, 600);
  }

  function resetAI() {
    setStage("idle");
    setScenario(null);
    setActiveOrder(null);
    setUpsellAccepted(null);
  }

  function updateOrderStatus(id, status) {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
  }

  const statusColor = { new: "#185FA5", preparing: "#BA7517", ready: "#3B6D11", done: "#888780" };
  const statusLabel = { new: "New", preparing: "Preparing", ready: "Ready", done: "Done" };

  return (
    <div style={{ minHeight: "100vh", background: "#0A0A0A", color: "#F0EFE8", fontFamily: "'Courier New', monospace" }}>

      {/* header */}
      <div style={{ background: "#111", borderBottom: "1px solid #222", padding: "10px 20px", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#639922", boxShadow: "0 0 6px #639922" }} />
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.12em", color: "#F0EFE8" }}>DRIVE-THRU POS</span>
          <span style={{ fontSize: 11, color: "#555", letterSpacing: "0.06em" }}>— DEMO SYSTEM</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          <button onClick={() => setView("split")} style={{ fontSize: 11, padding: "4px 12px", borderRadius: 4, border: "1px solid", borderColor: view === "split" ? "#639922" : "#333", background: view === "split" ? "#0E1F0A" : "transparent", color: view === "split" ? "#97C459" : "#666", cursor: "pointer", letterSpacing: "0.06em" }}>SPLIT VIEW</button>
          <button onClick={() => setView("cashier")} style={{ fontSize: 11, padding: "4px 12px", borderRadius: 4, border: "1px solid", borderColor: view === "cashier" ? "#BA7517" : "#333", background: view === "cashier" ? "#1F1500" : "transparent", color: view === "cashier" ? "#FAC775" : "#666", cursor: "pointer", letterSpacing: "0.06em" }}>CASHIER ONLY</button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 0, height: "calc(100vh - 49px)" }}>

        {/* AI PANEL — hidden in cashier-only view */}
        {view === "split" && (
          <div style={{ width: "50%", borderRight: "1px solid #1A1A1A", display: "flex", flexDirection: "column", overflow: "hidden" }}>

            {/* AI header */}
            <div style={{ padding: "14px 20px", borderBottom: "1px solid #1A1A1A", background: "#0D0D0D" }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: "0.1em", marginBottom: 4 }}>AI VOICE AGENT</div>
              <div style={{ fontSize: 13, color: "#888" }}>Drive-thru ordering assistant</div>
            </div>

            {/* scenario selector */}
            <div style={{ padding: "14px 20px", borderBottom: "1px solid #1A1A1A" }}>
              <div style={{ fontSize: 11, color: "#444", letterSpacing: "0.08em", marginBottom: 8 }}>SELECT SCENARIO</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {SCENARIOS.map((sc, i) => (
                  <button key={i} onClick={() => { setSelectedScenario(i); resetAI(); }}
                    style={{ textAlign: "left", padding: "8px 12px", borderRadius: 4, border: "1px solid", borderColor: selectedScenario === i ? "#378ADD" : "#222", background: selectedScenario === i ? "#07131F" : "#111", color: selectedScenario === i ? "#85B7EB" : "#555", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
                    <span style={{ color: selectedScenario === i ? "#378ADD" : "#333", marginRight: 8 }}>›</span>{sc.label}
                  </button>
                ))}
              </div>
            </div>

            {/* conversation */}
            <div style={{ flex: 1, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 14 }}>

              {stage === "idle" && (
                <div style={{ textAlign: "center", marginTop: 40, color: "#333" }}>
                  <div style={{ fontSize: 32, marginBottom: 12 }}>🎤</div>
                  <div style={{ fontSize: 13, color: "#555" }}>Ready to take an order</div>
                </div>
              )}

              {(stage !== "idle") && scenario && (
                <>
                  {/* customer bubble */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                    <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.06em" }}>CUSTOMER</div>
                    <div style={{ background: "#1A1A1A", border: "1px solid #2A2A2A", borderRadius: "12px 12px 2px 12px", padding: "10px 14px", maxWidth: "85%", fontSize: 13, color: "#C8C7C0", lineHeight: 1.6 }}>
                      {scenario.transcript}
                    </div>
                  </div>

                  {/* AI states */}
                  {stage === "listening" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.06em" }}>AI AGENT</div>
                      <div style={{ background: "#0D1F0D", border: "1px solid #1A2F1A", borderRadius: "12px 12px 12px 2px", padding: "10px 14px", fontSize: 13, color: "#639922" }}>
                        Listening{"....".slice(0, dot + 1)}
                      </div>
                    </div>
                  )}

                  {stage === "processing" && (
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.06em" }}>AI AGENT</div>
                      <div style={{ background: "#0D1F0D", border: "1px solid #1A2F1A", borderRadius: "12px 12px 12px 2px", padding: "10px 14px", fontSize: 13, color: "#639922" }}>
                        Processing order{"....".slice(0, dot + 1)}
                        <div style={{ marginTop: 6, fontSize: 11, color: "#3B6D11" }}>Extracting items → resolving menu IDs → calculating total</div>
                      </div>
                    </div>
                  )}

                  {(stage === "upsell" || stage === "confirm" || stage === "sent") && (
                    <>
                      {/* parsed order */}
                      <div style={{ background: "#0D1209", border: "1px solid #1A2A14", borderRadius: 6, padding: "10px 14px" }}>
                        <div style={{ fontSize: 10, color: "#3B6D11", letterSpacing: "0.08em", marginBottom: 8 }}>ORDER EXTRACTED</div>
                        {scenario.items.map((item, i) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#888", marginBottom: 4, paddingBottom: 4, borderBottom: i < scenario.items.length - 1 ? "1px solid #1A1A1A" : "none" }}>
                            <span>
                              <span style={{ color: "#639922", marginRight: 6 }}>×{item.qty}</span>
                              {item.name}
                              {item.modifiers.length > 0 && <span style={{ color: "#444", fontSize: 11, marginLeft: 6 }}>({item.modifiers.join(", ")})</span>}
                            </span>
                            <span style={{ color: "#97C459" }}>${(item.price * item.qty).toFixed(2)}</span>
                          </div>
                        ))}
                        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 13, fontWeight: 700 }}>
                          <span style={{ color: "#555" }}>Subtotal</span>
                          <span style={{ color: "#F0EFE8" }}>${calcTotal(scenario.items).toFixed(2)}</span>
                        </div>
                      </div>

                      {/* upsell */}
                      {(stage === "upsell") && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.06em" }}>AI AGENT — UPSELL</div>
                          <div style={{ background: "#1A1200", border: "1px solid #2A2000", borderRadius: "12px 12px 12px 2px", padding: "12px 14px" }}>
                            <div style={{ fontSize: 13, color: "#FAC775", lineHeight: 1.6, marginBottom: 12 }}>{scenario.upsell}</div>
                            <div style={{ display: "flex", gap: 8 }}>
                              <button onClick={acceptUpsell} style={{ flex: 1, padding: "7px", borderRadius: 4, border: "1px solid #3B6D11", background: "#0D1F0D", color: "#97C459", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>Yes, add it</button>
                              <button onClick={declineUpsell} style={{ flex: 1, padding: "7px", borderRadius: 4, border: "1px solid #2A2A2A", background: "transparent", color: "#555", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>No thanks</button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* upsell result */}
                      {(stage === "confirm" || stage === "sent") && upsellAccepted !== null && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.06em" }}>CUSTOMER</div>
                          <div style={{ background: "#1A1A1A", border: "1px solid #2A2A2A", borderRadius: "12px 12px 2px 12px", padding: "8px 14px", fontSize: 13, color: "#C8C7C0", alignSelf: "flex-end" }}>
                            {upsellAccepted ? "Sure, add it!" : "No thanks, that's all."}
                          </div>
                        </div>
                      )}

                      {(stage === "confirm" || stage === "sent") && (
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.06em" }}>AI AGENT — CONFIRMATION</div>
                          <div style={{ background: "#0D1F0D", border: "1px solid #1A2F1A", borderRadius: "12px 12px 12px 2px", padding: "12px 14px" }}>
                            {upsellAccepted && (
                              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#639922", marginBottom: 8 }}>
                                <span>+ {scenario.upsellItem.name}</span>
                                <span>${scenario.upsellItem.price.toFixed(2)}</span>
                              </div>
                            )}
                            <div style={{ fontSize: 13, color: "#97C459", marginBottom: 10, lineHeight: 1.6 }}>
                              Got it! Your total is <strong style={{ color: "#F0EFE8" }}>${calcTotal(upsellAccepted ? [...scenario.items, scenario.upsellItem] : scenario.items).toFixed(2)}</strong>. Please pull forward to the window.
                            </div>
                            {stage === "confirm" && (
                              <button onClick={confirmOrder} style={{ width: "100%", padding: "9px", borderRadius: 4, border: "1px solid #378ADD", background: "#07131F", color: "#85B7EB", fontSize: 12, cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.06em" }}>
                                SEND TO POS →
                              </button>
                            )}
                            {stage === "sent" && (
                              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px", background: "#07131F", borderRadius: 4, border: "1px solid #1A3A50" }}>
                                <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#639922" }} />
                                <span style={{ fontSize: 11, color: "#85B7EB", letterSpacing: "0.06em" }}>ORDER #{activeOrder?.id} SENT TO POS</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>

            {/* start button */}
            <div style={{ padding: "14px 20px", borderTop: "1px solid #1A1A1A", background: "#0D0D0D" }}>
              {stage === "idle" ? (
                <button onClick={startOrder} style={{ width: "100%", padding: "11px", borderRadius: 4, border: "1px solid #639922", background: "#0D1F0D", color: "#97C459", fontSize: 12, cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.1em" }}>
                  ▶ START ORDER
                </button>
              ) : stage === "sent" ? (
                <button onClick={resetAI} style={{ width: "100%", padding: "11px", borderRadius: 4, border: "1px solid #333", background: "transparent", color: "#555", fontSize: 12, cursor: "pointer", fontFamily: "inherit", letterSpacing: "0.1em" }}>
                  ↺ NEW ORDER
                </button>
              ) : null}
            </div>
          </div>
        )}

        {/* CASHIER PANEL */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

          {/* cashier header */}
          <div style={{ padding: "14px 20px", borderBottom: "1px solid #1A1A1A", background: "#0D0D0D", display: "flex", alignItems: "center", gap: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: "0.1em", marginBottom: 2 }}>CASHIER DASHBOARD</div>
              <div style={{ fontSize: 13, color: "#888" }}>{orders.length} order{orders.length !== 1 ? "s" : ""} today</div>
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: 16 }}>
              {["new", "preparing", "ready"].map(s => (
                <div key={s} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: statusColor[s] }}>
                    {orders.filter(o => o.status === s).length}
                  </div>
                  <div style={{ fontSize: 10, color: "#444", letterSpacing: "0.06em", marginTop: 1 }}>{statusLabel[s].toUpperCase()}</div>
                </div>
              ))}
            </div>
          </div>

          {/* order grid */}
          <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>

            {orders.length === 0 && (
              <div style={{ textAlign: "center", marginTop: 60, color: "#2A2A2A" }}>
                <div style={{ fontSize: 11, letterSpacing: "0.1em" }}>WAITING FOR ORDERS</div>
                <div style={{ fontSize: 12, marginTop: 8, color: "#222" }}>Use the AI panel to place an order</div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 10 }}>
              {orders.map(order => (
                <div key={order.id} style={{
                  background: "#111",
                  border: `1px solid`,
                  borderColor: order.status === "new" ? "#0C447C" : order.status === "preparing" ? "#854F0B" : order.status === "ready" ? "#3B6D11" : "#222",
                  borderRadius: 6,
                  padding: "12px 14px",
                  transition: "border-color 0.3s"
                }}>
                  {/* order header */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10, paddingBottom: 8, borderBottom: "1px solid #1A1A1A" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "#F0EFE8" }}>#{order.id}</div>
                      <div style={{ fontSize: 10, color: "#444", marginTop: 1 }}>{order.time}</div>
                    </div>
                    <div style={{
                      fontSize: 10, padding: "3px 8px", borderRadius: 99, fontWeight: 600, letterSpacing: "0.06em",
                      color: statusColor[order.status],
                      background: order.status === "new" ? "#07131F" : order.status === "preparing" ? "#1F1500" : order.status === "ready" ? "#0D1F0D" : "#1A1A1A",
                      border: `1px solid ${statusColor[order.status]}33`
                    }}>
                      {statusLabel[order.status].toUpperCase()}
                    </div>
                  </div>

                  {/* items */}
                  <div style={{ marginBottom: 10 }}>
                    {order.items.map((item, i) => (
                      <div key={i} style={{ fontSize: 12, color: "#888", marginBottom: 4, lineHeight: 1.4 }}>
                        <span style={{ color: "#639922", marginRight: 5 }}>×{item.qty}</span>
                        <span style={{ color: "#C8C7C0" }}>{item.name}</span>
                        {item.modifiers.length > 0 && (
                          <div style={{ fontSize: 11, color: "#444", marginLeft: 16 }}>{item.modifiers.join(", ")}</div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* total */}
                  <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 8, borderTop: "1px solid #1A1A1A", marginBottom: 10 }}>
                    <span style={{ fontSize: 11, color: "#444" }}>Total</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#97C459" }}>${order.total.toFixed(2)}</span>
                  </div>

                  {/* status buttons */}
                  <div style={{ display: "flex", gap: 6 }}>
                    {order.status === "new" && (
                      <button onClick={() => updateOrderStatus(order.id, "preparing")}
                        style={{ flex: 1, padding: "6px", border: "1px solid #854F0B", background: "#1F1500", color: "#FAC775", fontSize: 11, borderRadius: 3, cursor: "pointer", fontFamily: "inherit" }}>
                        START
                      </button>
                    )}
                    {order.status === "preparing" && (
                      <button onClick={() => updateOrderStatus(order.id, "ready")}
                        style={{ flex: 1, padding: "6px", border: "1px solid #3B6D11", background: "#0D1F0D", color: "#97C459", fontSize: 11, borderRadius: 3, cursor: "pointer", fontFamily: "inherit" }}>
                        READY
                      </button>
                    )}
                    {order.status === "ready" && (
                      <button onClick={() => updateOrderStatus(order.id, "done")}
                        style={{ flex: 1, padding: "6px", border: "1px solid #333", background: "transparent", color: "#555", fontSize: 11, borderRadius: 3, cursor: "pointer", fontFamily: "inherit" }}>
                        COMPLETE
                      </button>
                    )}
                    {order.status === "done" && (
                      <div style={{ flex: 1, padding: "6px", fontSize: 11, color: "#333", textAlign: "center" }}>✓ done</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* POS payload preview */}
          {activeOrder && (
            <div style={{ borderTop: "1px solid #1A1A1A", background: "#0A0A0A", padding: "10px 20px" }}>
              <div style={{ fontSize: 10, color: "#333", letterSpacing: "0.08em", marginBottom: 6 }}>POS ADAPTER PAYLOAD — POST /orders</div>
              <div style={{ background: "#0D0D0D", border: "1px solid #1A1A1A", borderRadius: 4, padding: "8px 12px", fontFamily: "monospace", fontSize: 11, color: "#3B6D11", overflowX: "auto", whiteSpace: "pre" }}>
{`{
  "order_id": "${activeOrder.id}",
  "source": "voice_ai",
  "line_items": [${activeOrder.items.map(i => `
    { "item_id": "${i.id}", "name": "${i.name}", "qty": ${i.qty}, "unit_price": ${i.price.toFixed(2)}, "modifiers": ${JSON.stringify(i.modifiers)} }`).join(",")}
  ],
  "total": ${activeOrder.total.toFixed(2)},
  "status": "OPEN",
  "fulfillment": "drive_thru"
}`}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
