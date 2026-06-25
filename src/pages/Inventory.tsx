import React, { useState, useMemo, useCallback } from "react";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import { inventoryItems as initialItems, InventoryItem } from "../data/mockData";
import { Plus, Search, AlertTriangle, Download, Pencil, Trash2 } from "lucide-react";
import ColumnPicker, { useColumnPicker, ColDef } from "../components/ColumnPicker";

const INV_COLS: ColDef[] = [
  { key: "sku",      label: "SKU",          required: true },
  { key: "name",     label: "Name",         required: true },
  { key: "category", label: "Category" },
  { key: "qty",      label: "Qty" },
  { key: "reorder",  label: "Reorder Level" },
  { key: "unitCost", label: "Unit Cost" },
  { key: "totalVal", label: "Total Value" },
  { key: "location", label: "Location" },
  { key: "status",   label: "Status" },
  { key: "actions",  label: "Actions",      required: true },
];

const categories = ["All", "Machinery", "Hardware", "Electronics", "Safety", "Consumables", "Raw Materials"];
const statusFilters = ["All", "In Stock", "Low Stock", "Out of Stock"];

const blankItem = { name: "", sku: "", category: "Hardware", quantity: "", reorderLevel: "", unitCost: "", location: "" };

const deriveStatus = (qty: number, reorder: number): InventoryItem["status"] =>
  qty === 0 ? "Out of Stock" : qty <= reorder ? "Low Stock" : "In Stock";

