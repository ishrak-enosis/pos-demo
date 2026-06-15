import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import KitchenDashboard from "./KitchenDashboard";
import CashierDashboard from "./CashierDashboard";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<KitchenDashboard />} />
        <Route path="/cashier" element={<CashierDashboard />} />
      </Routes>
    </Router>
  );
}
