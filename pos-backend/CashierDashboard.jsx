import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function CashierDashboard() {
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [tipPercent, setTipPercent] = useState(null);
  const [customTip, setCustomTip] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const TAX_RATE = 0.085; // 8.5% — configurable

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/orders');
        const data = await res.json();
        setOrders(data);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      }
    };
    
    fetchOrders();
    const t = setInterval(fetchOrders, 2000);
    return () => clearInterval(t);
  }, []);

  const selectedOrder = orders.find(o => o.id === selectedOrderId);

  // Tax & Subtotal Calculation
  const subtotal = selectedOrder
    ? selectedOrder.items.reduce((sum, item) => sum + (item.unit_price || 0) * item.qty, 0)
    : 0;
  const taxAmount = subtotal * TAX_RATE;
  const tipAmount = tipPercent !== null
    ? (tipPercent === 'custom' ? parseFloat(customTip) || 0 : subtotal * (tipPercent / 100))
    : 0;
  const grandTotal = subtotal + taxAmount + tipAmount;

  const statusConfig = {
    new: { bg: "var(--status-new-bg)", text: "var(--status-new-text)", border: "var(--status-new-border)", label: "New Order" },
    preparing: { bg: "var(--status-preparing-bg)", text: "var(--status-preparing-text)", border: "var(--status-preparing-border)", label: "Preparing" },
    ready: { bg: "var(--status-ready-bg)", text: "var(--status-ready-text)", border: "var(--status-ready-border)", label: "Ready" },
    done: { bg: "var(--status-done-bg)", text: "var(--status-done-text)", border: "var(--status-done-border)", label: "Completed" }
  };

  const handlePrint = () => {
    window.print();
  };

  const filteredOrders = orders.filter(order => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    
    // Match ID
    if (order.id.toString().includes(term)) return true;
    
    // Match Status Label
    const statusLabel = statusConfig[order.status]?.label?.toLowerCase() || "";
    if (statusLabel.includes(term)) return true;

    // Match Fulfillment Type
    const fulfillmentLabel = order.fulfillment === "drive_thru" ? "drive-thru" : "dine-in";
    if (fulfillmentLabel.includes(term)) return true;
    
    // Match Items
    if (order.items && order.items.some(item => {
      if (item.name.toLowerCase().includes(term)) return true;
      if (item.modifiers && item.modifiers.some(m => m.toLowerCase().includes(term))) return true;
      return false;
    })) {
      return true;
    }
    
    return false;
  });

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-main)", color: "var(--text-primary)", display: "flex", flexDirection: "column" }}>

      {/* Header - hide on print */}
      <header className="no-print" style={{ background: "var(--bg-header)", borderBottom: "1px solid var(--border-color)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--brand-gradient)", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFF", fontWeight: 800, fontSize: 16, boxShadow: "0 2px 8px rgba(99, 102, 241, 0.4)" }}>
              C
            </div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>Cashier Dashboard</h1>
          </div>
          <nav style={{ display: "flex", gap: 20 }}>
            <Link to="/" className="nav-link">Kitchen</Link>
            <Link to="/cashier" className="nav-link active">Cashier</Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        
        {/* Left Pane - Order List (hide on print) */}
        <div className="no-print" style={{ width: "380px", borderRight: "1px solid var(--border-color)", background: "var(--bg-card)", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "20px 16px 16px 16px", borderBottom: "1px solid var(--border-color)", background: "var(--bg-card-hover)" }}>
            <div style={{ fontWeight: 600, marginBottom: "12px", color: "var(--text-primary)", fontSize: "14px", letterSpacing: "0.02em" }}>Recent Orders</div>
            <div style={{ position: "relative" }}>
              <input 
                type="text" 
                placeholder="Search by ID, item, status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <svg 
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  stroke: "var(--text-muted)"
                }}
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    padding: 0,
                    fontSize: "16px",
                    lineHeight: 1
                  }}
                >
                  &times;
                </button>
              )}
            </div>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "16px 12px" }}>
            {orders.length === 0 ? (
              <div style={{ textAlign: "center", marginTop: 40, color: "var(--text-muted)", fontSize: 14 }}>
                No orders yet.
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={{ textAlign: "center", marginTop: 40, color: "var(--text-muted)", fontSize: 14 }}>
                No matching orders found.
              </div>
            ) : null}
            {filteredOrders.map(order => {
              const isSelected = order.id === selectedOrderId;
              const conf = statusConfig[order.status];
              return (
                <div 
                  key={order.id} 
                  onClick={() => { setSelectedOrderId(order.id); setTipPercent(null); setCustomTip(""); }}
                  style={{ 
                    padding: "16px", 
                    marginBottom: "8px", 
                    borderRadius: "10px",
                    border: isSelected ? "2px solid var(--brand-color)" : "1px solid var(--border-color)",
                    background: isSelected ? "rgba(15, 98, 254, 0.06)" : "var(--bg-card)",
                    cursor: "pointer",
                    boxShadow: isSelected ? "0 4px 12px rgba(15, 98, 254, 0.08)" : "none",
                    transition: "all 0.2s"
                  }}
                  className="transition-all"
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontWeight: 700, fontSize: 16, color: "var(--text-primary)" }}>#{order.id}</span>
                    <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>${order.total.toFixed(2)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      {order.created_at ? new Date(order.created_at + "Z").toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                    </span>
                    <span style={{
                      padding: "2px 8px", 
                      borderRadius: 12, 
                      fontSize: 11, 
                      fontWeight: 600,
                      background: conf.bg,
                      color: conf.text,
                      border: `1px solid ${conf.border || "transparent"}`
                    }}>
                      {conf.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Pane - Receipt View */}
        <div style={{ flex: 1, padding: "32px", overflowY: "auto", background: "var(--bg-main)", display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
          {selectedOrder ? (
            <div style={{ width: "100%", maxWidth: "420px", display: "flex", flexDirection: "column", gap: "24px" }}>
              <div className="no-print" style={{ display: "flex", justifyContent: "flex-end" }}>
                <button 
                  onClick={handlePrint}
                  className="btn-primary"
                  style={{ padding: "10px 20px", fontSize: 14 }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 6 2 18 2 18 9"></polyline>
                    <path d="M6 18H4a2 2 0 0 0-2-2v-5a2 2 0 0 0 2-2h16a2 2 0 0 0 2 2v5a2 2 0 0 0-2 2h-2"></path>
                    <rect x="6" y="14" width="12" height="8"></rect>
                  </svg>
                  Print Bill
                </button>
              </div>

              {/* Tip Selector */}
              <div className="no-print" style={{
                background: "var(--bg-card)",
                padding: "16px 20px",
                borderRadius: "12px",
                border: "1px solid var(--border-color)"
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-secondary)", marginBottom: "12px", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Add Tip
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {[
                    { label: "No Tip", value: null },
                    { label: "15%", value: 15 },
                    { label: "18%", value: 18 },
                    { label: "20%", value: 20 },
                    { label: "Custom", value: "custom" }
                  ].map(opt => (
                    <button
                      key={opt.label}
                      onClick={() => { setTipPercent(opt.value); if (opt.value !== 'custom') setCustomTip(""); }}
                      style={{
                        padding: "8px 16px",
                        borderRadius: "8px",
                        border: tipPercent === opt.value ? "2px solid var(--brand-color)" : "1px solid var(--border-color)",
                        background: tipPercent === opt.value ? "rgba(15, 98, 254, 0.08)" : "rgba(0, 0, 0, 0.02)",
                        color: tipPercent === opt.value ? "var(--brand-color)" : "var(--text-primary)",
                        fontWeight: 600,
                        fontSize: 13,
                        cursor: "pointer",
                        transition: "all 0.15s"
                      }}
                      className="transition-all"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {tipPercent === 'custom' && (
                  <div style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontWeight: 600, color: "var(--text-secondary)" }}>$</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={customTip}
                      onChange={e => setCustomTip(e.target.value)}
                      placeholder="0.00"
                      style={{
                        padding: "8px 12px",
                        borderRadius: "6px",
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid var(--border-color)",
                        color: "var(--text-primary)",
                        fontSize: 14,
                        width: "100px",
                        outline: "none"
                      }}
                    />
                  </div>
                )}
              </div>

              {/* Receipt Paper */}
              <div className="print-area" style={{ 
                background: "#FFFFFF", 
                padding: "32px", 
                borderRadius: "8px",
                boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
                fontFamily: "'Courier New', Courier, monospace",
                color: "#111827"
              }}>
                <div style={{ textAlign: "center", marginBottom: "24px", borderBottom: "1px dashed #D1D5DB", paddingBottom: "16px" }}>
                  <h2 style={{ margin: "0 0 8px 0", fontSize: 24, fontWeight: "bold", color: "#111827" }}>POS RESTAURANT</h2>
                  <div style={{ fontSize: 12, color: "#4B5563" }}>123 Demo Street, City, State 12345</div>
                  <div style={{ fontSize: 12, color: "#4B5563" }}>Tel: (555) 123-4567</div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "24px", fontSize: 14 }}>
                  <div>
                    <div><strong>Order:</strong> #{selectedOrder.id}</div>
                    <div><strong>Type:</strong> {selectedOrder.fulfillment === "drive_thru" ? "Drive-Thru" : "Dine-in"}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div><strong>Date:</strong> {selectedOrder.created_at ? new Date(selectedOrder.created_at + "Z").toLocaleDateString() : new Date().toLocaleDateString()}</div>
                    <div><strong>Time:</strong> {selectedOrder.created_at ? new Date(selectedOrder.created_at + "Z").toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>

                <table style={{ width: "100%", fontSize: 14, marginBottom: "24px", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ borderBottom: "1px solid #111827" }}>
                      <th style={{ textAlign: "left", paddingBottom: "8px", color: "#111827" }}>QTY</th>
                      <th style={{ textAlign: "left", paddingBottom: "8px", color: "#111827" }}>ITEM</th>
                      <th style={{ textAlign: "right", paddingBottom: "8px", color: "#111827" }}>PRICE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid #F3F4F6" }}>
                        <td style={{ padding: "8px 0", verticalAlign: "top", color: "#111827" }}>{item.qty}</td>
                        <td style={{ padding: "8px 0", verticalAlign: "top", color: "#111827" }}>
                          <div style={{ fontWeight: "bold" }}>{item.name}</div>
                          {item.modifiers && item.modifiers.length > 0 && (
                            <div style={{ fontSize: 12, color: "#4B5563", marginTop: 4 }}>
                              {item.modifiers.map(m => <div key={m}>- {m}</div>)}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "8px 0", textAlign: "right", verticalAlign: "top", color: "#111827" }}>
                          {item.unit_price ? `$${(item.unit_price * item.qty).toFixed(2)}` : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ borderTop: "1px solid #111827", paddingTop: "16px", marginBottom: "24px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: "6px", color: "#4B5563" }}>
                    <span>Subtotal</span>
                    <span style={{ color: "#111827" }}>${subtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: "6px", color: "#4B5563" }}>
                    <span>Tax ({(TAX_RATE * 100).toFixed(1)}%)</span>
                    <span style={{ color: "#111827" }}>${taxAmount.toFixed(2)}</span>
                  </div>
                  {tipAmount > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: "6px", color: "#4B5563" }}>
                      <span>Tip{tipPercent !== 'custom' ? ` (${tipPercent}%)` : ''}</span>
                      <span style={{ color: "#111827" }}>${tipAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div style={{ borderTop: "1px dashed #9CA3AF", marginTop: "8px", paddingTop: "8px", display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: "bold", color: "#111827" }}>
                    <span>TOTAL</span>
                    <span>${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div style={{ textAlign: "center", fontSize: 14, color: "#111827" }}>
                  <div style={{ fontWeight: "bold", marginBottom: "8px" }}>Thank you for your business!</div>
                  <div style={{ fontSize: 12, color: "#4B5563" }}>Please come again.</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="no-print" style={{ marginTop: "100px", textAlign: "center", color: "var(--text-muted)" }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: "0 auto 16px", stroke: "var(--text-muted)" }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 8px 0", color: "var(--text-primary)" }}>No order selected</h2>
              <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>Select an order from the list to view and print the bill.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
