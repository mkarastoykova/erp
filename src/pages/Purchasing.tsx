import React, { useState, useMemo, useCallback } from "react";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import { purchaseOrders as initialPOs, vendors as initialVendors, PurchaseOrder, Vendor } from "../data/mockData";
import { Plus, Star, Download, Search, Trash2 } from "lucide-react";
import ColumnPicker, { useColumnPicker, ColDef } from "../components/ColumnPicker";

const PO_COLS: ColDef[] = [
  { key: "id",       label: "PO #",             required: true },
  { key: "vendor",   label: "Vendor" },
  { key: "date",     label: "Date" },
  { key: "delivery", label: "Expected Delivery" },
  { key: "items",    label: "Items" },
  { key: "total",    label: "Total" },
  { key: "status",   label: "Status" },
  { key: "actions",  label: "Actions",           required: true },
];

const VENDOR_COLS: ColDef[] = [
  { key: "name",     label: "Vendor",       required: true },
  { key: "category", label: "Category" },
  { key: "contact",  label: "Contact" },
  { key: "email",    label: "Email" },
  { key: "rating",   label: "Rating" },
  { key: "spend",    label: "Total Spend" },
  { key: "status",   label: "Status" },
];

const tabs = ["Purchase Orders", "Vendors"];
const PO_STATUSES = ["Pending", "Approved", "Received", "Cancelled"] as const;
const VENDOR_CATEGORIES = ["Consumables", "Electronics", "Safety", "Raw Materials", "Machinery", "Hardware"];

const blankPO = { vendor: "", date: "", expectedDelivery: "", items: "", total: "", status: "Pending" as PurchaseOrder["status"] };
const blankVendor = { name: "", category: VENDOR_CATEGORIES[0], contact: "", email: "", rating: "4.0", status: "Active" as Vendor["status"] };

