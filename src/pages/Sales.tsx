import React, { useState, useMemo, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, LineChart, Line, Cell,
} from "recharts";
import { Plus, Search, TrendingUp, Award, Pencil, Trash2 } from "lucide-react";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import ColumnPicker, { useColumnPicker, ColDef } from "../components/ColumnPicker";
import {
  crmOpportunities, salesQuotes, salesForecastData, salesReps, salesPipelineData,
  Opportunity, Quote, QuoteStatus, OpportunityStage,
} from "../data/mockData";
import { todayISO } from "../utils/format";
import { STAGE_COLORS, COLOR_INDIGO, COLOR_SUCCESS, COLOR_WARNING, attainmentColor } from "../constants";

const OPP_COLS: ColDef[] = [
  { key: "name",    label: "Deal Name", required: true },
  { key: "account", label: "Account" },
  { key: "stage",   label: "Stage" },
  { key: "value",   label: "Value" },
  { key: "prob",    label: "Probability" },
  { key: "close",   label: "Close Date" },
  { key: "owner",   label: "Owner" },
  { key: "actions", label: "Actions", required: true },
];

const QUOTE_COLS: ColDef[] = [
  { key: "id",      label: "Quote #", required: true },
  { key: "account", label: "Account" },
  { key: "contact", label: "Contact" },
  { key: "status",  label: "Status" },
  { key: "subtotal",label: "Subtotal" },
  { key: "discount",label: "Discount" },
  { key: "total",   label: "Total" },
  { key: "valid",   label: "Valid Until" },
  { key: "owner",   label: "Owner" },
  { key: "actions", label: "Actions", required: true },
];

const OWNERS: string[] = ["Sarah Kim", "James Carter", "Mike Torres"];
const STAGES: OpportunityStage[] = ["Prospecting", "Qualification", "Needs Analysis", "Value Proposition", "Decision", "Closed Won", "Closed Lost"];
const QUOTE_STATUSES: QuoteStatus[] = ["Draft", "Sent", "Accepted", "Rejected", "Expired"];

const QUOTA_COLOR   = COLOR_INDIGO;
const ACTUAL_COLOR  = COLOR_SUCCESS;
const PIPELINE_COLOR = COLOR_WARNING;

const tabs = ["Dashboard", "Pipeline", "Quotes", "Forecasting", "Leaderboard"];

const emptyOpp = (): Partial<Opportunity> => ({ name: "", accountId: "", accountName: "", contactId: "", contactName: "", stage: "Prospecting", value: 0, probability: 20, closeDate: "", owner: "Sarah Kim" });
const emptyQuote = (): Partial<Quote> => ({ opportunityId: "", accountName: "", contactName: "", status: "Draft", subtotal: 0, discount: 0, tax: 0, total: 0, validUntil: "", owner: "Sarah Kim" });