const Inventory: React.FC = () => {
  const invItemCols = useColumnPicker(INV_COLS);
  const [items, setItems] = useState<InventoryItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState(blankItem);

  const filtered: InventoryItem[] = useMemo(() => items.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) || item.sku.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "All" || item.category === category;
    const matchStatus = statusFilter === "All" || item.status === statusFilter;
    return matchSearch && matchCat && matchStatus;
  }), [items, search, category, statusFilter]);

  const totalValue = useMemo(() => items.reduce((sum, i) => sum + i.quantity * i.unitCost, 0), [items]);
  const lowStockCount = useMemo(() => items.filter((i) => i.status === "Low Stock").length, [items]);
  const outOfStockCount = useMemo(() => items.filter((i) => i.status === "Out of Stock").length, [items]);

  const openAdd  = useCallback(() => { setEditItem(null); setForm(blankItem); setShowModal(true); }, []);
  const openEdit = useCallback((item: InventoryItem) => {
    setEditItem(item);
    setForm({ name: item.name, sku: item.sku, category: item.category, quantity: String(item.quantity), reorderLevel: String(item.reorderLevel), unitCost: String(item.unitCost), location: item.location });
    setShowModal(true);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseInt(form.quantity) || 0;
    const reorder = parseInt(form.reorderLevel) || 0;
    if (editItem) {
      setItems(items.map((i) => i.id === editItem.id ? { ...i, ...form, quantity: qty, reorderLevel: reorder, unitCost: parseFloat(form.unitCost) || 0, status: deriveStatus(qty, reorder) } : i));
    } else {
      const newItem: InventoryItem = {
        id: `P${String(items.length + 1).padStart(3, "0")}`,
        name: form.name,
        sku: form.sku,
        category: form.category,
        quantity: qty,
        reorderLevel: reorder,
        unitCost: parseFloat(form.unitCost) || 0,
        location: form.location,
        status: deriveStatus(qty, reorder),
      };
      setItems([newItem, ...items]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => setItems(items.filter((i) => i.id !== id));

  const handleExport = () => {
    const rows = [["SKU", "Name", "Category", "Qty", "Reorder", "Unit Cost", "Location", "Status"], ...filtered.map((i) => [i.sku, i.name, i.category, i.quantity, i.reorderLevel, i.unitCost, i.location, i.status])];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "inventory.csv"; a.click();
  };

  return (
    <div className="page">
      <Topbar title="Inventory Management" subtitle="Track stock levels, locations, and reorder alerts" />
      <div className="page-content">
        {/* Summary */}
        <div className="summary-cards">
          <div className="summary-card" style={{ borderTop: "4px solid #6366f1" }}>
            <div className="summary-label">Total SKUs</div>
            <div className="summary-value" style={{ color: "#6366f1" }}>{items.length}</div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #10b981" }}>
            <div className="summary-label">Inventory Value</div>
            <div className="summary-value" style={{ color: "#10b981" }}>${totalValue.toLocaleString()}</div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #f59e0b" }}>
            <div className="summary-label">Low Stock Items</div>
            <div className="summary-value" style={{ color: "#f59e0b" }}>{lowStockCount}</div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #ef4444" }}>
            <div className="summary-label">Out of Stock</div>
            <div className="summary-value" style={{ color: "#ef4444" }}>{outOfStockCount}</div>
          </div>
        </div>

        {/* Alerts */}
        {(lowStockCount > 0 || outOfStockCount > 0) && (
          <div className="alert-banner">
            <AlertTriangle size={16} />
            <span>
              <strong>{lowStockCount} items</strong> are low on stock and{" "}
              <strong>{outOfStockCount} items</strong> are out of stock. Consider creating purchase orders.
            </span>
          </div>
        )}

        {/* Table */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Items ({filtered.length})</h2>
            <div className="card-actions">
              <div className="search-inline">
                <Search size={14} />
                <input type="text" placeholder="Search name or SKU..." value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className="select-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select className="select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                {statusFilters.map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn--outline btn--sm" onClick={handleExport}><Download size={14} /> Export</button>
              <button className="btn btn--primary btn--sm" onClick={openAdd}><Plus size={14} /> Add Item</button>
              <ColumnPicker columns={INV_COLS} visible={invItemCols.visible} onChange={invItemCols.setVisible} />
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {invItemCols.show("sku")      && <th>SKU</th>}
                  {invItemCols.show("name")     && <th>Name</th>}
                  {invItemCols.show("category") && <th>Category</th>}
                  {invItemCols.show("qty")      && <th>Qty</th>}
                  {invItemCols.show("reorder")  && <th>Reorder Level</th>}
                  {invItemCols.show("unitCost") && <th>Unit Cost</th>}
                  {invItemCols.show("totalVal") && <th>Total Value</th>}
                  {invItemCols.show("location") && <th>Location</th>}
                  {invItemCols.show("status")   && <th>Status</th>}
                  {invItemCols.show("actions")  && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    {invItemCols.show("sku")      && <td className="font-mono text-primary">{item.sku}</td>}
                    {invItemCols.show("name")     && <td className="font-semibold">{item.name}</td>}
                    {invItemCols.show("category") && <td><span className="badge badge--gray">{item.category}</span></td>}
                    {invItemCols.show("qty")      && <td className={item.quantity === 0 ? "text-danger font-semibold" : item.quantity <= item.reorderLevel ? "text-warning font-semibold" : ""}>{item.quantity}</td>}
                    {invItemCols.show("reorder")  && <td>{item.reorderLevel}</td>}
                    {invItemCols.show("unitCost") && <td>${item.unitCost.toLocaleString()}</td>}
                    {invItemCols.show("totalVal") && <td className="font-semibold">${(item.quantity * item.unitCost).toLocaleString()}</td>}
                    {invItemCols.show("location") && <td>{item.location}</td>}
                    {invItemCols.show("status")   && <td><StatusBadge status={item.status} /></td>}
                    {invItemCols.show("actions")  && <td>
                      <button className="link-btn" title="Edit" onClick={() => openEdit(item)}><Pencil size={15} /></button>
                      <button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleDelete(item.id)}><Trash2 size={15} /></button>
                    </td>}
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={10} className="empty-row">No items match the current filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <Modal title={editItem ? "Edit Item" : "Add Inventory Item"} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field span-2">
                <label className="form-label">Item Name</label>
                <input className="form-input" required placeholder="e.g. Industrial Pump A200"
                  value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">SKU</label>
                <input className="form-input" required placeholder="e.g. IPA-200"
                  value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {["Machinery", "Hardware", "Electronics", "Safety", "Consumables", "Raw Materials"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Quantity</label>
                <input className="form-input" type="number" min="0" required placeholder="0"
                  value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Reorder Level</label>
                <input className="form-input" type="number" min="0" required placeholder="0"
                  value={form.reorderLevel} onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Unit Cost ($)</label>
                <input className="form-input" type="number" min="0" step="0.01" required placeholder="0.00"
                  value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Location</label>
                <input className="form-input" required placeholder="e.g. Warehouse A"
                  value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">{editItem ? "Save Changes" : "Add Item"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Inventory;