const Purchasing: React.FC = () => {
  const poCols     = useColumnPicker(PO_COLS);
  const vendorCols  = useColumnPicker(VENDOR_COLS);
  const [activeTab, setActiveTab] = useState(0);
  const [poList, setPoList] = useState<PurchaseOrder[]>(initialPOs);
  const [vendorList, setVendorList] = useState<Vendor[]>(initialVendors);
  const [poFilter, setPoFilter] = useState("All");
  const [poSearch, setPoSearch] = useState("");
  const [vendorSearch, setVendorSearch] = useState("");
  const [showPOModal, setShowPOModal] = useState(false);
  const [showVendorModal, setShowVendorModal] = useState(false);
  const [poForm, setPoForm] = useState(blankPO);
  const [vendorForm, setVendorForm] = useState(blankVendor);

  const filteredPOs = useMemo(() => poList.filter((po) => {
    const matchSearch = po.vendor.toLowerCase().includes(poSearch.toLowerCase()) || po.id.toLowerCase().includes(poSearch.toLowerCase());
    const matchStatus = poFilter === "All" || po.status === poFilter;
    return matchSearch && matchStatus;
  }), [poList, poSearch, poFilter]);

  const totalSpend = useMemo(() => poList.filter((po) => po.status !== "Cancelled").reduce((sum, po) => sum + po.total, 0), [poList]);
  const pending   = useMemo(() => poList.filter((po) => po.status === "Pending").length, [poList]);
  const approved  = useMemo(() => poList.filter((po) => po.status === "Approved").length, [poList]);
  const received  = useMemo(() => poList.filter((po) => po.status === "Received").length, [poList]);

  const filteredVendors = useMemo(() => vendorList.filter((v) =>
    v.name.toLowerCase().includes(vendorSearch.toLowerCase()) || v.category.toLowerCase().includes(vendorSearch.toLowerCase())
  ), [vendorList, vendorSearch]);

  const approvePO = useCallback((id: string) => setPoList(prev => prev.map((po) => po.id === id ? { ...po, status: "Approved" } : po)), []);
  const deletePO  = useCallback((id: string) => setPoList(prev => prev.filter((po) => po.id !== id)), []);

  const handleAddPO = (e: React.FormEvent) => {
    e.preventDefault();
    const newPO: PurchaseOrder = {
      id: `PO-${2000 + poList.length + 1}`,
      vendor: poForm.vendor,
      date: poForm.date,
      expectedDelivery: poForm.expectedDelivery,
      items: parseInt(poForm.items) || 1,
      total: parseFloat(poForm.total) || 0,
      status: poForm.status,
    };
    setPoList([newPO, ...poList]);
    setPoForm(blankPO);
    setShowPOModal(false);
  };

  const handleAddVendor = (e: React.FormEvent) => {
    e.preventDefault();
    const newVendor: Vendor = {
      id: `V${String(vendorList.length + 1).padStart(3, "0")}`,
      name: vendorForm.name,
      category: vendorForm.category,
      contact: vendorForm.contact,
      email: vendorForm.email,
      rating: parseFloat(vendorForm.rating) || 4.0,
      totalSpend: 0,
      status: vendorForm.status,
    };
    setVendorList([newVendor, ...vendorList]);
    setVendorForm(blankVendor);
    setShowVendorModal(false);
  };

  const handleExport = () => {
    const rows = [["PO #", "Vendor", "Date", "Delivery", "Items", "Total", "Status"], ...filteredPOs.map((p) => [p.id, p.vendor, p.date, p.expectedDelivery, p.items, p.total, p.status])];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "purchase-orders.csv"; a.click();
  };

  return (
    <div className="page">
      <Topbar title="Purchasing" subtitle="Manage purchase orders, vendors, and procurement workflows" />
      <div className="page-content">
        {/* Summary */}
        <div className="summary-cards">
          <div className="summary-card" style={{ borderTop: "4px solid #6366f1" }}>
            <div className="summary-label">Total POs</div>
            <div className="summary-value" style={{ color: "#6366f1" }}>{poList.length}</div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #f59e0b" }}>
            <div className="summary-label">Pending</div>
            <div className="summary-value" style={{ color: "#f59e0b" }}>{pending}</div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #06b6d4" }}>
            <div className="summary-label">Approved</div>
            <div className="summary-value" style={{ color: "#06b6d4" }}>{approved}</div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #10b981" }}>
            <div className="summary-label">Received</div>
            <div className="summary-value" style={{ color: "#10b981" }}>{received}</div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #8b5cf6" }}>
            <div className="summary-label">Total Spend</div>
            <div className="summary-value" style={{ color: "#8b5cf6" }}>${totalSpend.toLocaleString()}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-bar">
          {tabs.map((t, i) => (
            <button key={t} className={`tab-btn ${activeTab === i ? "tab-btn--active" : ""}`} onClick={() => setActiveTab(i)}>
              {t}
            </button>
          ))}
        </div>

        {/* Purchase Orders */}
        {activeTab === 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Purchase Orders ({filteredPOs.length})</h2>
              <div className="card-actions">
                <div className="search-inline">
                  <Search size={14} />
                  <input type="text" placeholder="Search vendor or PO #..." value={poSearch} onChange={(e) => setPoSearch(e.target.value)} />
                </div>
                <select className="select-sm" value={poFilter} onChange={(e) => setPoFilter(e.target.value)}>
                  {["All", ...PO_STATUSES].map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="btn btn--outline btn--sm" onClick={handleExport}><Download size={14} /> Export</button>
                <button className="btn btn--primary btn--sm" onClick={() => setShowPOModal(true)}><Plus size={14} /> New PO</button>
                <ColumnPicker columns={PO_COLS} visible={poCols.visible} onChange={poCols.setVisible} />
              </div>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    {poCols.show("id")       && <th>PO #</th>}
                    {poCols.show("vendor")   && <th>Vendor</th>}
                    {poCols.show("date")     && <th>Date</th>}
                    {poCols.show("delivery") && <th>Expected Delivery</th>}
                    {poCols.show("items")    && <th>Items</th>}
                    {poCols.show("total")    && <th>Total</th>}
                    {poCols.show("status")   && <th>Status</th>}
                    {poCols.show("actions")  && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredPOs.map((po) => (
                    <tr key={po.id}>
                      {poCols.show("id")       && <td className="font-mono text-primary">{po.id}</td>}
                      {poCols.show("vendor")   && <td className="font-semibold">{po.vendor}</td>}
                      {poCols.show("date")     && <td>{po.date}</td>}
                      {poCols.show("delivery") && <td>{po.expectedDelivery}</td>}
                      {poCols.show("items")    && <td>{po.items}</td>}
                      {poCols.show("total")    && <td className="font-semibold">${po.total.toLocaleString()}</td>}
                      {poCols.show("status")   && <td><StatusBadge status={po.status} /></td>}
                      {poCols.show("actions")  && <td>
                        {po.status === "Pending" && (
                          <button className="link-btn text-success" onClick={() => approvePO(po.id)}>Approve</button>
                        )}
                        <button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => deletePO(po.id)}><Trash2 size={15} /></button>
                      </td>}
                    </tr>
                  ))}
                  {filteredPOs.length === 0 && (
                    <tr><td colSpan={8} className="empty-row">No purchase orders match the filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Vendors */}
        {activeTab === 1 && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Vendor Directory ({filteredVendors.length})</h2>
              <div className="card-actions">
                <div className="search-inline">
                  <Search size={14} />
                  <input type="text" placeholder="Search vendor or category..." value={vendorSearch} onChange={(e) => setVendorSearch(e.target.value)} />
                </div>
                <button className="btn btn--primary btn--sm" onClick={() => setShowVendorModal(true)}><Plus size={14} /> Add Vendor</button>
                <ColumnPicker columns={VENDOR_COLS} visible={vendorCols.visible} onChange={vendorCols.setVisible} />
              </div>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    {vendorCols.show("name")     && <th>Vendor</th>}
                    {vendorCols.show("category") && <th>Category</th>}
                    {vendorCols.show("contact")  && <th>Contact</th>}
                    {vendorCols.show("email")    && <th>Email</th>}
                    {vendorCols.show("rating")   && <th>Rating</th>}
                    {vendorCols.show("spend")    && <th>Total Spend</th>}
                    {vendorCols.show("status")   && <th>Status</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredVendors.map((v) => (
                    <tr key={v.id}>
                      {vendorCols.show("name")     && <td className="font-semibold">{v.name}</td>}
                      {vendorCols.show("category") && <td><span className="badge badge--gray">{v.category}</span></td>}
                      {vendorCols.show("contact")  && <td>{v.contact}</td>}
                      {vendorCols.show("email")    && <td>{v.email}</td>}
                      {vendorCols.show("rating")   && <td><div className="rating"><Star size={13} fill="#f59e0b" color="#f59e0b" /><span>{v.rating}</span></div></td>}
                      {vendorCols.show("spend")    && <td className="font-semibold">${v.totalSpend.toLocaleString()}</td>}
                      {vendorCols.show("status")   && <td><StatusBadge status={v.status} /></td>}
                    </tr>
                  ))}
                  {filteredVendors.length === 0 && (
                    <tr><td colSpan={7} className="empty-row">No vendors match the search.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* New PO Modal */}
      {showPOModal && (
        <Modal title="New Purchase Order" onClose={() => setShowPOModal(false)}>
          <form onSubmit={handleAddPO}>
            <div className="form-grid">
              <div className="form-field span-2">
                <label className="form-label">Vendor Name</label>
                <input className="form-input" required placeholder="e.g. TechParts Global"
                  value={poForm.vendor}
                  onChange={(e) => setPoForm({ ...poForm, vendor: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Order Date</label>
                <input className="form-input" type="date" required
                  value={poForm.date}
                  onChange={(e) => setPoForm({ ...poForm, date: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Expected Delivery</label>
                <input className="form-input" type="date" required
                  value={poForm.expectedDelivery}
                  onChange={(e) => setPoForm({ ...poForm, expectedDelivery: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Number of Items</label>
                <input className="form-input" type="number" min="1" required placeholder="1"
                  value={poForm.items}
                  onChange={(e) => setPoForm({ ...poForm, items: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Total Amount ($)</label>
                <input className="form-input" type="number" min="0" step="0.01" required placeholder="0.00"
                  value={poForm.total}
                  onChange={(e) => setPoForm({ ...poForm, total: e.target.value })} />
              </div>
              <div className="form-field span-2">
                <label className="form-label">Status</label>
                <select className="form-select" value={poForm.status}
                  onChange={(e) => setPoForm({ ...poForm, status: e.target.value as PurchaseOrder["status"] })}>
                  {PO_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setShowPOModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">Create PO</button>
            </div>
          </form>
        </Modal>
      )}

      {/* New Vendor Modal */}
      {showVendorModal && (
        <Modal title="Add Vendor" onClose={() => setShowVendorModal(false)}>
          <form onSubmit={handleAddVendor}>
            <div className="form-grid">
              <div className="form-field span-2">
                <label className="form-label">Vendor Name</label>
                <input className="form-input" required placeholder="e.g. SupplyCo Ltd"
                  value={vendorForm.name}
                  onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Category</label>
                <select className="form-select" value={vendorForm.category}
                  onChange={(e) => setVendorForm({ ...vendorForm, category: e.target.value })}>
                  {VENDOR_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Contact Person</label>
                <input className="form-input" required placeholder="e.g. John Doe"
                  value={vendorForm.contact}
                  onChange={(e) => setVendorForm({ ...vendorForm, contact: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" required placeholder="contact@vendor.com"
                  value={vendorForm.email}
                  onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Initial Rating (1–5)</label>
                <input className="form-input" type="number" min="1" max="5" step="0.1" placeholder="4.0"
                  value={vendorForm.rating}
                  onChange={(e) => setVendorForm({ ...vendorForm, rating: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setShowVendorModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">Add Vendor</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Purchasing;

