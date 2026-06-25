import React, { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import {
  Plus, Search, Mail, Phone, Building2, User, Calendar,
  CheckCircle2, AlertCircle, Clock, XCircle, Pencil, Trash2,
} from "lucide-react";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import ColumnPicker, { useColumnPicker, ColDef } from "../components/ColumnPicker";
import {
  crmAccounts, crmContacts, crmOpportunities, crmActivities, supportCases,
  CrmAccount, CrmContact, Opportunity, CrmActivity, SupportCase,
  OpportunityStage, ActivityType, ActivityOutcome, CaseStatus, CasePriority,
} from "../data/mockData";

const ACCOUNT_COLS: ColDef[] = [
  { key: "name",     label: "Account Name", required: true },
  { key: "industry", label: "Industry" },
  { key: "type",     label: "Type" },
  { key: "employees",label: "Employees" },
  { key: "revenue",  label: "Annual Revenue" },
  { key: "country",  label: "Country" },
  { key: "owner",    label: "Owner" },
  { key: "status",   label: "Status" },
  { key: "actions",  label: "Actions", required: true },
];
const CONTACT_COLS: ColDef[] = [
  { key: "name",         label: "Name", required: true },
  { key: "title",        label: "Title" },
  { key: "company",      label: "Company" },
  { key: "email",        label: "Email" },
  { key: "phone",        label: "Phone" },
  { key: "owner",        label: "Owner" },
  { key: "lastActivity", label: "Last Activity" },
  { key: "status",       label: "Status" },
  { key: "actions",      label: "Actions", required: true },
];
const OPP_COLS: ColDef[] = [
  { key: "name",    label: "Opportunity", required: true },
  { key: "account", label: "Account" },
  { key: "contact", label: "Contact" },
  { key: "stage",   label: "Stage" },
  { key: "value",   label: "Value" },
  { key: "prob",    label: "Probability" },
  { key: "close",   label: "Close Date" },
  { key: "owner",   label: "Owner" },
  { key: "actions", label: "Actions", required: true },
];
const ACTIVITY_COLS: ColDef[] = [
  { key: "type",    label: "Type", required: true },
  { key: "subject", label: "Subject", required: true },
  { key: "contact", label: "Contact" },
  { key: "account", label: "Account" },
  { key: "date",    label: "Date" },
  { key: "owner",   label: "Owner" },
  { key: "outcome", label: "Outcome" },
  { key: "actions", label: "Actions", required: true },
];
const CASE_COLS: ColDef[] = [
  { key: "id",       label: "Case #", required: true },
  { key: "subject",  label: "Subject", required: true },
  { key: "account",  label: "Account" },
  { key: "contact",  label: "Contact" },
  { key: "priority", label: "Priority" },
  { key: "status",   label: "Status" },
  { key: "assigned", label: "Assigned To" },
  { key: "created",  label: "Created" },
  { key: "actions",  label: "Actions", required: true },
];

const OWNERS = ["Sarah Kim", "James Carter", "Mike Torres"];
const STAGES: OpportunityStage[] = ["Prospecting", "Qualification", "Needs Analysis", "Value Proposition", "Decision", "Closed Won", "Closed Lost"];
const ACTIVITY_TYPES: ActivityType[] = ["Call", "Email", "Meeting", "Task", "Demo"];
const ACTIVITY_OUTCOMES: ActivityOutcome[] = ["Completed", "Scheduled", "No Answer", "Left Voicemail", "Cancelled"];
const CASE_STATUSES: CaseStatus[] = ["Open", "In Progress", "Pending Customer", "Resolved", "Closed"];
const CASE_PRIORITIES: CasePriority[] = ["Low", "Medium", "High", "Critical"];
const ACC_TYPES = ["Prospect", "Customer", "Partner", "Vendor"] as const;
const INDUSTRIES = ["Technology", "Manufacturing", "Retail", "Financial Services", "Logistics", "Consulting", "Healthcare", "Education", "Other"];
const STAGE_COLORS: Record<string, string> = {
  "Prospecting": "#94a3b8", "Qualification": "#60a5fa", "Needs Analysis": "#a78bfa",
  "Value Proposition": "#f59e0b", "Decision": "#fb923c", "Closed Won": "#34d399", "Closed Lost": "#f87171",
};

const ActivityTypeBadge: React.FC<{ type: ActivityType }> = ({ type }) => {
  const colors: Record<ActivityType, string> = { Call: "#6366f1", Email: "#0ea5e9", Meeting: "#10b981", Task: "#f59e0b", Demo: "#8b5cf6" };
  return <span className="crm-type-badge" style={{ background: colors[type] + "22", color: colors[type], border: `1px solid ${colors[type]}44` }}>{type}</span>;
};

const OutcomeBadge: React.FC<{ outcome: ActivityOutcome }> = ({ outcome }) => {
  const icons: Record<ActivityOutcome, React.ReactNode> = {
    "Completed": <CheckCircle2 size={12} />, "Scheduled": <Clock size={12} />,
    "No Answer": <XCircle size={12} />, "Left Voicemail": <AlertCircle size={12} />, "Cancelled": <XCircle size={12} />,
  };
  const colorMap: Record<ActivityOutcome, string> = {
    "Completed": "#10b981", "Scheduled": "#6366f1", "No Answer": "#94a3b8", "Left Voicemail": "#f59e0b", "Cancelled": "#ef4444",
  };
  return <span className="crm-outcome-badge" style={{ color: colorMap[outcome] }}>{icons[outcome]} {outcome}</span>;
};

const CasePriorityBadge: React.FC<{ priority: CasePriority }> = ({ priority }) => {
  const colors: Record<CasePriority, string> = { Low: "#10b981", Medium: "#f59e0b", High: "#ef4444", Critical: "#7c3aed" };
  return <span className="crm-priority-badge" style={{ background: colors[priority] + "18", color: colors[priority], border: `1px solid ${colors[priority]}33` }}>{priority}</span>;
};

const tabs = ["Overview", "Accounts", "Contacts", "Opportunities", "Activities", "Cases"];
const emptyAccount = (): Partial<CrmAccount> => ({ name: "", industry: "Technology", type: "Prospect", employees: 0, annualRevenue: 0, owner: "Sarah Kim", phone: "", website: "", country: "USA", status: "Active" });
const emptyContact = (): Partial<CrmContact> => ({ firstName: "", lastName: "", title: "", company: "", accountId: "", email: "", phone: "", owner: "Sarah Kim", status: "Active" });
const emptyOpportunity = (): Partial<Opportunity> => ({ name: "", accountId: "", accountName: "", contactId: "", contactName: "", stage: "Prospecting", value: 0, probability: 20, closeDate: "", owner: "Sarah Kim" });
const emptyActivity = (): Partial<CrmActivity> => ({ type: "Call", subject: "", contactId: "", contactName: "", accountName: "", owner: "Sarah Kim", date: "", outcome: "Scheduled", notes: "" });
const emptyCase = (): Partial<SupportCase> => ({ subject: "", accountId: "", accountName: "", contactName: "", status: "Open", priority: "Medium", assignedTo: "Sarah Kim", description: "" });

const CRM: React.FC = () => {
  const [activeTab, setActiveTab] = useState(0);
  const todayStr = new Date().toISOString().slice(0, 10);

  const [accountList, setAccountList] = useState<CrmAccount[]>(crmAccounts);
  const [accSearch, setAccSearch] = useState("");
  const [accTypeFilter, setAccTypeFilter] = useState("All");
  const [accModal, setAccModal] = useState(false);
  const [editAccount, setEditAccount] = useState<CrmAccount | null>(null);
  const [accForm, setAccForm] = useState<Partial<CrmAccount>>(emptyAccount());
  const accCols = useColumnPicker(ACCOUNT_COLS);

  const [contactList, setContactList] = useState<CrmContact[]>(crmContacts);
  const [conSearch, setConSearch] = useState("");
  const [conOwnerFilter, setConOwnerFilter] = useState("All");
  const [conModal, setConModal] = useState(false);
  const [editContact, setEditContact] = useState<CrmContact | null>(null);
  const [conForm, setConForm] = useState<Partial<CrmContact>>(emptyContact());
  const conCols = useColumnPicker(CONTACT_COLS);

  const [oppList, setOppList] = useState<Opportunity[]>(crmOpportunities);
  const [oppSearch, setOppSearch] = useState("");
  const [oppStageFilter, setOppStageFilter] = useState("All");
  const [oppOwnerFilter, setOppOwnerFilter] = useState("All");
  const [oppModal, setOppModal] = useState(false);
  const [editOpp, setEditOpp] = useState<Opportunity | null>(null);
  const [oppForm, setOppForm] = useState<Partial<Opportunity>>(emptyOpportunity());
  const oppCols = useColumnPicker(OPP_COLS);

  const [activityList, setActivityList] = useState<CrmActivity[]>(crmActivities);
  const [actSearch, setActSearch] = useState("");
  const [actTypeFilter, setActTypeFilter] = useState("All");
  const [actModal, setActModal] = useState(false);
  const [editActivity, setEditActivity] = useState<CrmActivity | null>(null);
  const [actForm, setActForm] = useState<Partial<CrmActivity>>(emptyActivity());
  const actCols = useColumnPicker(ACTIVITY_COLS);

  const [caseList, setCaseList] = useState<SupportCase[]>(supportCases);
  const [caseSearch, setCaseSearch] = useState("");
  const [caseStatusFilter, setCaseStatusFilter] = useState("All");
  const [casePriorityFilter, setCasePriorityFilter] = useState("All");
  const [caseModal, setCaseModal] = useState(false);
  const [editCase, setEditCase] = useState<SupportCase | null>(null);
  const [caseForm, setCaseForm] = useState<Partial<SupportCase>>(emptyCase());
  const caseCols = useColumnPicker(CASE_COLS);

  const activeAccounts = accountList.filter(a => a.status === "Active").length;
  const openOpps = oppList.filter(o => o.stage !== "Closed Won" && o.stage !== "Closed Lost").length;
  const todayActivities = activityList.filter(a => a.outcome === "Scheduled").length;
  const openCases = caseList.filter(c => c.status === "Open" || c.status === "In Progress").length;
  const totalPipeline = oppList.filter(o => o.stage !== "Closed Won" && o.stage !== "Closed Lost").reduce((s, o) => s + o.value, 0);
  const closedWonValue = oppList.filter(o => o.stage === "Closed Won").reduce((s, o) => s + o.value, 0);

  const pipelineByStage = STAGES.map(stage => ({
    stage, color: STAGE_COLORS[stage],
    count: oppList.filter(o => o.stage === stage).length,
    value: oppList.filter(o => o.stage === stage).reduce((s, o) => s + o.value, 0),
  }));

  const openAddAccount = () => { setEditAccount(null); setAccForm(emptyAccount()); setAccModal(true); };
  const openEditAccount = (a: CrmAccount) => { setEditAccount(a); setAccForm({ ...a }); setAccModal(true); };
  const handleAccSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editAccount) { setAccountList(prev => prev.map(a => a.id === editAccount.id ? { ...a, ...accForm } as CrmAccount : a)); }
    else { setAccountList(prev => [...prev, { ...accForm as CrmAccount, id: `ACC${String(accountList.length + 1).padStart(3, "0")}`, createdAt: todayStr }]); }
    setAccModal(false);
  };
  const handleAccDelete = (id: string) => setAccountList(prev => prev.filter(a => a.id !== id));

  const openAddContact = () => { setEditContact(null); setConForm(emptyContact()); setConModal(true); };
  const openEditContact = (c: CrmContact) => { setEditContact(c); setConForm({ ...c }); setConModal(true); };
  const handleConSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const acc = accountList.find(a => a.id === conForm.accountId);
    const company = acc ? acc.name : conForm.company ?? "";
    if (editContact) { setContactList(prev => prev.map(c => c.id === editContact.id ? { ...c, ...conForm, company } as CrmContact : c)); }
    else { setContactList(prev => [...prev, { ...conForm as CrmContact, company, id: `CON${String(contactList.length + 1).padStart(3, "0")}`, lastActivity: todayStr, createdAt: todayStr }]); }
    setConModal(false);
  };
  const handleConDelete = (id: string) => setContactList(prev => prev.filter(c => c.id !== id));

  const openAddOpp = () => { setEditOpp(null); setOppForm(emptyOpportunity()); setOppModal(true); };
  const openEditOpp = (o: Opportunity) => { setEditOpp(o); setOppForm({ ...o }); setOppModal(true); };
  const handleOppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const acc = accountList.find(a => a.id === oppForm.accountId);
    const con = contactList.find(c => c.id === oppForm.contactId);
    const merged = { ...oppForm, accountName: acc ? acc.name : oppForm.accountName ?? "", contactName: con ? `${con.firstName} ${con.lastName}` : oppForm.contactName ?? "" };
    if (editOpp) { setOppList(prev => prev.map(o => o.id === editOpp.id ? { ...o, ...merged } as Opportunity : o)); }
    else { setOppList(prev => [...prev, { ...merged as Opportunity, id: `OPP${String(oppList.length + 1).padStart(3, "0")}`, createdAt: todayStr }]); }
    setOppModal(false);
  };
  const handleOppDelete = (id: string) => setOppList(prev => prev.filter(o => o.id !== id));

  const openAddActivity = () => { setEditActivity(null); setActForm(emptyActivity()); setActModal(true); };
  const openEditActivity = (a: CrmActivity) => { setEditActivity(a); setActForm({ ...a }); setActModal(true); };
  const handleActSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const con = contactList.find(c => c.id === actForm.contactId);
    const merged = { ...actForm, contactName: con ? `${con.firstName} ${con.lastName}` : actForm.contactName ?? "", accountName: con ? con.company : actForm.accountName ?? "" };
    if (editActivity) { setActivityList(prev => prev.map(a => a.id === editActivity.id ? { ...a, ...merged } as CrmActivity : a)); }
    else { setActivityList(prev => [...prev, { ...merged as CrmActivity, id: `ACT${String(activityList.length + 1).padStart(3, "0")}` }]); }
    setActModal(false);
  };
  const handleActDelete = (id: string) => setActivityList(prev => prev.filter(a => a.id !== id));

  const openAddCase = () => { setEditCase(null); setCaseForm(emptyCase()); setCaseModal(true); };
  const openEditCase = (c: SupportCase) => { setEditCase(c); setCaseForm({ ...c }); setCaseModal(true); };
  const handleCaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const acc = accountList.find(a => a.id === caseForm.accountId);
    const merged = { ...caseForm, accountName: acc ? acc.name : caseForm.accountName ?? "" };
    if (editCase) { setCaseList(prev => prev.map(c => c.id === editCase.id ? { ...c, ...merged, updatedAt: todayStr } as SupportCase : c)); }
    else { setCaseList(prev => [...prev, { ...merged as SupportCase, id: `CASE${String(caseList.length + 1).padStart(3, "0")}`, createdAt: todayStr, updatedAt: todayStr }]); }
    setCaseModal(false);
  };
  const handleCaseDelete = (id: string) => setCaseList(prev => prev.filter(c => c.id !== id));

  const filteredAccounts = accountList.filter(a => {
    const q = accSearch.toLowerCase();
    return (accTypeFilter === "All" || a.type === accTypeFilter) && (a.name.toLowerCase().includes(q) || a.industry.toLowerCase().includes(q) || a.country.toLowerCase().includes(q));
  });
  const filteredContacts = contactList.filter(c => {
    const q = conSearch.toLowerCase();
    return (conOwnerFilter === "All" || c.owner === conOwnerFilter) && (`${c.firstName} ${c.lastName}`.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  });
  const filteredOpps = oppList.filter(o => {
    const q = oppSearch.toLowerCase();
    return (oppStageFilter === "All" || o.stage === oppStageFilter) && (oppOwnerFilter === "All" || o.owner === oppOwnerFilter) && (o.name.toLowerCase().includes(q) || o.accountName.toLowerCase().includes(q));
  });
  const filteredActivities = activityList.filter(a => {
    const q = actSearch.toLowerCase();
    return (actTypeFilter === "All" || a.type === actTypeFilter) && (a.subject.toLowerCase().includes(q) || a.contactName.toLowerCase().includes(q) || a.accountName.toLowerCase().includes(q));
  });
  const filteredCases = caseList.filter(c => {
    const q = caseSearch.toLowerCase();
    return (caseStatusFilter === "All" || c.status === caseStatusFilter) && (casePriorityFilter === "All" || c.priority === casePriorityFilter) && (c.subject.toLowerCase().includes(q) || c.accountName.toLowerCase().includes(q));
  });

  return (
    <div className="page-content">
      <Topbar title="CRM" subtitle="Customer Relationship Management" />
      <div className="summary-cards">
        <div className="summary-card" style={{ borderTop: "4px solid #6366f1" }}><div className="summary-label">Active Accounts</div><div className="summary-value" style={{ color: "#6366f1" }}>{activeAccounts}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #0ea5e9" }}><div className="summary-label">Open Opportunities</div><div className="summary-value" style={{ color: "#0ea5e9" }}>{openOpps}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #10b981" }}><div className="summary-label">Closed Won Value</div><div className="summary-value" style={{ color: "#10b981" }}>${(closedWonValue / 1000).toFixed(0)}K</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #f59e0b" }}><div className="summary-label">Pipeline Value</div><div className="summary-value" style={{ color: "#f59e0b" }}>${(totalPipeline / 1000).toFixed(0)}K</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #ef4444" }}><div className="summary-label">Open Cases</div><div className="summary-value" style={{ color: "#ef4444" }}>{openCases}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #8b5cf6" }}><div className="summary-label">Scheduled Activities</div><div className="summary-value" style={{ color: "#8b5cf6" }}>{todayActivities}</div></div>
      </div>
      <div className="tab-bar">
        {tabs.map((t, i) => <button key={t} className={`tab-btn ${activeTab === i ? "tab-btn--active" : ""}`} onClick={() => setActiveTab(i)}>{t}</button>)}
      </div>

      {activeTab === 0 && (
        <div>
          <div className="charts-row">
            <div className="card chart-card chart-card--lg">
              <h2 className="card-title">Pipeline by Stage  Deal Count</h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={pipelineByStage} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Deals">{pipelineByStage.map((e, i) => <Cell key={i} fill={e.color} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card chart-card">
              <h2 className="card-title">Pipeline Value by Stage</h2>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={pipelineByStage} layout="vertical" margin={{ top: 10, right: 20, left: 60, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="stage" tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: any) => `$${Number(v).toLocaleString()}`} />
                  <Bar dataKey="value" name="Value">{pipelineByStage.map((e, i) => <Cell key={i} fill={e.color} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="charts-row" style={{ marginTop: 0 }}>
            <div className="card chart-card">
              <h2 className="card-title">Accounts by Industry</h2>
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={INDUSTRIES.map(ind => ({ name: ind, value: accountList.filter(a => a.industry === ind && a.status === "Active").length })).filter(d => d.value > 0)} cx="50%" cy="50%" outerRadius={85} dataKey="value" label={({ name, value }) => `${name} (${value})`}>
                    {["#6366f1","#0ea5e9","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899","#14b8a6","#f97316"].map((c, i) => <Cell key={i} fill={c} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="card chart-card chart-card--lg">
              <h2 className="card-title">Recent Activities</h2>
              <div className="crm-activity-feed">
                {activityList.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map(act => (
                  <div key={act.id} className="crm-activity-row">
                    <ActivityTypeBadge type={act.type} />
                    <div className="crm-activity-meta"><span className="font-semibold">{act.subject}</span><span className="crm-activity-sub">{act.contactName}  {act.accountName}</span></div>
                    <div className="crm-activity-right"><OutcomeBadge outcome={act.outcome} /><span className="crm-activity-date">{act.date}</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="card" style={{ marginTop: 0 }}>
            <h2 className="card-title">Open Support Cases</h2>
            <div className="crm-case-summary-grid">
              {(["Open", "In Progress", "Pending Customer"] as CaseStatus[]).map(st => {
                const count = caseList.filter(c => c.status === st).length;
                const colors: Record<string, string> = { "Open": "#ef4444", "In Progress": "#f59e0b", "Pending Customer": "#8b5cf6" };
                return <div key={st} className="crm-case-summary-card" style={{ borderLeft: `4px solid ${colors[st]}` }}><div className="crm-case-count" style={{ color: colors[st] }}>{count}</div><div className="crm-case-label">{st}</div></div>;
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Accounts ({filteredAccounts.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14} /><input type="text" placeholder="Search accounts..." value={accSearch} onChange={e => setAccSearch(e.target.value)} /></div>
              <ColumnPicker columns={ACCOUNT_COLS} visible={accCols.visible} onChange={accCols.setVisible} />
              <select className="select-sm" value={accTypeFilter} onChange={e => setAccTypeFilter(e.target.value)}>{["All", ...ACC_TYPES].map(t => <option key={t}>{t}</option>)}</select>
              <button className="btn btn--primary btn--sm" onClick={openAddAccount}><Plus size={14} /> New Account</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                {accCols.show("name")      && <th>Account Name</th>}
                {accCols.show("industry")  && <th>Industry</th>}
                {accCols.show("type")      && <th>Type</th>}
                {accCols.show("employees") && <th>Employees</th>}
                {accCols.show("revenue")   && <th>Annual Revenue</th>}
                {accCols.show("country")   && <th>Country</th>}
                {accCols.show("owner")     && <th>Owner</th>}
                {accCols.show("status")    && <th>Status</th>}
                {accCols.show("actions")   && <th>Actions</th>}
              </tr></thead>
              <tbody>
                {filteredAccounts.map(acc => (
                  <tr key={acc.id}>
                    {accCols.show("name")      && <td><div className="crm-name-cell"><Building2 size={14} className="crm-icon" /><span className="font-semibold">{acc.name}</span></div></td>}
                    {accCols.show("industry")  && <td>{acc.industry}</td>}
                    {accCols.show("type")      && <td><StatusBadge status={acc.type} /></td>}
                    {accCols.show("employees") && <td>{acc.employees.toLocaleString()}</td>}
                    {accCols.show("revenue")   && <td>${(acc.annualRevenue / 1000000).toFixed(1)}M</td>}
                    {accCols.show("country")   && <td>{acc.country}</td>}
                    {accCols.show("owner")     && <td>{acc.owner}</td>}
                    {accCols.show("status")    && <td><StatusBadge status={acc.status} /></td>}
                    {accCols.show("actions")   && <td><button className="link-btn" title="Edit" onClick={() => openEditAccount(acc)}><Pencil size={15} /></button><button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleAccDelete(acc.id)}><Trash2 size={15} /></button></td>}
                  </tr>
                ))}
                {filteredAccounts.length === 0 && <tr><td colSpan={9} className="empty-row">No accounts match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 2 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Contacts ({filteredContacts.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14} /><input type="text" placeholder="Search contacts..." value={conSearch} onChange={e => setConSearch(e.target.value)} /></div>
              <ColumnPicker columns={CONTACT_COLS} visible={conCols.visible} onChange={conCols.setVisible} />
              <select className="select-sm" value={conOwnerFilter} onChange={e => setConOwnerFilter(e.target.value)}>{["All", ...OWNERS].map(o => <option key={o}>{o}</option>)}</select>
              <button className="btn btn--primary btn--sm" onClick={openAddContact}><Plus size={14} /> New Contact</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                {conCols.show("name")         && <th>Name</th>}
                {conCols.show("title")        && <th>Title</th>}
                {conCols.show("company")      && <th>Company</th>}
                {conCols.show("email")        && <th>Email</th>}
                {conCols.show("phone")        && <th>Phone</th>}
                {conCols.show("owner")        && <th>Owner</th>}
                {conCols.show("lastActivity") && <th>Last Activity</th>}
                {conCols.show("status")       && <th>Status</th>}
                {conCols.show("actions")      && <th>Actions</th>}
              </tr></thead>
              <tbody>
                {filteredContacts.map(con => (
                  <tr key={con.id}>
                    {conCols.show("name")         && <td><div className="crm-name-cell"><User size={14} className="crm-icon" /><span className="font-semibold">{con.firstName} {con.lastName}</span></div></td>}
                    {conCols.show("title")        && <td>{con.title}</td>}
                    {conCols.show("company")      && <td>{con.company}</td>}
                    {conCols.show("email")        && <td><a href={`mailto:${con.email}`} className="icon-link" title={con.email}><Mail size={14} /></a> {con.email}</td>}
                    {conCols.show("phone")        && <td><div className="contact-icons"><Phone size={14} /><span className="contact-text">{con.phone}</span></div></td>}
                    {conCols.show("owner")        && <td>{con.owner}</td>}
                    {conCols.show("lastActivity") && <td>{con.lastActivity}</td>}
                    {conCols.show("status")       && <td><StatusBadge status={con.status} /></td>}
                    {conCols.show("actions")      && <td><button className="link-btn" title="Edit" onClick={() => openEditContact(con)}><Pencil size={15} /></button><button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleConDelete(con.id)}><Trash2 size={15} /></button></td>}
                  </tr>
                ))}
                {filteredContacts.length === 0 && <tr><td colSpan={9} className="empty-row">No contacts match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 3 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Opportunities ({filteredOpps.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14} /><input type="text" placeholder="Search opportunities..." value={oppSearch} onChange={e => setOppSearch(e.target.value)} /></div>
              <ColumnPicker columns={OPP_COLS} visible={oppCols.visible} onChange={oppCols.setVisible} />
              <select className="select-sm" value={oppStageFilter} onChange={e => setOppStageFilter(e.target.value)}>{["All", ...STAGES].map(s => <option key={s}>{s}</option>)}</select>
              <select className="select-sm" value={oppOwnerFilter} onChange={e => setOppOwnerFilter(e.target.value)}>{["All", ...OWNERS].map(o => <option key={o}>{o}</option>)}</select>
              <button className="btn btn--primary btn--sm" onClick={openAddOpp}><Plus size={14} /> New Opportunity</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                {oppCols.show("name")    && <th>Opportunity</th>}
                {oppCols.show("account") && <th>Account</th>}
                {oppCols.show("contact") && <th>Contact</th>}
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
                    {oppCols.show("contact") && <td>{opp.contactName}</td>}
                    {oppCols.show("stage")   && <td><span className="crm-stage-badge" style={{ background: STAGE_COLORS[opp.stage] + "22", color: STAGE_COLORS[opp.stage] }}>{opp.stage}</span></td>}
                    {oppCols.show("value")   && <td className="font-semibold">${opp.value.toLocaleString()}</td>}
                    {oppCols.show("prob")    && <td><div className="crm-prob-bar"><div className="crm-prob-fill" style={{ width: `${opp.probability}%`, background: opp.probability >= 70 ? "#10b981" : opp.probability >= 40 ? "#f59e0b" : "#94a3b8" }} /><span>{opp.probability}%</span></div></td>}
                    {oppCols.show("close")   && <td>{opp.closeDate}</td>}
                    {oppCols.show("owner")   && <td>{opp.owner}</td>}
                    {oppCols.show("actions") && <td><button className="link-btn" title="Edit" onClick={() => openEditOpp(opp)}><Pencil size={15} /></button><button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleOppDelete(opp.id)}><Trash2 size={15} /></button></td>}
                  </tr>
                ))}
                {filteredOpps.length === 0 && <tr><td colSpan={9} className="empty-row">No opportunities match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 4 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Activities ({filteredActivities.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14} /><input type="text" placeholder="Search activities..." value={actSearch} onChange={e => setActSearch(e.target.value)} /></div>
              <ColumnPicker columns={ACTIVITY_COLS} visible={actCols.visible} onChange={actCols.setVisible} />
              <select className="select-sm" value={actTypeFilter} onChange={e => setActTypeFilter(e.target.value)}>{["All", ...ACTIVITY_TYPES].map(t => <option key={t}>{t}</option>)}</select>
              <button className="btn btn--primary btn--sm" onClick={openAddActivity}><Plus size={14} /> Log Activity</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                {actCols.show("type")    && <th>Type</th>}
                {actCols.show("subject") && <th>Subject</th>}
                {actCols.show("contact") && <th>Contact</th>}
                {actCols.show("account") && <th>Account</th>}
                {actCols.show("date")    && <th>Date</th>}
                {actCols.show("owner")   && <th>Owner</th>}
                {actCols.show("outcome") && <th>Outcome</th>}
                {actCols.show("actions") && <th>Actions</th>}
              </tr></thead>
              <tbody>
                {filteredActivities.map(act => (
                  <tr key={act.id}>
                    {actCols.show("type")    && <td><ActivityTypeBadge type={act.type} /></td>}
                    {actCols.show("subject") && <td className="font-semibold">{act.subject}</td>}
                    {actCols.show("contact") && <td>{act.contactName}</td>}
                    {actCols.show("account") && <td>{act.accountName}</td>}
                    {actCols.show("date")    && <td><div className="contact-icons"><Calendar size={13} /><span>{act.date}</span></div></td>}
                    {actCols.show("owner")   && <td>{act.owner}</td>}
                    {actCols.show("outcome") && <td><OutcomeBadge outcome={act.outcome} /></td>}
                    {actCols.show("actions") && <td><button className="link-btn" title="Edit" onClick={() => openEditActivity(act)}><Pencil size={15} /></button><button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleActDelete(act.id)}><Trash2 size={15} /></button></td>}
                  </tr>
                ))}
                {filteredActivities.length === 0 && <tr><td colSpan={8} className="empty-row">No activities match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 5 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Support Cases ({filteredCases.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14} /><input type="text" placeholder="Search cases..." value={caseSearch} onChange={e => setCaseSearch(e.target.value)} /></div>
              <ColumnPicker columns={CASE_COLS} visible={caseCols.visible} onChange={caseCols.setVisible} />
              <select className="select-sm" value={casePriorityFilter} onChange={e => setCasePriorityFilter(e.target.value)}>{["All", ...CASE_PRIORITIES].map(p => <option key={p}>{p}</option>)}</select>
              <select className="select-sm" value={caseStatusFilter} onChange={e => setCaseStatusFilter(e.target.value)}>{["All", ...CASE_STATUSES].map(s => <option key={s}>{s}</option>)}</select>
              <button className="btn btn--primary btn--sm" onClick={openAddCase}><Plus size={14} /> New Case</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                {caseCols.show("id")       && <th>Case #</th>}
                {caseCols.show("subject")  && <th>Subject</th>}
                {caseCols.show("account")  && <th>Account</th>}
                {caseCols.show("contact")  && <th>Contact</th>}
                {caseCols.show("priority") && <th>Priority</th>}
                {caseCols.show("status")   && <th>Status</th>}
                {caseCols.show("assigned") && <th>Assigned To</th>}
                {caseCols.show("created")  && <th>Created</th>}
                {caseCols.show("actions")  && <th>Actions</th>}
              </tr></thead>
              <tbody>
                {filteredCases.map(cs => (
                  <tr key={cs.id}>
                    {caseCols.show("id")       && <td className="font-mono text-sm">{cs.id}</td>}
                    {caseCols.show("subject")  && <td className="font-semibold">{cs.subject}</td>}
                    {caseCols.show("account")  && <td>{cs.accountName}</td>}
                    {caseCols.show("contact")  && <td>{cs.contactName}</td>}
                    {caseCols.show("priority") && <td><CasePriorityBadge priority={cs.priority} /></td>}
                    {caseCols.show("status")   && <td><StatusBadge status={cs.status} /></td>}
                    {caseCols.show("assigned") && <td>{cs.assignedTo}</td>}
                    {caseCols.show("created")  && <td>{cs.createdAt}</td>}
                    {caseCols.show("actions")  && <td><button className="link-btn" title="Edit" onClick={() => openEditCase(cs)}><Pencil size={15} /></button><button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleCaseDelete(cs.id)}><Trash2 size={15} /></button></td>}
                  </tr>
                ))}
                {filteredCases.length === 0 && <tr><td colSpan={9} className="empty-row">No cases match.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {accModal && (
        <Modal title={editAccount ? "Edit Account" : "New Account"} onClose={() => setAccModal(false)}>
          <form onSubmit={handleAccSubmit}>
            <div className="form-grid">
              <div className="form-field span-2"><label className="form-label">Account Name</label><input className="form-input" required placeholder="Company name" value={accForm.name ?? ""} onChange={e => setAccForm({ ...accForm, name: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Industry</label><select className="form-select" value={accForm.industry ?? "Technology"} onChange={e => setAccForm({ ...accForm, industry: e.target.value })}>{INDUSTRIES.map(i => <option key={i}>{i}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Type</label><select className="form-select" value={accForm.type ?? "Prospect"} onChange={e => setAccForm({ ...accForm, type: e.target.value as CrmAccount["type"] })}>{ACC_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Phone</label><input className="form-input" placeholder="+1-555-0000" value={accForm.phone ?? ""} onChange={e => setAccForm({ ...accForm, phone: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Website</label><input className="form-input" placeholder="example.com" value={accForm.website ?? ""} onChange={e => setAccForm({ ...accForm, website: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Employees</label><input className="form-input" type="number" min="0" value={accForm.employees ?? 0} onChange={e => setAccForm({ ...accForm, employees: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Annual Revenue ($)</label><input className="form-input" type="number" min="0" value={accForm.annualRevenue ?? 0} onChange={e => setAccForm({ ...accForm, annualRevenue: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Country</label><input className="form-input" placeholder="USA" value={accForm.country ?? ""} onChange={e => setAccForm({ ...accForm, country: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Owner</label><select className="form-select" value={accForm.owner ?? "Sarah Kim"} onChange={e => setAccForm({ ...accForm, owner: e.target.value })}>{OWNERS.map(o => <option key={o}>{o}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Status</label><select className="form-select" value={accForm.status ?? "Active"} onChange={e => setAccForm({ ...accForm, status: e.target.value as CrmAccount["status"] })}>{["Active","Inactive"].map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-actions"><button type="button" className="btn btn--outline btn--sm" onClick={() => setAccModal(false)}>Cancel</button><button type="submit" className="btn btn--primary btn--sm">{editAccount ? "Save Changes" : "Add Account"}</button></div>
          </form>
        </Modal>
      )}

      {conModal && (
        <Modal title={editContact ? "Edit Contact" : "New Contact"} onClose={() => setConModal(false)}>
          <form onSubmit={handleConSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">First Name</label><input className="form-input" required placeholder="First name" value={conForm.firstName ?? ""} onChange={e => setConForm({ ...conForm, firstName: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Last Name</label><input className="form-input" required placeholder="Last name" value={conForm.lastName ?? ""} onChange={e => setConForm({ ...conForm, lastName: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Title / Role</label><input className="form-input" placeholder="e.g. VP of Operations" value={conForm.title ?? ""} onChange={e => setConForm({ ...conForm, title: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Account</label><select className="form-select" value={conForm.accountId ?? ""} onChange={e => setConForm({ ...conForm, accountId: e.target.value })}><option value=""> Select Account </option>{accountList.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Email</label><input className="form-input" type="email" required placeholder="name@company.com" value={conForm.email ?? ""} onChange={e => setConForm({ ...conForm, email: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Phone</label><input className="form-input" placeholder="+1-555-0000" value={conForm.phone ?? ""} onChange={e => setConForm({ ...conForm, phone: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Owner</label><select className="form-select" value={conForm.owner ?? "Sarah Kim"} onChange={e => setConForm({ ...conForm, owner: e.target.value })}>{OWNERS.map(o => <option key={o}>{o}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Status</label><select className="form-select" value={conForm.status ?? "Active"} onChange={e => setConForm({ ...conForm, status: e.target.value as CrmContact["status"] })}>{["Active","Inactive"].map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-actions"><button type="button" className="btn btn--outline btn--sm" onClick={() => setConModal(false)}>Cancel</button><button type="submit" className="btn btn--primary btn--sm">{editContact ? "Save Changes" : "Add Contact"}</button></div>
          </form>
        </Modal>
      )}

      {oppModal && (
        <Modal title={editOpp ? "Edit Opportunity" : "New Opportunity"} onClose={() => setOppModal(false)}>
          <form onSubmit={handleOppSubmit}>
            <div className="form-grid">
              <div className="form-field span-2"><label className="form-label">Opportunity Name</label><input className="form-input" required placeholder="e.g. Acme ERP Expansion" value={oppForm.name ?? ""} onChange={e => setOppForm({ ...oppForm, name: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Account</label><select className="form-select" value={oppForm.accountId ?? ""} onChange={e => setOppForm({ ...oppForm, accountId: e.target.value })}><option value=""> Select Account </option>{accountList.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Contact</label><select className="form-select" value={oppForm.contactId ?? ""} onChange={e => setOppForm({ ...oppForm, contactId: e.target.value })}><option value=""> Select Contact </option>{contactList.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName} ({c.company})</option>)}</select></div>
              <div className="form-field"><label className="form-label">Stage</label><select className="form-select" value={oppForm.stage ?? "Prospecting"} onChange={e => setOppForm({ ...oppForm, stage: e.target.value as OpportunityStage })}>{STAGES.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Value ($)</label><input className="form-input" type="number" min="0" required value={oppForm.value ?? 0} onChange={e => setOppForm({ ...oppForm, value: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Probability (%)</label><input className="form-input" type="number" min="0" max="100" value={oppForm.probability ?? 20} onChange={e => setOppForm({ ...oppForm, probability: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Close Date</label><input className="form-input" type="date" required value={oppForm.closeDate ?? ""} onChange={e => setOppForm({ ...oppForm, closeDate: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Owner</label><select className="form-select" value={oppForm.owner ?? "Sarah Kim"} onChange={e => setOppForm({ ...oppForm, owner: e.target.value })}>{OWNERS.map(o => <option key={o}>{o}</option>)}</select></div>
            </div>
            <div className="form-actions"><button type="button" className="btn btn--outline btn--sm" onClick={() => setOppModal(false)}>Cancel</button><button type="submit" className="btn btn--primary btn--sm">{editOpp ? "Save Changes" : "Add Opportunity"}</button></div>
          </form>
        </Modal>
      )}

      {actModal && (
        <Modal title={editActivity ? "Edit Activity" : "Log Activity"} onClose={() => setActModal(false)}>
          <form onSubmit={handleActSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Activity Type</label><select className="form-select" value={actForm.type ?? "Call"} onChange={e => setActForm({ ...actForm, type: e.target.value as ActivityType })}>{ACTIVITY_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Date</label><input className="form-input" type="date" required value={actForm.date ?? ""} onChange={e => setActForm({ ...actForm, date: e.target.value })} /></div>
              <div className="form-field span-2"><label className="form-label">Subject</label><input className="form-input" required placeholder="Activity subject" value={actForm.subject ?? ""} onChange={e => setActForm({ ...actForm, subject: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Contact</label><select className="form-select" value={actForm.contactId ?? ""} onChange={e => setActForm({ ...actForm, contactId: e.target.value })}><option value=""> Select Contact </option>{contactList.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Owner</label><select className="form-select" value={actForm.owner ?? "Sarah Kim"} onChange={e => setActForm({ ...actForm, owner: e.target.value })}>{OWNERS.map(o => <option key={o}>{o}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Outcome</label><select className="form-select" value={actForm.outcome ?? "Scheduled"} onChange={e => setActForm({ ...actForm, outcome: e.target.value as ActivityOutcome })}>{ACTIVITY_OUTCOMES.map(o => <option key={o}>{o}</option>)}</select></div>
              <div className="form-field span-2"><label className="form-label">Notes</label><textarea className="form-input" rows={3} placeholder="Activity notes..." value={actForm.notes ?? ""} onChange={e => setActForm({ ...actForm, notes: e.target.value })} /></div>
            </div>
            <div className="form-actions"><button type="button" className="btn btn--outline btn--sm" onClick={() => setActModal(false)}>Cancel</button><button type="submit" className="btn btn--primary btn--sm">{editActivity ? "Save Changes" : "Log Activity"}</button></div>
          </form>
        </Modal>
      )}

      {caseModal && (
        <Modal title={editCase ? "Edit Case" : "New Support Case"} onClose={() => setCaseModal(false)}>
          <form onSubmit={handleCaseSubmit}>
            <div className="form-grid">
              <div className="form-field span-2"><label className="form-label">Subject</label><input className="form-input" required placeholder="Case subject" value={caseForm.subject ?? ""} onChange={e => setCaseForm({ ...caseForm, subject: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Account</label><select className="form-select" value={caseForm.accountId ?? ""} onChange={e => setCaseForm({ ...caseForm, accountId: e.target.value })}><option value=""> Select Account </option>{accountList.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Contact Name</label><input className="form-input" placeholder="Contact name" value={caseForm.contactName ?? ""} onChange={e => setCaseForm({ ...caseForm, contactName: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Priority</label><select className="form-select" value={caseForm.priority ?? "Medium"} onChange={e => setCaseForm({ ...caseForm, priority: e.target.value as CasePriority })}>{CASE_PRIORITIES.map(p => <option key={p}>{p}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Status</label><select className="form-select" value={caseForm.status ?? "Open"} onChange={e => setCaseForm({ ...caseForm, status: e.target.value as CaseStatus })}>{CASE_STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Assigned To</label><select className="form-select" value={caseForm.assignedTo ?? "Sarah Kim"} onChange={e => setCaseForm({ ...caseForm, assignedTo: e.target.value })}>{OWNERS.map(o => <option key={o}>{o}</option>)}</select></div>
              <div className="form-field span-2"><label className="form-label">Description</label><textarea className="form-input" rows={3} placeholder="Case description..." value={caseForm.description ?? ""} onChange={e => setCaseForm({ ...caseForm, description: e.target.value })} /></div>
            </div>
            <div className="form-actions"><button type="button" className="btn btn--outline btn--sm" onClick={() => setCaseModal(false)}>Cancel</button><button type="submit" className="btn btn--primary btn--sm">{editCase ? "Save Changes" : "Create Case"}</button></div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default CRM;
