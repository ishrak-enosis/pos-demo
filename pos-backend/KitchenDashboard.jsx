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
    new: { bg: "var(--status-new-bg)", text: "var(--status-new-text)", border: "var(--status-new-border)", label: "New Order" },
    preparing: { bg: "var(--status-preparing-bg)", text: "var(--status-preparing-text)", border: "var(--status-preparing-border)", label: "Preparing" },
    ready: { bg: "var(--status-ready-bg)", text: "var(--status-ready-text)", border: "var(--status-ready-border)", label: "Ready" },
    done: { bg: "var(--status-done-bg)", text: "var(--status-done-text)", border: "var(--status-done-border)", label: "Completed" }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-main)", color: "var(--text-primary)", paddingBottom: "40px" }}>

      {/* Header */}
      <header style={{ background: "var(--bg-header)", borderBottom: "1px solid var(--border-color)", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--brand-gradient)", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFF", fontWeight: 800, fontSize: 16, boxShadow: "0 2px 8px rgba(99, 102, 241, 0.4)" }}>
              K
            </div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "var(--text-primary)", letterSpacing: "-0.02em" }}>Kitchen Dashboard</h1>
          </div>
          <nav style={{ display: "flex", gap: 20 }}>
            <Link to="/" className="nav-link active">Kitchen</Link>
            <Link to="/cashier" className="nav-link">Cashier</Link>
          </nav>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {["new", "preparing", "ready"].map(s => (
            <div key={s} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: statusConfig[s].text }}>
                {orders.filter(o => o.status === s).length}
              </span>
              <span style={{ fontSize: 10, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: 2 }}>
                {statusConfig[s].label}
              </span>
            </div>
          ))}
        </div>
      </header>

      {/* Order Grid */}
      <main style={{ padding: "32px 24px", maxWidth: 1400, margin: "0 auto" }}>
        {orders.length === 0 && (
          <div style={{ textAlign: "center", marginTop: 100, color: "var(--text-muted)" }}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: "0 auto 16px", stroke: "var(--text-muted)" }}>
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
            <h2 style={{ fontSize: 18, fontWeight: 600, margin: "0 0 8px 0", color: "var(--text-primary)" }}>No active orders</h2>
            <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>Orders sent to the API will appear here instantly.</p>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 24 }}>
          {orders.map(order => {
            const conf = statusConfig[order.status];
            
            return (
              <div key={order.id} className="order-card">
                {/* Order Header */}
                <div style={{ padding: "16px", borderBottom: "1px solid var(--border-color)", background: "rgba(255,255,255,0.01)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)" }}>#{order.id}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 4 }}>
                        {order.created_at ? new Date(order.created_at + "Z").toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Just now"}
                        <span style={{ margin: "0 6px", color: "var(--text-muted)" }}>•</span>
                        {order.fulfillment === "drive_thru" ? "Drive-Thru" : "Dine-in"}
                      </div>
                    </div>
                    <div style={{
                      padding: "4px 10px", 
                      borderRadius: 20, 
                      fontSize: 11, 
                      fontWeight: 600,
                      background: conf.bg,
                      color: conf.text,
                      border: `1px solid ${conf.border}`
                    }}>
                      {conf.label}
                    </div>
                  </div>
                </div>

                {/* Order Items */}
                <div style={{ padding: "20px 16px", flex: 1 }}>
                  {order.items.map((item, i) => (
                    <div key={i} style={{ display: "flex", marginBottom: 16, fontSize: 14, alignItems: "flex-start" }}>
                      <div style={{ width: 24, fontWeight: 700, color: "var(--brand-color)", fontSize: 15 }}>{item.qty}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{item.name}</div>
                        {item.modifiers && item.modifiers.length > 0 && (
                          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 6, display: "flex", flexDirection: "column", gap: 2 }}>
                            {item.modifiers.map(m => <div key={m} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <span style={{ color: "var(--text-muted)" }}>•</span> {m}
                            </div>)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Order Footer & Actions */}
                <div style={{ padding: "16px", background: "var(--bg-card-hover)", borderTop: "1px solid var(--border-color)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Total Value</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)" }}>${order.total.toFixed(2)}</span>
                  </div>

                  {order.status === "new" && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, "preparing")}
                      className="btn-primary"
                      style={{ width: "100%", padding: "12px", fontSize: 14 }}
                    >
                      Start Preparing
                    </button>
                  )}
                  {order.status === "preparing" && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, "ready")}
                      className="btn-success"
                      style={{ width: "100%", padding: "12px", fontSize: 14 }}
                    >
                      Mark as Ready
                    </button>
                  )}
                  {order.status === "ready" && (
                    <button 
                      onClick={() => updateOrderStatus(order.id, "done")}
                      className="btn-secondary"
                      style={{ width: "100%", padding: "11px", fontSize: 14 }}
                    >
                      Complete Order
                    </button>
                  )}
                  {order.status === "done" && (
                    <div style={{ width: "100%", padding: "12px", textAlign: "center", color: "var(--text-muted)", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--status-ready-text)" }}>
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      Order Completed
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
