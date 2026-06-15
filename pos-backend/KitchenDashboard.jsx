import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function KitchenDashboard() {
  const [orders, setOrders] = useState([]);

  // Poll API for real orders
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

  async function updateOrderStatus(id, status) {
    try {
      await fetch(`http://localhost:3001/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      // Optimistic update
      setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    } catch (e) {
      console.error("Failed to update status", e);
    }
  }

  const statusConfig = {
    new: { bg: "#E4F1FF", text: "#006AFF", label: "New Order" },
    preparing: { bg: "#FFF3D6", text: "#C47C00", label: "Preparing" },
    ready: { bg: "#E3F5E1", text: "#1E8B1A", label: "Ready" },
    done: { bg: "#F3F4F5", text: "#636C73", label: "Completed" }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F7F9FA", color: "#1A1C1E", fontFamily: "Inter, Roboto, sans-serif" }}>

      {/* Header */}
      <header style={{ background: "#FFFFFF", borderBottom: "1px solid #E6E9ED", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 1px 3px rgba(0,0,0,0.02)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 6, background: "#006AFF", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFF", fontWeight: 700, fontSize: 18 }}>
              P
            </div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "#1A1C1E" }}>Kitchen Dashboard</h1>
          </div>
          <nav style={{ display: "flex", gap: 16 }}>
            <Link to="/" style={{ color: "#006AFF", textDecoration: "none", fontWeight: 600 }}>Kitchen</Link>
            <Link to="/cashier" style={{ color: "#636C73", textDecoration: "none", fontWeight: 500 }}>Cashier</Link>
          </nav>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {["new", "preparing", "ready"].map(s => (
            <div key={s} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: 20, fontWeight: 700, color: statusConfig[s].text }}>
                {orders.filter(o => o.status === s).length}
              </span>
              <span style={{ fontSize: 11, fontWeight: 600, color: "#636C73", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 2 }}>
                {statusConfig[s].label}
              </span>
            </div>
          ))}
        </div>
      </header>

      {/* Order Grid */}
      <main style={{ padding: "24px", maxWidth: 1400, margin: "0 auto" }}>
        {orders.length === 0 && (
          <div style={{ textAlign: "center", marginTop: 100, color: "#8E96A0" }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: "0 auto 16px" }}>
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
            <h2 style={{ fontSize: 18, fontWeight: 500, margin: "0 0 8px 0", color: "#1A1C1E" }}>No active orders</h2>
            <p style={{ margin: 0, fontSize: 14 }}>Orders sent to the API will appear here instantly.</p>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
          {orders.map(order => {
            const conf = statusConfig[order.status];
            
            return (
              <div key={order.id} style={{
                background: "#FFFFFF",
                borderRadius: 12,
                boxShadow: "0 2px 8px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)",
                border: "1px solid #E6E9ED",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                transition: "transform 0.2s, box-shadow 0.2s"
              }}>
                {/* Order Header */}
                <div style={{ padding: "16px", borderBottom: "1px solid #E6E9ED" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: "#1A1C1E" }}>#{order.id}</div>
                      <div style={{ fontSize: 12, color: "#636C73", marginTop: 2 }}>
                        {order.created_at ? new Date(order.created_at + "Z").toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                        <span style={{ margin: "0 6px" }}>•</span>
                        {order.fulfillment === "drive_thru" ? "Drive-Thru" : "Dine-in"}
                      </div>
                    </div>
                    <div style={{
                      padding: "4px 10px", 
                      borderRadius: 20, 
                      fontSize: 12, 
                      fontWeight: 600,
                      background: conf.bg,
                      color: conf.text
                    }}>
                      {conf.label}
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div style={{ padding: "16px", flex: 1 }}>
                  {order.items.map((item, i) => (
                    <div key={i} style={{ display: "flex", marginBottom: 12, fontSize: 14 }}>
                      <div style={{ width: 24, fontWeight: 600, color: "#006AFF" }}>{item.qty}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, color: "#1A1C1E" }}>{item.name}</div>
                        {item.modifiers && item.modifiers.length > 0 && (
                          <div style={{ fontSize: 13, color: "#636C73", marginTop: 2 }}>
                            {item.modifiers.map(m => <div key={m}>• {m}</div>)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Footer & Actions */}
                <div style={{ padding: "16px", background: "#FAFBFC", borderTop: "1px solid #E6E9ED" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "#636C73", textTransform: "uppercase" }}>Total</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: "#1A1C1E" }}>${order.total.toFixed(2)}</span>
                  </div>

                  {order.status === "new" && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, "preparing")}
                      style={{ width: "100%", padding: "12px", background: "#006AFF", color: "#FFF", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer", boxShadow: "0 1px 2px rgba(0,106,255,0.2)" }}
                    >
                      Start Preparing
                    </button>
                  )}
                  {order.status === "preparing" && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, "ready")}
                      style={{ width: "100%", padding: "12px", background: "#1E8B1A", color: "#FFF", border: "none", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer", boxShadow: "0 1px 2px rgba(30,139,26,0.2)" }}
                    >
                      Mark as Ready
                    </button>
                  )}
                  {order.status === "ready" && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, "done")}
                      style={{ width: "100%", padding: "12px", background: "#FFFFFF", color: "#1A1C1E", border: "1px solid #E6E9ED", borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: "pointer", boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
                    >
                      Complete Order
                    </button>
                  )}
                  {order.status === "done" && (
                    <div style={{ width: "100%", padding: "12px", textAlign: "center", color: "#8E96A0", fontSize: 14, fontWeight: 500 }}>
                      ✓ Order Completed
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
