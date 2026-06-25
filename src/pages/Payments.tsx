import React, { useState, useMemo, useCallback } from "react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import { payments as initialPayments, paymentsByMethod, paymentsTrend, Payment, PaymentMethod, PaymentStatus } from "../data/mockData";
import { formatCurrency } from "../utils/format";
import { Plus, Download, RefreshCw, CheckCircle, XCircle, Search, Trash2 } from "lucide-react";
import ColumnPicker, { useColumnPicker, ColDef } from "../components/ColumnPicker";

const PAY_COLS: ColDef[] = [
  { key: "id",     label: "Payment ID",  required: true },
  { key: "date",   label: "Date" },
  { key: "payer",  label: "Payer" },
  { key: "desc",   label: "Description" },
  { key: "method", label: "Method" },
  { key: "amount", label: "Amount" },
  { key: "ref",    label: "Reference" },
  { key: "status", label: "Status" },
  { key: "actions",label: "Actions",     required: true },
];

const METHOD_COLORS: Record<string, string> = {
  "ACH Transfer": "#6366f1",
  "Wire Transfer": "#06b6d4",
  "Credit Card": "#10b981",
  "Check": "#f59e0b",
  "Digital Wallet": "#8b5cf6",
};

const METHODS: PaymentMethod[] = ["ACH Transfer", "Wire Transfer", "Credit Card", "Check", "Digital Wallet"];
const tabs = ["Transactions", "Analytics"];
const blank = { payer: "", description: "", amount: "", method: "ACH Transfer" as PaymentMethod, date: "", status: "Completed" as PaymentStatus };