const Sales: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const todayStr = useMemo(() => todayISO(), []);

  const [oppList, setOppList] = useState<Opportunity[]>(crmOpportunities);
  const [oppSearch, setOppSearch] = useState("");
  const [oppStageFilter, setOppStageFilter] = useState("All");
  const [oppOwnerFilter, setOppOwnerFilter] = useState("All");
  const [oppModal, setOppModal] = useState(false);
  const [editOpp, setEditOpp] = useState<Opportunity | null>(null);
  const [oppForm, setOppForm] = useState<Partial<Opportunity>>(emptyOpp());
  const oppCols = useColumnPicker(OPP_COLS);

  const [quoteList, setQuoteList] = useState<Quote[]>(salesQuotes);
  const [quoteSearch, setQuoteSearch] = useState("");
  const [quoteStatusFilter, setQuoteStatusFilter] = useState("All");
  const [quoteModal, setQuoteModal] = useState(false);
  const [editQuote, setEditQuote] = useState<Quote | null>(null);
  const [quoteForm, setQuoteForm] = useState<Partial<Quote>>(emptyQuote());
  const quoteCols = useColumnPicker(QUOTE_COLS);

  //  KPIs
  const closedWon = useMemo(() => oppList.filter(o => o.stage === "Closed Won"), [oppList]);
  const closedWonValue = useMemo(() => closedWon.reduce((s, o) => s + o.value, 0), [closedWon]);
  const openPipelineValue = useMemo(() => oppList.filter(o => o.stage !== "Closed Won" && o.stage !== "Closed Lost").reduce((s, o) => s + o.value, 0), [oppList]);
  const avgDealSize = useMemo(() => closedWon.length > 0 ? Math.round(closedWonValue / closedWon.length) : 0, [closedWon, closedWonValue]);
  const currentQuota   = useMemo(() => salesForecastData.reduce((s, m) => s + m.quota,  0), []);
  const currentActual  = useMemo(() => salesForecastData.reduce((s, m) => s + m.actual, 0), []);
  const quotaAttainment = useMemo(() => currentQuota > 0 ? Math.round((currentActual / currentQuota) * 100) : 0, [currentActual, currentQuota]);

  //  Pipeline by stage
  const pipelineByStage = useMemo(() => salesPipelineData.map(d => ({ ...d, color: STAGE_COLORS[d.stage as OpportunityStage] ?? "#6366f1" })), []);

  //  Opportunity CRUD
  const openAddOpp  = useCallback(() => { setEditOpp(null); setOppForm(emptyOpp()); setOppModal(true); }, []);
  const openEditOpp = useCallback((o: Opportunity) => { setEditOpp(o); setOppForm({ ...o }); setOppModal(true); }, []);
  const handleOppSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (editOpp) { setOppList(prev => prev.map(o => o.id === editOpp.id ? { ...o, ...oppForm } as Opportunity : o)); }
    else { setOppList(prev => [...prev, { ...oppForm as Opportunity, id: `OPP${String(prev.length + 1).padStart(3, "0")}`, createdAt: todayStr }]); }
    setOppModal(false);
  }, [editOpp, oppForm, todayStr]);
  const handleOppDelete = useCallback((id: string) => setOppList(prev => prev.filter(o => o.id !== id)), []);

  //  Quote CRUD
  const openAddQuote  = useCallback(() => { setEditQuote(null); setQuoteForm(emptyQuote()); setQuoteModal(true); }, []);
  const openEditQuote = useCallback((q: Quote) => { setEditQuote(q); setQuoteForm({ ...q }); setQuoteModal(true); }, []);
  const handleQuoteSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const subtotal = Number(quoteForm.subtotal ?? 0);
    const discount = Number(quoteForm.discount ?? 0);
    const tax = Number(quoteForm.tax ?? 0);
    const total = subtotal - discount + tax;
    const merged = { ...quoteForm, subtotal, discount, tax, total };
    if (editQuote) { setQuoteList(prev => prev.map(q => q.id === editQuote.id ? { ...q, ...merged } as Quote : q)); }
    else { setQuoteList(prev => [...prev, { ...merged as Quote, id: `QT${String(prev.length + 1).padStart(3, "0")}`, createdAt: todayStr }]); }
    setQuoteModal(false);
  }, [editQuote, quoteForm, todayStr]);
  const handleQuoteDelete = useCallback((id: string) => setQuoteList(prev => prev.filter(q => q.id !== id)), []);

  //  Filtered
  const filteredOpps = useMemo(() => oppList.filter(o => {
    const q = oppSearch.toLowerCase();
    return (oppStageFilter === "All" || o.stage === oppStageFilter) && (oppOwnerFilter === "All" || o.owner === oppOwnerFilter) && (o.name.toLowerCase().includes(q) || o.accountName.toLowerCase().includes(q));
  }), [oppList, oppSearch, oppStageFilter, oppOwnerFilter]);

  const filteredQuotes = useMemo(() => quoteList.filter(q => {
    const s = quoteSearch.toLowerCase();
    return (quoteStatusFilter === "All" || q.status === quoteStatusFilter) && (q.accountName.toLowerCase().includes(s) || q.id.toLowerCase().includes(s));
  }), [quoteList, quoteSearch, quoteStatusFilter]);

  return (
    <div className="page-content">
      <Topbar title="Sales" subtitle="Sales Force Automation & Revenue Management" />
      <div className="summary-cards">
        <div className="summary-card" style={{ borderTop: "4px solid #10b981" }}><div className="summary-label">Revenue Closed</div><div className="summary-value" style={{ color: "#10b981" }}>${(closedWonValue / 1000).toFixed(0)}K</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #f59e0b" }}><div className="summary-label">Open Pipeline</div><div className="summary-value" style={{ color: "#f59e0b" }}>${(openPipelineValue / 1000).toFixed(0)}K</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #6366f1" }}><div className="summary-label">Quota Attainment</div><div className="summary-value" style={{ color: quotaAttainment >= 100 ? "#10b981" : quotaAttainment >= 70 ? "#f59e0b" : "#ef4444" }}>{quotaAttainment}%</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #0ea5e9" }}><div className="summary-label">Deals Won</div><div className="summary-value" style={{ color: "#0ea5e9" }}>{closedWon.length}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #8b5cf6" }}><div className="summary-label">Avg Deal Size</div><div className="summary-value" style={{ color: "#8b5cf6" }}>${avgDealSize.toLocaleString()}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #ec4899" }}><div className="summary-label">Active Quotes</div><div className="summary-value" style={{ color: "#ec4899" }}>{quoteList.filter(q => q.status === "Sent" || q.status === "Draft").length}</div></div>
      </div>
      <div className="tab-bar">
        {tabs.map((t, i) => <button key={t} className={`tab-btn ${activeTab === i ? "tab-btn--active" : ""}`} onClick={() => setActiveTab(i)}>{t}</button>)}
      </div>

      {activeTab === 0 && (
        <div>
          <div className="charts-row">
            <div className="card chart-card chart-card--lg">
              <h2 className="card-title">Revenue  Quota vs. Actual vs. Pipeline</h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={salesForecastData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="quota" name="Quota" fill={QUOTA_COLOR} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="actual" name="Actual" fill={ACTUAL_COLOR} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="pipeline" name="Pipeline" fill={PIPELINE_COLOR} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card chart-card">
              <h2 className="card-title">Pipeline Distribution</h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={pipelineByStage} layout="vertical" margin={{ top: 10, right: 20, left: 60, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="stage" tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                  <Bar dataKey="value" name="Value">{pipelineByStage.map((e, i) => <Cell key={i} fill={e.color} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="card" style={{ marginTop: 0 }}>
            <h2 className="card-title">Sales Rep Performance</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Rep</th><th>Territory</th><th>Quota</th><th>Closed</th><th>Attainment</th><th>Open Pipeline</th><th>Won / Lost</th><th>Avg Deal Size</th></tr></thead>
                <tbody>
                  {salesReps.map(rep => {
                    const att = Math.round((rep.actualClosed / rep.quota) * 100);
                    return (
                      <tr key={rep.id}>
                        <td className="font-semibold">{rep.name}</td>
                        <td>{rep.territory}</td>
                        <td>${rep.quota.toLocaleString()}</td>
                        <td className="font-semibold">${rep.actualClosed.toLocaleString()}</td>
                        <td>
                          <div className="crm-prob-bar">
                            <div className="crm-prob-fill" style={{ width: `${Math.min(att, 100)}%`, background: attainmentColor(att) }} />
                            <span>{att}%</span>
                          </div>
                        </td>
                        <td>${rep.openPipeline.toLocaleString()}</td>
                        <td><span style={{ color: "#10b981" }}>{rep.dealsWon}W</span> / <span style={{ color: "#ef4444" }}>{rep.dealsLost}L</span></td>
                        <td>${rep.avgDealSize.toLocaleString()}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Pipeline ({filteredOpps.length} deals)</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14} /><input type="text" placeholder="Search deals..." value={oppSearch} onChange={e => setOppSearch(e.target.value)} /></div>
              <ColumnPicker columns={OPP_COLS} visible={oppCols.visible} onChange={oppCols.setVisible} />
              <select className="select-sm" value={oppStageFilter} onChange={e => setOppStageFilter(e.target.value)}>{["All", ...STAGES].map(s => <option key={s}>{s}</option>)}</select>
              <select className="select-sm" value={oppOwnerFilter} onChange={e => setOppOwnerFilter(e.target.value)}>{["All", ...OWNERS].map(o => <option key={o}>{o}</option>)}</select>
              <button className="btn btn--primary btn--sm" onClick={openAddOpp}><Plus size={14} /> New Deal</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                {oppCols.show("name")    && <th>Deal Name</th>}
                {oppCols.show("account") && <th>Account</th>}
                {oppCols.show("stage")   && <th>Stage</th>}
                {oppCols.show("value")   && <th>Value</th>}
                {oppCols.show("prob")    && <th>Probability</th>}
                {oppCols.show("close")   && <th>Close Date</th>}
                {oppCols.show("owner")   && <th>Owner</th>}
                {oppCols.show("actions") && <th>Actions</th>}
              </tr></thead>
              <tbody>
                {filteredOpps.map(opp => (
                  <tr key={opp.id}>
                    {oppCols.show("name")    && <td className="font-semibold">{opp.name}</td>}
                    {oppCols.show("account") && <td>{opp.accountName}</td>}
                    {oppCols.show("stage")   && <td><span className="crm-stage-badge" style={{ background: STAGE_COLORS[opp.stage] + "22", color: STAGE_COLORS[opp.stage] }}>{opp.stage}</span></td>}
                    {oppCols.show("value")   && <td className="font-semibold">${opp.value.toLocaleString()}</td>}
                    {oppCols.show("prob")    && <td><div className="crm-prob-bar"><div className="crm-prob-fill" style={{ width: `${opp.probability}%`, background: opp.probability >= 70 ? "#10b981" : opp.probability >= 40 ? "#f59e0b" : "#94a3b8" }} /><span>{opp.probability}%</span></div></td>}
                    {oppCols.show("close")   && <td>{opp.closeDate}</td>}
                    {oppCols.show("owner")   && <td>{opp.owner}</td>}
                    {oppCols.show("actions") && <td><button className="link-btn" title="Edit" onClick={() => openEditOpp(opp)}><Pencil size={15} /></button><button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleOppDelete(opp.id)}><Trash2 size={15} /></button></td>}
                  </tr>
                ))}
                {filteredOpps.length === 0 && <tr><td colSpan={8} className="empty-row">No deals match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 2 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Quotes & Orders ({filteredQuotes.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14} /><input type="text" placeholder="Search quotes..." value={quoteSearch} onChange={e => setQuoteSearch(e.target.value)} /></div>
              <ColumnPicker columns={QUOTE_COLS} visible={quoteCols.visible} onChange={quoteCols.setVisible} />
              <select className="select-sm" value={quoteStatusFilter} onChange={e => setQuoteStatusFilter(e.target.value)}>{["All", ...QUOTE_STATUSES].map(s => <option key={s}>{s}</option>)}</select>
              <button className="btn btn--primary btn--sm" onClick={openAddQuote}><Plus size={14} /> New Quote</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                {quoteCols.show("id")       && <th>Quote #</th>}
                {quoteCols.show("account")  && <th>Account</th>}
                {quoteCols.show("contact")  && <th>Contact</th>}
                {quoteCols.show("status")   && <th>Status</th>}
                {quoteCols.show("subtotal") && <th>Subtotal</th>}
                {quoteCols.show("discount") && <th>Discount</th>}
                {quoteCols.show("total")    && <th>Total</th>}
                {quoteCols.show("valid")    && <th>Valid Until</th>}
                {quoteCols.show("owner")    && <th>Owner</th>}
                {quoteCols.show("actions")  && <th>Actions</th>}
              </tr></thead>
              <tbody>
                {filteredQuotes.map(q => (
                  <tr key={q.id}>
                    {quoteCols.show("id")       && <td className="font-mono text-sm">{q.id}</td>}
                    {quoteCols.show("account")  && <td className="font-semibold">{q.accountName}</td>}
                    {quoteCols.show("contact")  && <td>{q.contactName}</td>}
                    {quoteCols.show("status")   && <td><StatusBadge status={q.status} /></td>}
                    {quoteCols.show("subtotal") && <td>${q.subtotal.toLocaleString()}</td>}
                    {quoteCols.show("discount") && <td className="text-green">{q.discount > 0 ? `-$${q.discount.toLocaleString()}` : ""}</td>}
                    {quoteCols.show("total")    && <td className="font-semibold">${q.total.toLocaleString()}</td>}
                    {quoteCols.show("valid")    && <td>{q.validUntil}</td>}
                    {quoteCols.show("owner")    && <td>{q.owner}</td>}
                    {quoteCols.show("actions")  && <td><button className="link-btn" title="Edit" onClick={() => openEditQuote(q)}><Pencil size={15} /></button><button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleQuoteDelete(q.id)}><Trash2 size={15} /></button></td>}
                  </tr>
                ))}
                {filteredQuotes.length === 0 && <tr><td colSpan={10} className="empty-row">No quotes match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 3 && (
        <div>
          <div className="card">
            <h2 className="card-title">Revenue Forecast  YTD</h2>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={salesForecastData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => `$${Number(v).toLocaleString()}`} />
                <Legend />
                <Line type="monotone" dataKey="quota" name="Quota" stroke={QUOTA_COLOR} strokeWidth={2} strokeDasharray="6 3" dot={{ r: 4 }} />
                <Line type="monotone" dataKey="actual" name="Actual" stroke={ACTUAL_COLOR} strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="pipeline" name="Pipeline" stroke={PIPELINE_COLOR} strokeWidth={2} strokeDasharray="4 2" dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="card" style={{ marginTop: 0 }}>
            <h2 className="card-title">Monthly Breakdown</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Month</th><th>Quota</th><th>Actual</th><th>Pipeline</th><th>Attainment</th><th>Variance</th></tr></thead>
                <tbody>
                  {salesForecastData.map(m => {
                    const att = m.quota > 0 ? Math.round((m.actual / m.quota) * 100) : 0;
                    const variance = m.actual - m.quota;
                    return (
                      <tr key={m.month}>
                        <td className="font-semibold">{m.month}</td>
                        <td>${m.quota.toLocaleString()}</td>
                        <td>${m.actual.toLocaleString()}</td>
                        <td>${m.pipeline.toLocaleString()}</td>
                        <td><div className="crm-prob-bar"><div className="crm-prob-fill" style={{ width: `${Math.min(att, 100)}%`, background: att >= 90 ? "#10b981" : att >= 70 ? "#f59e0b" : att === 0 ? "#e2e8f0" : "#ef4444" }} /><span>{att > 0 ? `${att}%` : ""}</span></div></td>
                        <td style={{ color: variance >= 0 ? "#10b981" : "#ef4444", fontWeight: 600 }}>{variance >= 0 ? "+" : ""}${variance !== 0 && m.actual > 0 ? variance.toLocaleString() : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 4 && (
        <div>
          <h2 className="section-title" style={{ padding: "0 0 12px" }}>Sales Leaderboard</h2>
          <div className="sales-leaderboard">
            {salesReps
              .slice()
              .sort((a, b) => b.actualClosed - a.actualClosed)
              .map((rep, idx) => {
                const att = Math.round((rep.actualClosed / rep.quota) * 100);
                const medals = ["", "", ""];
                return (
                  <div key={rep.id} className="sales-lb-card">
                    <div className="sales-lb-rank">{medals[idx] ?? `#${idx + 1}`}</div>
                    <div className="sales-lb-info">
                      <div className="sales-lb-name">{rep.name}</div>
                      <div className="sales-lb-territory">{rep.territory}</div>
                    </div>
                    <div className="sales-lb-stats">
                      <div className="sales-lb-stat"><span className="sales-lb-label">Closed</span><span className="sales-lb-val" style={{ color: "#10b981" }}>${rep.actualClosed.toLocaleString()}</span></div>
                      <div className="sales-lb-stat"><span className="sales-lb-label">Quota</span><span className="sales-lb-val">${rep.quota.toLocaleString()}</span></div>
                      <div className="sales-lb-stat"><span className="sales-lb-label">Attainment</span><span className="sales-lb-val" style={{ color: attainmentColor(att) }}>{att}%</span></div>
                      <div className="sales-lb-stat"><span className="sales-lb-label">Won / Lost</span><span className="sales-lb-val"><span style={{ color: "#10b981" }}>{rep.dealsWon}W</span> / <span style={{ color: "#ef4444" }}>{rep.dealsLost}L</span></span></div>
                    </div>
                      <div className="sales-lb-bar-wrap">
                      <div className="sales-lb-bar" style={{ width: `${Math.min(att, 100)}%`, background: attainmentColor(att) }} />
                    </div>
                  </div>
                );
              })}
          </div>
          <div className="card" style={{ marginTop: 16 }}>
            <h2 className="card-title">Rep Performance Detail</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Rank</th><th>Rep</th><th>Territory</th><th>Revenue Closed</th><th>Quota</th><th>Attainment</th><th>Pipeline</th><th>Avg Deal Size</th><th>W/L</th></tr></thead>
                <tbody>
                  {salesReps.slice().sort((a, b) => b.actualClosed - a.actualClosed).map((rep, idx) => {
                    const att = Math.round((rep.actualClosed / rep.quota) * 100);
                    return (
                      <tr key={rep.id}>
                        <td className="font-semibold">#{idx + 1}</td>
                        <td><div className="crm-name-cell"><Award size={14} className="crm-icon" /><span className="font-semibold">{rep.name}</span></div></td>
                        <td>{rep.territory}</td>
                        <td className="font-semibold" style={{ color: "#10b981" }}>${rep.actualClosed.toLocaleString()}</td>
                        <td>${rep.quota.toLocaleString()}</td>
                        <td><div className="crm-prob-bar"><div className="crm-prob-fill" style={{ width: `${Math.min(att, 100)}%`, background: attainmentColor(att) }} /><span>{att}%</span></div></td>
                        <td>${rep.openPipeline.toLocaleString()}</td>
                        <td>${rep.avgDealSize.toLocaleString()}</td>
                        <td><span style={{ color: "#10b981" }}>{rep.dealsWon}W</span> / <span style={{ color: "#ef4444" }}>{rep.dealsLost}L</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {oppModal && (
        <Modal title={editOpp ? "Edit Deal" : "New Deal"} onClose={() => setOppModal(false)}>
          <form onSubmit={handleOppSubmit}>
            <div className="form-grid">
              <div className="form-field span-2"><label className="form-label">Deal Name</label><input className="form-input" required placeholder="e.g. Acme ERP Expansion" value={oppForm.name ?? ""} onChange={e => setOppForm({ ...oppForm, name: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Account Name</label><input className="form-input" required placeholder="Company name" value={oppForm.accountName ?? ""} onChange={e => setOppForm({ ...oppForm, accountName: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Stage</label><select className="form-select" value={oppForm.stage ?? "Prospecting"} onChange={e => setOppForm({ ...oppForm, stage: e.target.value as OpportunityStage })}>{STAGES.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Value ($)</label><input className="form-input" type="number" min="0" required value={oppForm.value ?? 0} onChange={e => setOppForm({ ...oppForm, value: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Probability (%)</label><input className="form-input" type="number" min="0" max="100" value={oppForm.probability ?? 20} onChange={e => setOppForm({ ...oppForm, probability: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Close Date</label><input className="form-input" type="date" required value={oppForm.closeDate ?? ""} onChange={e => setOppForm({ ...oppForm, closeDate: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Owner</label><select className="form-select" value={oppForm.owner ?? "Sarah Kim"} onChange={e => setOppForm({ ...oppForm, owner: e.target.value })}>{OWNERS.map(o => <option key={o}>{o}</option>)}</select></div>
            </div>
            <div className="form-actions"><button type="button" className="btn btn--outline btn--sm" onClick={() => setOppModal(false)}>Cancel</button><button type="submit" className="btn btn--primary btn--sm">{editOpp ? "Save Changes" : "Add Deal"}</button></div>
          </form>
        </Modal>
      )}

      {quoteModal && (
        <Modal title={editQuote ? "Edit Quote" : "New Quote"} onClose={() => setQuoteModal(false)}>
          <form onSubmit={handleQuoteSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Account Name</label><input className="form-input" required placeholder="Company name" value={quoteForm.accountName ?? ""} onChange={e => setQuoteForm({ ...quoteForm, accountName: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Contact Name</label><input className="form-input" placeholder="Contact name" value={quoteForm.contactName ?? ""} onChange={e => setQuoteForm({ ...quoteForm, contactName: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Status</label><select className="form-select" value={quoteForm.status ?? "Draft"} onChange={e => setQuoteForm({ ...quoteForm, status: e.target.value as QuoteStatus })}>{QUOTE_STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Valid Until</label><input className="form-input" type="date" value={quoteForm.validUntil ?? ""} onChange={e => setQuoteForm({ ...quoteForm, validUntil: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Subtotal ($)</label><input className="form-input" type="number" min="0" required value={quoteForm.subtotal ?? 0} onChange={e => setQuoteForm({ ...quoteForm, subtotal: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Discount ($)</label><input className="form-input" type="number" min="0" value={quoteForm.discount ?? 0} onChange={e => setQuoteForm({ ...quoteForm, discount: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Tax ($)</label><input className="form-input" type="number" min="0" value={quoteForm.tax ?? 0} onChange={e => setQuoteForm({ ...quoteForm, tax: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Owner</label><select className="form-select" value={quoteForm.owner ?? "Sarah Kim"} onChange={e => setQuoteForm({ ...quoteForm, owner: e.target.value })}>{OWNERS.map(o => <option key={o}>{o}</option>)}</select></div>
            </div>
            <div className="form-actions"><button type="button" className="btn btn--outline btn--sm" onClick={() => setQuoteModal(false)}>Cancel</button><button type="submit" className="btn btn--primary btn--sm">{editQuote ? "Save Changes" : "Create Quote"}</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Sales;
