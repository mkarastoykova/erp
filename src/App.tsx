import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Finance from "./pages/Finance";
import Inventory from "./pages/Inventory";
import CRM from "./pages/CRM";
import Sales from "./pages/Sales";
import ProductCatalog from "./pages/ProductCatalog";
import HR from "./pages/HR";
import Purchasing from "./pages/Purchasing";
import Payments from "./pages/Payments";
import Settings from "./pages/Settings";
import "./App.css";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="app-shell">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/finance" element={<Finance />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/crm" element={<CRM />} />
              <Route path="/sales" element={<Sales />} />
              <Route path="/catalog" element={<ProductCatalog />} />
              <Route path="/hr" element={<HR />} />
              <Route path="/purchasing" element={<Purchasing />} />
              <Route path="/payments" element={<Payments />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </main>
        </div>
      </AppProvider>
    </BrowserRouter>
  );
};

export default App;
