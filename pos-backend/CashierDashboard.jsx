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
    new: { bg: "#E4F1FF", text: "#006AFF", label: "New Order" },
    preparing: { bg: "#FFF3D6", text: "#C47C00", label: "Preparing" },
    ready: { bg: "#E3F5E1", text: "#1E8B1A", label: "Ready" },
    done: { bg: "#F3F4F5", text: "#636C73", label: "Completed" }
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
    <div style={{ minHeight: "100vh", background: "#F7F9FA", color: "#1A1C1E", fontFamily: "Inter, Roboto, sans-serif", display: "flex", flexDirection: "column" }}>

      {/* Header - hide on print */}
      <header className="no-print" style={{ background: "#FFFFFF", borderBottom: "1px solid #E6E9ED", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 6, background: "#C47C00", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFF", fontWeight: 700, fontSize: 18 }}>
              C
            </div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "#1A1C1E" }}>Cashier Dashboard</h1>
          </div>
          <nav style={{ display: "flex", gap: 16 }}>
            <Link to="/" style={{ color: "#636C73", textDecoration: "none", fontWeight: 500 }}>Kitchen</Link>
            <Link to="/cashier" style={{ color: "#C47C00", textDecoration: "none", fontWeight: 600 }}>Cashier</Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        
        {/* Left Pane - Order List (hide on print) */}
        <div className="no-print" style={{ width: "350px", borderRight: "1px solid #E6E9ED", background: "#FFFFFF", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "16px 16px 12px 16px", borderBottom: "1px solid #E6E9ED", background: "#FAFBFC" }}>
            <div style={{ fontWeight: 600, marginBottom: "12px" }}>Recent Orders</div>
            <div style={{ position: "relative" }}>
              <input 
                type="text" 
                placeholder="Search by ID, item, status..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  width: "100%",
                  padding: "8px 12px 8px 36px",
                  borderRadius: "6px",
                  border: "1px solid #E6E9ED",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box"
                }}
              />
              <svg 
                width="16" 
                height="16" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="#8E96A0" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                style={{
                  position: "absolute",
                  left: "12px",
                  top: "50%",
                  transform: "translateY(-50%)"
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
                    color: "#8E96A0",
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
          <div style={{ flex: 1, overflowY: "auto", padding: "12px" }}>
            {orders.length === 0 ? (
              <div style={{ textAlign: "center", marginTop: 40, color: "#8E96A0", fontSize: 14 }}>
                No orders yet.
              </div>
            ) : filteredOrders.length === 0 ? (
              <div style={{ textAlign: "center", marginTop: 40, color: "#8E96A0", fontSize: 14 }}>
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
                    borderRadius: "8px",
                    border: isSelected ? "2px solid #C47C00" : "1px solid #E6E9ED",
                    background: isSelected ? "#FFFBF0" : "#FFFFFF",
                    cursor: "pointer",
                    transition: "all 0.1s"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span style={{ fontWeight: 700, fontSize: 16 }}>#{order.id}</span>
                    <span style={{ fontWeight: 600 }}>${order.total.toFixed(2)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, color: "#636C73" }}>
                      {order.created_at ? new Date(order.created_at + "Z").toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                    </span>
                    <span style={{
                      padding: "2px 8px", 
                      borderRadius: 12, 
                      fontSize: 11, 
                      fontWeight: 600,
                      background: conf.bg,
                      color: conf.text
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
        <div style={{ flex: 1, padding: "32px", overflowY: "auto", background: "#F7F9FA", display: "flex", justifyContent: "center", alignItems: "flex-start" }}>
          {selectedOrder ? (
            <div style={{ width: "100%", maxWidth: "400px", display: "flex", flexDirection: "column", gap: "24px" }}>
              <div className="no-print" style={{ display: "flex", justifyContent: "flex-end" }}>
                <button 
                  onClick={handlePrint}
                  style={{
                    padding: "10px 20px", background: "#1A1C1E", color: "#FFF", border: "none", 
                    borderRadius: "6px", fontSize: 14, fontWeight: 600, cursor: "pointer",
                    display: "flex", alignItems: "center", gap: "8px"
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 6 2 18 2 18 9"></polyline>
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                    <rect x="6" y="14" width="12" height="8"></rect>
                  </svg>
                  Print Bill
                </button>
              </div>

              {/* Tip Selector */}
              <div className="no-print" style={{
                background: "#FFFFFF",
                padding: "16px 20px",
                borderRadius: "8px",
                border: "1px solid #E6E9ED"
              }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#636C73", marginBottom: "10px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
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
                        borderRadius: "6px",
                        border: tipPercent === opt.value ? "2px solid #C47C00" : "1px solid #E6E9ED",
                        background: tipPercent === opt.value ? "#FFFBF0" : "#FFFFFF",
                        color: tipPercent === opt.value ? "#C47C00" : "#1A1C1E",
                        fontWeight: 600,
                        fontSize: 13,
                        cursor: "pointer",
                        transition: "all 0.15s"
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {tipPercent === 'custom' && (
                  <div style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontWeight: 600, color: "#636C73" }}>$</span>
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
                        border: "1px solid #E6E9ED",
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
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                fontFamily: "'Courier New', Courier, monospace",
                color: "#000"
              }}>
                <div style={{ textAlign: "center", marginBottom: "24px", borderBottom: "1px dashed #CCC", paddingBottom: "16px" }}>
                  <h2 style={{ margin: "0 0 8px 0", fontSize: 24, fontWeight: "bold" }}>POS RESTAURANT</h2>
                  <div style={{ fontSize: 12, color: "#444" }}>123 Demo Street, City, State 12345</div>
                  <div style={{ fontSize: 12, color: "#444" }}>Tel: (555) 123-4567</div>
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
                    <tr style={{ borderBottom: "1px solid #000" }}>
                      <th style={{ textAlign: "left", paddingBottom: "8px" }}>QTY</th>
                      <th style={{ textAlign: "left", paddingBottom: "8px" }}>ITEM</th>
                      <th style={{ textAlign: "right", paddingBottom: "8px" }}>PRICE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item, i) => (
                      <tr key={i}>
                        <td style={{ padding: "8px 0", verticalAlign: "top" }}>{item.qty}</td>
                        <td style={{ padding: "8px 0", verticalAlign: "top" }}>
                          <div>{item.name}</div>
                          {item.modifiers && item.modifiers.length > 0 && (
                            <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>
                              {item.modifiers.map(m => <div key={m}>- {m}</div>)}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: "8px 0", textAlign: "right", verticalAlign: "top" }}>
                          {item.unit_price ? `$${(item.unit_price * item.qty).toFixed(2)}` : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ borderTop: "1px solid #000", paddingTop: "16px", marginBottom: "24px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: "6px" }}>
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: "6px" }}>
                    <span>Tax ({(TAX_RATE * 100).toFixed(1)}%)</span>
                    <span>${taxAmount.toFixed(2)}</span>
                  </div>
                  {tipAmount > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: "6px" }}>
                      <span>Tip{tipPercent !== 'custom' ? ` (${tipPercent}%)` : ''}</span>
                      <span>${tipAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div style={{ borderTop: "1px dashed #999", marginTop: "8px", paddingTop: "8px", display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: "bold" }}>
                    <span>TOTAL</span>
                    <span>${grandTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div style={{ textAlign: "center", fontSize: 14 }}>
                  <div style={{ fontWeight: "bold", marginBottom: "8px" }}>Thank you for your business!</div>
                  <div style={{ fontSize: 12 }}>Please come again.</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="no-print" style={{ marginTop: "100px", textAlign: "center", color: "#8E96A0" }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: "0 auto 16px" }}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <polyline points="10 9 9 9 8 9"></polyline>
              </svg>
              <h2 style={{ fontSize: 18, fontWeight: 500, margin: "0 0 8px 0", color: "#1A1C1E" }}>No order selected</h2>
              <p style={{ margin: 0, fontSize: 14 }}>Select an order from the list to view and print the bill.</p>
            </div>
          )}
        </div>
      </main>

      {/* Print Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          .print-area, .print-area * {
            visibility: visible;
          }
          .print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0 !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}} />
    </div>
  );
}