const Payments: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const payCols = useColumnPicker(PAY_COLS);
  const [paymentList, setPaymentList] = useState<Payment[]>(initialPayments);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(blank);

  const statuses = ["All", "Completed", "Pending", "Failed", "Refunded"];

  const filteredPayments = useMemo(() => paymentList.filter((p) => {
    const matchSearch =
      search === "" ||
      p.payer.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || p.status === statusFilter;
    return matchSearch && matchStatus;
  }), [paymentList, search, statusFilter]);

  const totalReceived = useMemo(() => paymentList.filter((p) => p.status === "Completed").reduce((sum, p) => sum + p.amount, 0), [paymentList]);
  const totalPending  = useMemo(() => paymentList.filter((p) => p.status === "Pending").reduce((sum, p) => sum + p.amount, 0), [paymentList]);
  const totalFailed   = useMemo(() => paymentList.filter((p) => p.status === "Failed").reduce((sum, p) => sum + p.amount, 0), [paymentList]);
  const totalRefunded = useMemo(() => paymentList.filter((p) => p.status === "Refunded").reduce((sum, p) => sum + p.amount, 0), [paymentList]);

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const newPay: Payment = {
      id: `PAY-${5000 + paymentList.length + 1}`,
      date: form.date,
      payer: form.payer,
      description: form.description,
      amount: parseFloat(form.amount) || 0,
      method: form.method,
      status: form.status,
      reference: `${form.method.replace(/\s/g, "").slice(0, 3).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`,
    };
    setPaymentList([newPay, ...paymentList]);
    setForm(blank);
    setShowModal(false);
  };

  const handleDelete = (id: string) => setPaymentList(paymentList.filter((p) => p.id !== id));

  const handleExport = () => {
    const rows = [["ID", "Date", "Payer", "Description", "Method", "Amount", "Status"], ...filteredPayments.map((p) => [p.id, p.date, p.payer, p.description, p.method, p.amount, p.status])];
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "payments.csv"; a.click();
  };

  return (
    <div className="page">
      <Topbar title="Payments" subtitle="Process, track, and reconcile all payment transactions" />
      <div className="page-content">
        {/* Summary */}
        <div className="summary-cards">
          <div className="summary-card" style={{ borderTop: "4px solid #10b981" }}>
            <div className="summary-label">Received</div>
            <div className="summary-value" style={{ color: "#10b981" }}>
              <CheckCircle size={16} style={{ display: "inline", marginRight: 4 }} />
              ${totalReceived.toLocaleString()}
            </div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #f59e0b" }}>
            <div className="summary-label">Pending</div>
            <div className="summary-value" style={{ color: "#f59e0b" }}>
              <RefreshCw size={16} style={{ display: "inline", marginRight: 4 }} />
              ${totalPending.toLocaleString()}
            </div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #ef4444" }}>
            <div className="summary-label">Failed</div>
            <div className="summary-value" style={{ color: "#ef4444" }}>
              <XCircle size={16} style={{ display: "inline", marginRight: 4 }} />
              ${totalFailed.toLocaleString()}
            </div>
          </div>
          <div className="summary-card" style={{ borderTop: "4px solid #8b5cf6" }}>
            <div className="summary-label">Refunded</div>
            <div className="summary-value" style={{ color: "#8b5cf6" }}>${totalRefunded.toLocaleString()}</div>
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

        {/* Transactions */}
        {activeTab === 0 && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Payment Transactions ({filteredPayments.length})</h2>
              <div className="card-actions">
                <div className="search-inline">
                  <Search size={14} />
                  <input type="text" placeholder="Search payer, ID or description..." value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
                <select className="select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  {statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
                <button className="btn btn--outline btn--sm" onClick={handleExport}><Download size={14} /> Export</button>
                <button className="btn btn--primary btn--sm" onClick={() => setShowModal(true)}><Plus size={14} /> Record Payment</button>
                <ColumnPicker columns={PAY_COLS} visible={payCols.visible} onChange={payCols.setVisible} />
              </div>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    {payCols.show("id")     && <th>Payment ID</th>}
                    {payCols.show("date")   && <th>Date</th>}
                    {payCols.show("payer")  && <th>Payer</th>}
                    {payCols.show("desc")   && <th>Description</th>}
                    {payCols.show("method") && <th>Method</th>}
                    {payCols.show("amount") && <th>Amount</th>}
                    {payCols.show("ref")    && <th>Reference</th>}
                    {payCols.show("status") && <th>Status</th>}
                    {payCols.show("actions")&& <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((pay) => (
                    <tr key={pay.id}>
                      {payCols.show("id")     && <td className="font-mono text-primary">{pay.id}</td>}
                      {payCols.show("date")   && <td>{pay.date}</td>}
                      {payCols.show("payer")  && <td className="font-semibold">{pay.payer}</td>}
                      {payCols.show("desc")   && <td>{pay.description}</td>}
                      {payCols.show("method") && <td><span className="method-badge" style={{ backgroundColor: METHOD_COLORS[pay.method] + "22", color: METHOD_COLORS[pay.method] }}>{pay.method}</span></td>}
                      {payCols.show("amount") && <td className="font-semibold">${pay.amount.toLocaleString()}</td>}
                      {payCols.show("ref")    && <td className="font-mono text-muted">{pay.reference}</td>}
                      {payCols.show("status") && <td><StatusBadge status={pay.status} /></td>}
                      {payCols.show("actions")&& <td><button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleDelete(pay.id)}><Trash2 size={15} /></button></td>}
                    </tr>
                  ))}
                  {filteredPayments.length === 0 && (
                    <tr><td colSpan={9} className="empty-row">No payments match the filter.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Analytics */}
        {activeTab === 1 && (
          <div className="charts-row">
            <div className="card chart-card chart-card--lg">
              <h2 className="card-title">Weekly Payments Received vs Outstanding</h2>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={paymentsTrend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                  <Legend />
                  <Line type="monotone" dataKey="received" name="Received" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="outstanding" name="Outstanding" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="card chart-card">
              <h2 className="card-title">Volume by Payment Method</h2>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={paymentsByMethod}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={100}
                    dataKey="total"
                    nameKey="method"
                    paddingAngle={3}
                  >
                    {paymentsByMethod.map((entry) => (
                      <Cell key={entry.method} fill={METHOD_COLORS[entry.method]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <Modal title="Record Payment" onClose={() => setShowModal(false)}>
          <form onSubmit={handleAddPayment}>
            <div className="form-grid">
              <div className="form-field span-2">
                <label className="form-label">Payer / Company</label>
                <input className="form-input" required placeholder="e.g. Acme Corp"
                  value={form.payer} onChange={(e) => setForm({ ...form, payer: e.target.value })} />
              </div>
              <div className="form-field span-2">
                <label className="form-label">Description</label>
                <input className="form-input" required placeholder="e.g. INV-1001 Payment"
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Amount ($)</label>
                <input className="form-input" type="number" min="0" step="0.01" required placeholder="0.00"
                  value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Date</label>
                <input className="form-input" type="date" required
                  value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="form-field">
                <label className="form-label">Payment Method</label>
                <select className="form-select" value={form.method}
                  onChange={(e) => setForm({ ...form, method: e.target.value as PaymentMethod })}>
                  {METHODS.map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Status</label>
                <select className="form-select" value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as PaymentStatus })}>
                  <option>Completed</option>
                  <option>Pending</option>
                  <option>Failed</option>
                  <option>Refunded</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">Record Payment</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Payments;
