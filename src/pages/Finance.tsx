import React, { useState, useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import Topbar from "../components/Topbar";
import Modal from "../components/Modal";
import {
  invoices as initialInvoices,
  bills as initialBills,
  billCorrections as initialCorrections,
  incomingPayments as initialIncoming,
  outgoingPayments as initialOutgoing,
  journalEntries as initialJournal,
  taxDefinitions as initialTaxes,
  paymentTermDefs,
  skus,
  Invoice, Bill, IncomingPayment, OutgoingPayment, JournalEntry, TaxDefinition,
  InvoiceDocStatus, InvoiceLine, TaxRate, PaymentTerms, CorrectionMode,
} from "../data/mockData";
import {
  Plus, Download, Search, FileText, ArrowDownCircle, ArrowUpCircle,
  CalendarDays, Receipt, Package, Settings2, Edit2, Trash2,
  CheckCircle2, XCircle, Truck, AlertTriangle, ChevronDown, ChevronRight as ChevronRightIcon,
  RotateCcw,
} from "lucide-react";

const DOC_STATUSES: InvoiceDocStatus[] = ["Draft", "To Pay", "Done", "Canceled"];
const TAX_RATES: TaxRate[] = ["None", "5%", "10%", "15%", "20%"];
const PAYMENT_TERMS: PaymentTerms[] = ["Immediate", "Net 15", "Net 30", "Net 60", "Net 90"];
const PARTNERS = ["Acme Corp","TechNova Ltd","GlobalRetail Inc","BlueSky Partners","Sunrise Manufacturing","Vertex Solutions","PinnacleTech","Atlantic Logistics","Nexus Dynamics","Orion Enterprises"];
const VENDORS = ["Industrial Supplies Co","TechParts Global","SafeGear Solutions","MetalWorks Ltd","ElectroPro Inc","ConsumPro Dist","HeavyMach Corp","Office Supplies Ltd"];
const BANK_ACCOUNTS = ["NEXA-MAIN-USD","NEXA-EUR-001","NEXA-CASH-01"];
const today = new Date().toISOString().slice(0, 10);

const STATUS_FLOW: Record<InvoiceDocStatus, InvoiceDocStatus | null> = {
  Draft: "To Pay", "To Pay": "Done", Done: null, Canceled: null,
};
const STATUS_COLORS: Record<string, string> = {
  Draft: "#94a3b8", "To Pay": "#f59e0b", Done: "#10b981", Canceled: "#ef4444",
  Matched: "#10b981", Partial: "#f59e0b", "Not Matched": "#ef4444",
};
const TABS = [
  { id: "invoices",  label: "Invoices",          icon: FileText },
  { id: "bills",     label: "Bills",              icon: Receipt },
  { id: "incoming",  label: "Incoming Payments",  icon: ArrowDownCircle },
  { id: "outgoing",  label: "Outgoing Payments",  icon: ArrowUpCircle },
  { id: "debt",      label: "Debt & Calendar",    icon: CalendarDays },
  { id: "journal",   label: "Journal Entries",    icon: FileText },
  { id: "taxes",     label: "Taxes",              icon: Package },
  { id: "settings",  label: "Settings",           icon: Settings2 },
];

const blankLine = (): Partial<InvoiceLine> => ({ item: "", description: "", qty: 1, price: 0, tax: "None" });
const blankInvoice = (): Partial<Invoice> => ({ type: "Customer Invoice", customer: "", contract: "", date: today, dueDate: "", paymentTerms: "Net 30", status: "Draft", lines: [], subtotal: 0, taxTotal: 0, amount: 0, paid: 0, debt: 0, note: "", shipmentCreated: false });
const blankBill = (): Partial<Bill> => ({ type: "Supplier Bill", vendor: "", contract: "", date: today, dueDate: "", paymentTerms: "Net 30", status: "Draft", lines: [], subtotal: 0, taxTotal: 0, amount: 0, paid: 0, debt: 0, note: "" });
const blankIncoming = (): Partial<IncomingPayment> => ({ type: "Bank", date: today, number: "", amount: 0, partner: "", partnerAccount: "", company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "", base: "", status: "Done", matchStatus: "Not Matched", matchedAmount: 0, matchedDocs: [] });
const blankOutgoing = (): Partial<OutgoingPayment> => ({ type: "Bank", date: today, number: "", amount: 0, partner: "", partnerAccount: "", company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "", base: "", status: "To Pay", matchStatus: "Not Matched", matchedAmount: 0, matchedDocs: [] });

const calcLine = (l: Partial<InvoiceLine>): InvoiceLine => {
  const qty = l.qty ?? 0, price = l.price ?? 0;
  const subtotal = qty * price;
  const taxPct = !l.tax || l.tax === "None" ? 0 : parseFloat(l.tax);
  const taxAmount = Math.round(subtotal * taxPct) / 100;
  return { id: l.id ?? String(Date.now()), item: l.item ?? "", description: l.description ?? "", qty, price, tax: l.tax ?? "None", subtotal, taxAmount, total: subtotal + taxAmount };
};
const calcTotals = (lines: InvoiceLine[]) => ({
  subtotal: lines.reduce((s, l) => s + l.subtotal, 0),
  taxTotal: lines.reduce((s, l) => s + l.taxAmount, 0),
  amount: lines.reduce((s, l) => s + l.total, 0),
});
const fmt = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const StatusPill: React.FC<{ status: string }> = ({ status }) => (
  <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: (STATUS_COLORS[status] ?? "#94a3b8") + "22", color: STATUS_COLORS[status] ?? "#94a3b8", border: `1px solid ${(STATUS_COLORS[status] ?? "#94a3b8")}44` }}>
    {status}
  </span>
);

const Finance: React.FC = () => {
  const [activeTab, setActiveTab] = useState("invoices");

  // Invoices
  const [invoiceList, setInvoiceList] = useState<Invoice[]>(initialInvoices);
  const [invSearch, setInvSearch] = useState("");
  const [invStatusFilter, setInvStatusFilter] = useState("All");
  const [invModal, setInvModal] = useState(false);
  const [editInv, setEditInv] = useState<Invoice | null>(null);
  const [invForm, setInvForm] = useState<Partial<Invoice>>(blankInvoice());
  const [invLines, setInvLines] = useState<(Partial<InvoiceLine> & { skuId?: string })[]>([blankLine()]);
  const [expandedInv, setExpandedInv] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Bills
  const [billList, setBillList] = useState<Bill[]>([...initialBills, ...initialCorrections]);
  const [billSearch, setBillSearch] = useState("");
  const [billStatusFilter, setBillStatusFilter] = useState("All");
  const [billModal, setBillModal] = useState(false);
  const [editBill, setEditBill] = useState<Bill | null>(null);
  const [billForm, setBillForm] = useState<Partial<Bill>>(blankBill());
  const [billLines, setBillLines] = useState<(Partial<InvoiceLine> & { skuId?: string })[]>([blankLine()]);
  const [correctionModal, setCorrectionModal] = useState<Bill | null>(null);
  const [corrMode, setCorrMode] = useState<CorrectionMode>("Replacement");
  const [expandedBill, setExpandedBill] = useState<string | null>(null);

  // Payments
  const [incomingList, setIncomingList] = useState<IncomingPayment[]>(initialIncoming);
  const [outgoingList, setOutgoingList] = useState<OutgoingPayment[]>(initialOutgoing);
  const [incomingModal, setIncomingModal] = useState(false);
  const [outgoingModal, setOutgoingModal] = useState(false);
  const [incomingForm, setIncomingForm] = useState<Partial<IncomingPayment>>(blankIncoming());
  const [outgoingForm, setOutgoingForm] = useState<Partial<OutgoingPayment>>(blankOutgoing());
  const [incomingSearch, setIncomingSearch] = useState("");
  const [outgoingSearch, setOutgoingSearch] = useState("");
  const [incomingFilter, setIncomingFilter] = useState("All");
  const [outgoingFilter, setOutgoingFilter] = useState("All");
  const [matchModal, setMatchModal] = useState<{ payment: IncomingPayment | OutgoingPayment; dir: "in" | "out" } | null>(null);
  const [matchDocId, setMatchDocId] = useState("");
  const [matchAmt, setMatchAmt] = useState("");

  // Journal
  const [journalList, setJournalList] = useState<JournalEntry[]>(initialJournal);
  const [journalModal, setJournalModal] = useState(false);
  const [journalForm, setJournalForm] = useState({ date: today, description: "", account: "Assets", debit: "", credit: "" });

  // Taxes
  const [taxList, setTaxList] = useState<TaxDefinition[]>(initialTaxes);
  const [taxModal, setTaxModal] = useState(false);
  const [editTax, setEditTax] = useState<TaxDefinition | null>(null);
  const [taxForm, setTaxForm] = useState({ name: "", rate: "10", taxType: "Both" as TaxDefinition["taxType"], isActive: true });

  // Debt
  const [debtPartner, setDebtPartner] = useState("All");
  const [calendarMonth, setCalendarMonth] = useState(today.slice(0, 7));

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 4000); };

  //  KPIs 
  const totalInvoiced = invoiceList.reduce((s, i) => s + i.amount, 0);
  const totalPaid = invoiceList.reduce((s, i) => s + i.paid, 0);
  const totalDebt = invoiceList.reduce((s, i) => s + i.debt, 0);
  const totalBillDebt = billList.filter(b => !b.originalBillId).reduce((s, b) => s + b.debt, 0);
  const overdueCount = invoiceList.filter(i => i.debt > 0 && i.dueDate < today && i.status !== "Canceled").length;

  //  Invoice handlers 
  const openAddInv = () => { setEditInv(null); setInvForm(blankInvoice()); setInvLines([blankLine()]); setInvModal(true); };
  const openEditInv = (inv: Invoice) => { setEditInv(inv); setInvForm({ ...inv }); setInvLines(inv.lines.length ? inv.lines : [blankLine()]); setInvModal(true); };

  const handleInvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = invLines.map((l, i) => calcLine({ ...l, id: `L${i + 1}` }));
    const totals = calcTotals(lines);
    if (editInv) {
      setInvoiceList(prev => prev.map(i => i.id === editInv.id ? { ...i, ...invForm, lines, ...totals, debt: Math.max(0, totals.amount - i.paid) } as Invoice : i));
    } else {
      const id = `INV-${1100 + invoiceList.length + 1}`;
      setInvoiceList(prev => [{ ...invForm as Invoice, id, lines, ...totals, paid: 0, debt: totals.amount, shipmentCreated: false }, ...prev]);
    }
    setInvModal(false);
  };

  const advanceInvStatus = (id: string) => setInvoiceList(prev => prev.map(i => {
    if (i.id !== id) return i;
    const next = STATUS_FLOW[i.status];
    return next ? { ...i, status: next } : i;
  }));

  const cancelInv = (id: string) => setInvoiceList(prev => prev.map(i => i.id === id ? { ...i, status: "Canceled" as InvoiceDocStatus } : i));

  const registerInvPayment = (inv: Invoice) => {
    if (inv.debt <= 0) { alert("No outstanding debt."); return; }
    const newPmt: IncomingPayment = {
      id: `IN-${String(incomingList.length + 1).padStart(3, "0")}`,
      type: "Bank", date: today, number: `PMT-IN-${String(incomingList.length + 1).padStart(3, "0")}`,
      amount: inv.debt, partner: inv.customer, partnerAccount: "",
      company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD",
      note: `Payment for ${inv.id}`, base: inv.id,
      status: "Done", matchStatus: "Matched", matchedAmount: inv.debt, matchedDocs: [inv.id],
    };
    setIncomingList(prev => [newPmt, ...prev]);
    setInvoiceList(prev => prev.map(i => i.id === inv.id ? { ...i, paid: i.amount, debt: 0 } : i));
    showToast(`Payment ${newPmt.id} registered and matched with ${inv.id}.`);
  };

  const createShipment = (inv: Invoice) => {
    setInvoiceList(prev => prev.map(i => i.id === inv.id ? { ...i, shipmentCreated: true } : i));
    showToast(`Shipment created from ${inv.id}  ${inv.lines.length} line(s) queued.`);
  };

  const filteredInvoices = useMemo(() => invoiceList.filter(i => {
    const q = invSearch.toLowerCase();
    return (!q || `${i.id} ${i.customer} ${i.contract}`.toLowerCase().includes(q))
      && (invStatusFilter === "All" || i.status === invStatusFilter);
  }), [invoiceList, invSearch, invStatusFilter]);

  //  Bill handlers 
  const openAddBill = () => { setEditBill(null); setBillForm(blankBill()); setBillLines([blankLine()]); setBillModal(true); };
  const openEditBill = (b: Bill) => { setEditBill(b); setBillForm({ ...b }); setBillLines(b.lines.length ? b.lines : [blankLine()]); setBillModal(true); };

  const handleBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = billLines.map((l, i) => calcLine({ ...l, id: `L${i + 1}` }));
    const totals = calcTotals(lines);
    if (editBill) {
      setBillList(prev => prev.map(b => b.id === editBill.id ? { ...b, ...billForm, lines, ...totals, debt: Math.max(0, totals.amount - b.paid) } as Bill : b));
    } else {
      const id = `BILL-${String(billList.filter(b => !b.originalBillId).length + 1).padStart(3, "0")}`;
      setBillList(prev => [{ ...billForm as Bill, id, lines, ...totals, paid: 0, debt: totals.amount }, ...prev]);
    }
    setBillModal(false);
  };

  const advanceBillStatus = (id: string) => setBillList(prev => prev.map(b => {
    if (b.id !== id) return b;
    const next = STATUS_FLOW[b.status];
    return next ? { ...b, status: next } : b;
  }));

  const registerBillPayment = (bill: Bill) => {
    if (bill.debt <= 0) { alert("No outstanding debt."); return; }
    const newPmt: OutgoingPayment = {
      id: `OUT-${String(outgoingList.length + 1).padStart(3, "0")}`,
      type: "Bank", date: today, number: `PMT-OUT-${String(outgoingList.length + 1).padStart(3, "0")}`,
      amount: bill.debt, partner: bill.vendor, partnerAccount: "",
      company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD",
      note: `Payment for ${bill.id}`, base: bill.id,
      status: "Done", matchStatus: "Matched", matchedAmount: bill.debt, matchedDocs: [bill.id],
    };
    setOutgoingList(prev => [newPmt, ...prev]);
    setBillList(prev => prev.map(b => b.id === bill.id ? { ...b, paid: b.amount, debt: 0 } : b));
    showToast(`Outgoing payment ${newPmt.id} registered.`);
  };

  const createCorrection = (bill: Bill) => {
    const idx = billList.filter(b => b.originalBillId === bill.id).length + 1;
    const corrBill: Bill = { ...bill, id: `${bill.id}-C${idx}`, status: "Draft", date: today, originalBillId: bill.id, correctionMode: corrMode, paid: 0, debt: bill.amount, note: `Correction of ${bill.id}` };
    setBillList(prev => [...prev, corrBill]);
    setCorrectionModal(null);
    showToast(`Correction ${corrBill.id} created (${corrMode}).`);
  };

  const filteredBills = useMemo(() => billList.filter(b => {
    const q = billSearch.toLowerCase();
    return (!q || `${b.id} ${b.vendor} ${b.contract}`.toLowerCase().includes(q))
      && (billStatusFilter === "All" || b.status === billStatusFilter);
  }), [billList, billSearch, billStatusFilter]);

  //  Payment handlers 
  const addIncoming = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `IN-${String(incomingList.length + 1).padStart(3, "0")}`;
    setIncomingList(prev => [{ ...incomingForm as IncomingPayment, id, number: id }, ...prev]);
    setIncomingModal(false);
  };
  const addOutgoing = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `OUT-${String(outgoingList.length + 1).padStart(3, "0")}`;
    setOutgoingList(prev => [{ ...outgoingForm as OutgoingPayment, id, number: id }, ...prev]);
    setOutgoingModal(false);
  };

  const openMatchModal = (payment: IncomingPayment | OutgoingPayment, dir: "in" | "out") => {
    setMatchModal({ payment, dir });
    setMatchDocId("");
    setMatchAmt(String(payment.amount - payment.matchedAmount));
  };
  const applyMatch = () => {
    if (!matchModal || !matchDocId || !matchAmt) return;
    const amt = parseFloat(matchAmt);
    if (matchModal.dir === "in") {
      setIncomingList(prev => prev.map(p => {
        if (p.id !== matchModal.payment.id) return p;
        const newMatched = Math.min(p.amount, p.matchedAmount + amt);
        return { ...p, matchedAmount: newMatched, matchedDocs: [...p.matchedDocs, matchDocId], matchStatus: newMatched >= p.amount ? "Matched" : "Partial" };
      }));
      setInvoiceList(prev => prev.map(i => i.id !== matchDocId ? i : { ...i, paid: Math.min(i.amount, i.paid + amt), debt: Math.max(0, i.debt - amt) }));
    } else {
      setOutgoingList(prev => prev.map(p => {
        if (p.id !== matchModal.payment.id) return p;
        const newMatched = Math.min(p.amount, p.matchedAmount + amt);
        return { ...p, matchedAmount: newMatched, matchedDocs: [...p.matchedDocs, matchDocId], matchStatus: newMatched >= p.amount ? "Matched" : "Partial" };
      }));
      setBillList(prev => prev.map(b => b.id !== matchDocId ? b : { ...b, paid: Math.min(b.amount, b.paid + amt), debt: Math.max(0, b.debt - amt) }));
    }
    setMatchModal(null);
  };

  const filteredIncoming = useMemo(() => incomingList.filter(p => {
    const q = incomingSearch.toLowerCase();
    return (!q || `${p.id} ${p.partner} ${p.base}`.toLowerCase().includes(q))
      && (incomingFilter === "All" || p.matchStatus === incomingFilter);
  }), [incomingList, incomingSearch, incomingFilter]);

  const filteredOutgoing = useMemo(() => outgoingList.filter(p => {
    const q = outgoingSearch.toLowerCase();
    return (!q || `${p.id} ${p.partner} ${p.base}`.toLowerCase().includes(q))
      && (outgoingFilter === "All" || p.matchStatus === outgoingFilter);
  }), [outgoingList, outgoingSearch, outgoingFilter]);

  //  Tax handlers 
  const openAddTax = () => { setEditTax(null); setTaxForm({ name: "", rate: "10", taxType: "Both", isActive: true }); setTaxModal(true); };
  const openEditTax = (t: TaxDefinition) => { setEditTax(t); setTaxForm({ name: t.name, rate: String(t.rate), taxType: t.taxType, isActive: t.isActive }); setTaxModal(true); };
  const handleTaxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editTax) {
      setTaxList(prev => prev.map(t => t.id === editTax.id ? { ...t, ...taxForm, rate: parseFloat(taxForm.rate) } : t));
    } else {
      setTaxList(prev => [...prev, { id: `TX-${Date.now()}`, name: taxForm.name, rate: parseFloat(taxForm.rate), taxType: taxForm.taxType, isActive: taxForm.isActive }]);
    }
    setTaxModal(false);
  };

  //  Debt data 
  const debtByPartner = useMemo(() => {
    const map: Record<string, { invoiceDebt: number; billDebt: number }> = {};
    invoiceList.filter(i => i.status !== "Canceled").forEach(i => {
      if (!map[i.customer]) map[i.customer] = { invoiceDebt: 0, billDebt: 0 };
      map[i.customer].invoiceDebt += i.debt;
    });
    billList.filter(b => !b.originalBillId && b.status !== "Canceled").forEach(b => {
      if (!map[b.vendor]) map[b.vendor] = { invoiceDebt: 0, billDebt: 0 };
      map[b.vendor].billDebt += b.debt;
    });
    return Object.entries(map).filter(([, v]) => v.invoiceDebt + v.billDebt > 0).map(([name, v]) => ({ name, ...v }));
  }, [invoiceList, billList]);

  const calendarItems = useMemo(() => {
    const result: { id: string; partner: string; dueDate: string; amount: number; dir: string; isOverdue: boolean }[] = [];
    invoiceList.filter(i => i.debt > 0 && i.dueDate.startsWith(calendarMonth) && i.status !== "Canceled")
      .forEach(i => result.push({ id: i.id, partner: i.customer, dueDate: i.dueDate, amount: i.debt, dir: "Receivable", isOverdue: i.dueDate < today }));
    billList.filter(b => b.debt > 0 && b.dueDate.startsWith(calendarMonth) && b.status !== "Canceled" && !b.originalBillId)
      .forEach(b => result.push({ id: b.id, partner: b.vendor, dueDate: b.dueDate, amount: b.debt, dir: "Payable", isOverdue: b.dueDate < today }));
    return result.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [invoiceList, billList, calendarMonth]);

  const agingData = useMemo(() => {
    const buckets = [
      { range: "Current", min: 0, max: 0 },
      { range: "130 Days", min: 1, max: 30 },
      { range: "3160 Days", min: 31, max: 60 },
      { range: "6190 Days", min: 61, max: 90 },
      { range: "> 90 Days", min: 91, max: 9999 },
    ];
    const now = new Date();
    return buckets.map(b => {
      const amount = invoiceList.filter(i => {
        if (i.status === "Canceled" || i.debt <= 0) return false;
        const diff = Math.max(0, Math.floor((now.getTime() - new Date(i.dueDate).getTime()) / 86400000));
        return diff >= b.min && diff <= b.max;
      }).reduce((s, i) => s + i.debt, 0);
      return { range: b.range, amount };
    });
  }, [invoiceList]);

  //  Line item editor shared 
  const activeSkus = useMemo(() => skus.filter(s => s.status === "Active" && s.isActive), []);

  const applySkuToLine = (skuId: string, lines: (Partial<InvoiceLine> & { skuId?: string })[], i: number) => {
    const sku = activeSkus.find(s => s.id === skuId);
    if (!sku) return lines;
    const taxVal: TaxRate = sku.isTaxable ? "10%" : "None";
    return lines.map((l, j) => j === i ? { ...l, skuId, item: `${sku.code} — ${sku.name}`, description: sku.description, price: sku.price, tax: taxVal } : l);
  };

  const LineEditor: React.FC<{ lines: (Partial<InvoiceLine> & { skuId?: string })[]; setLines: React.Dispatch<React.SetStateAction<(Partial<InvoiceLine> & { skuId?: string })[]>> }> = ({ lines, setLines }) => (
    <div style={{ marginTop: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <span style={{ fontWeight: 700, fontSize: 13 }}>Line Items</span>
        <button type="button" className="btn btn--outline btn--sm" onClick={() => setLines(p => [...p, blankLine()])}><Plus size={12} /> Add Line</button>
      </div>
      <table className="inv-line-table">
        <colgroup>
          <col style={{ width: "30%" }} />{/* SKU / item name */}
          <col />{/* Description (fills remaining) */}
          <col style={{ width: 52 }} />{/* Qty */}
          <col style={{ width: 82 }} />{/* Price */}
          <col style={{ width: 68 }} />{/* Tax */}
          <col style={{ width: 78 }} />{/* Total */}
          <col style={{ width: 26 }} />{/* Del */}
        </colgroup>
        <thead>
          <tr className="inv-line-header-row">
            <th>Item (SKU)</th><th>Description</th>
            <th>Qty</th><th>Price</th><th>Tax</th><th>Total</th><th></th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line, i) => (
            <tr key={i}>
              <td>
                <select className="form-select inv-sku-picker" value={line.skuId ?? ""} onChange={e => setLines(p => applySkuToLine(e.target.value, p, i))} title="Pick a SKU">
                  <option value="">— pick SKU —</option>
                  {activeSkus.map(s => <option key={s.id} value={s.id}>{s.icon} {s.code} — {s.name}</option>)}
                </select>
              </td>
              <td><input className="form-input" placeholder="Description" value={line.description ?? ""} onChange={e => setLines(p => p.map((l, j) => j === i ? { ...l, description: e.target.value } : l))} /></td>
              <td><input className="form-input" type="number" min="0" placeholder="1" value={line.qty ?? 1} onChange={e => setLines(p => p.map((l, j) => j === i ? { ...l, qty: Number(e.target.value) } : l))} /></td>
              <td><input className="form-input" type="number" min="0" step="0.01" placeholder="0.00" value={line.price ?? 0} onChange={e => setLines(p => p.map((l, j) => j === i ? { ...l, price: Number(e.target.value) } : l))} /></td>
              <td>
                <select className="form-select" value={line.tax ?? "None"} onChange={e => setLines(p => p.map((l, j) => j === i ? { ...l, tax: e.target.value as TaxRate } : l))}>
                  {TAX_RATES.map(t => <option key={t}>{t}</option>)}
                </select>
              </td>
              <td className="inv-line-total">{fmt(calcLine(line).total)}</td>
              <td style={{ textAlign: "center" }}>
                <button type="button" className="link-btn" style={{ color: "#ef4444", visibility: lines.length > 1 ? "visible" : "hidden" }} onClick={() => setLines(p => p.filter((_, j) => j !== i))}><Trash2 size={13} /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="inv-lines-footer" style={{ marginTop: 8 }}>
        <span>Subtotal: <strong>{fmt(lines.reduce((s, l) => s + calcLine(l).subtotal, 0))}</strong></span>
        <span>Tax: <strong>{fmt(lines.reduce((s, l) => s + calcLine(l).taxAmount, 0))}</strong></span>
        <span>Total: <strong style={{ color: "#6366f1" }}>{fmt(lines.reduce((s, l) => s + calcLine(l).total, 0))}</strong></span>
      </div>
    </div>
  );

  return (
    <div className="page-content">
      <Topbar title="Finance & Invoicing" subtitle="Invoices  Bills  Payments  Debt  Taxes" />

      {toast && (
        <div className="inv-toast"><CheckCircle2 size={15} /> {toast}</div>
      )}

      {/* KPI strip */}
      <div className="summary-cards">
        <div className="summary-card" style={{ borderTop: "4px solid #6366f1" }}><div className="summary-label">Total Invoiced</div><div className="summary-value" style={{ color: "#6366f1" }}>{fmt(totalInvoiced)}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #10b981" }}><div className="summary-label">Collected</div><div className="summary-value" style={{ color: "#10b981" }}>{fmt(totalPaid)}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #f59e0b" }}><div className="summary-label">A/R Debt</div><div className="summary-value" style={{ color: "#f59e0b" }}>{fmt(totalDebt)}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #ef4444" }}><div className="summary-label">Overdue Invoices</div><div className="summary-value" style={{ color: "#ef4444" }}>{overdueCount}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #0ea5e9" }}><div className="summary-label">A/P Debt</div><div className="summary-value" style={{ color: "#0ea5e9" }}>{fmt(totalBillDebt)}</div></div>
      </div>

      {/* Tab bar */}
      <div className="tab-bar" style={{ overflowX: "auto", flexWrap: "nowrap" }}>
        {TABS.map(t => (
          <button key={t.id} className={`tab-btn${activeTab === t.id ? " tab-btn--active" : ""}`} onClick={() => setActiveTab(t.id)} style={{ whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 6 }}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {/*  INVOICES  */}
      {activeTab === "invoices" && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Customer Invoices ({filteredInvoices.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14} /><input placeholder="Search..." value={invSearch} onChange={e => setInvSearch(e.target.value)} /></div>
              <select className="select-sm" value={invStatusFilter} onChange={e => setInvStatusFilter(e.target.value)}>
                {["All", ...DOC_STATUSES].map(s => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn--outline btn--sm" onClick={() => {
                const rows = [["ID","Customer","Date","Due","Amount","Paid","Debt","Status"],...filteredInvoices.map(i => [i.id,i.customer,i.date,i.dueDate,i.amount,i.paid,i.debt,i.status])];
                const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r=>r.join(",")).join("\n")],{type:"text/csv"})); a.download="invoices.csv"; a.click();
              }}><Download size={14} /> Export</button>
              <button className="btn btn--primary btn--sm" onClick={openAddInv}><Plus size={14} /> New Invoice</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                <th></th><th>Invoice #</th><th>Customer</th><th>Contract</th>
                <th>Date</th><th>Due Date</th><th>Terms</th>
                <th>Amount</th><th>Paid</th><th>Debt</th><th>Status</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {filteredInvoices.map(inv => (
                  <React.Fragment key={inv.id}>
                    <tr className={inv.debt > 0 && inv.dueDate < today && inv.status !== "Canceled" ? "inv-row-overdue" : ""}>
                      <td><button className="icon-link" onClick={() => setExpandedInv(expandedInv === inv.id ? null : inv.id)}>{expandedInv === inv.id ? <ChevronDown size={14}/> : <ChevronRightIcon size={14}/>}</button></td>
                      <td className="font-mono text-primary">{inv.id}</td>
                      <td style={{ fontWeight:600 }}>{inv.customer}</td>
                      <td style={{ fontSize:12, color:"var(--text-secondary)" }}>{inv.contract||""}</td>
                      <td>{inv.date}</td>
                      <td>{inv.dueDate||""}</td>
                      <td><span className="inv-terms-badge">{inv.paymentTerms}</span></td>
                      <td className="font-semibold">{fmt(inv.amount)}</td>
                      <td style={{ color:"#10b981" }}>{fmt(inv.paid)}</td>
                      <td style={{ color:inv.debt>0?"#ef4444":"#10b981", fontWeight:700 }}>{fmt(inv.debt)}</td>
                      <td><StatusPill status={inv.status}/></td>
                      <td style={{ display:"flex", gap:4, alignItems:"center", flexWrap:"nowrap" }}>
                        <button className="link-btn" title="Edit" onClick={() => openEditInv(inv)}><Edit2 size={12}/></button>
                        {STATUS_FLOW[inv.status] && (
                          <button className="link-btn" style={{ color:"#6366f1" }} title={`Move to ${STATUS_FLOW[inv.status]}`} onClick={() => advanceInvStatus(inv.id)}><CheckCircle2 size={12}/></button>
                        )}
                        {inv.status === "To Pay" && inv.debt > 0 && (
                          <button className="link-btn" style={{ color:"#10b981" }} title="Register Payment" onClick={() => registerInvPayment(inv)}><ArrowDownCircle size={12}/></button>
                        )}
                        {inv.status === "To Pay" && !inv.shipmentCreated && (
                          <button className="link-btn" style={{ color:"#0ea5e9" }} title="Create Shipment" onClick={() => createShipment(inv)}><Truck size={12}/></button>
                        )}
                        {inv.shipmentCreated && <span title="Shipment created"><Truck size={12} style={{ color:"#10b981" }}/></span>}
                        {inv.status !== "Canceled" && inv.status !== "Done" && (
                          <button className="link-btn" style={{ color:"#ef4444" }} title="Cancel" onClick={() => cancelInv(inv.id)}><XCircle size={12}/></button>
                        )}
                      </td>
                    </tr>
                    {expandedInv === inv.id && (
                      <tr key={`${inv.id}-lines`}>
                        <td colSpan={12} style={{ padding:0 }}>
                          <div className="inv-lines-panel">
                            <table className="data-table inv-lines-table">
                              <thead><tr><th>Item</th><th>Description</th><th>Qty</th><th>Price</th><th>Tax</th><th>Subtotal</th><th>Tax Amt</th><th>Total</th></tr></thead>
                              <tbody>
                                {inv.lines.map(l => (
                                  <tr key={l.id}>
                                    <td style={{ fontWeight:600 }}>{l.item}</td>
                                    <td style={{ fontSize:12, color:"var(--text-secondary)" }}>{l.description}</td>
                                    <td>{l.qty}</td><td>{fmt(l.price)}</td>
                                    <td><span className="inv-tax-badge">{l.tax}</span></td>
                                    <td>{fmt(l.subtotal)}</td><td>{fmt(l.taxAmount)}</td>
                                    <td style={{ fontWeight:700 }}>{fmt(l.total)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            <div className="inv-lines-footer">
                              <span>Subtotal: <strong>{fmt(inv.subtotal)}</strong></span>
                              <span>Tax: <strong>{fmt(inv.taxTotal)}</strong></span>
                              <span>Total: <strong style={{ color:"#6366f1" }}>{fmt(inv.amount)}</strong></span>
                              {inv.note && <span style={{ marginLeft:"auto", color:"var(--text-secondary)", fontStyle:"italic" }}>"{inv.note}"</span>}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
                {filteredInvoices.length === 0 && <tr><td colSpan={12} className="empty-row">No invoices match the current filters.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/*  BILLS  */}
      {activeTab === "bills" && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Supplier Bills ({filteredBills.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14}/><input placeholder="Search..." value={billSearch} onChange={e => setBillSearch(e.target.value)}/></div>
              <select className="select-sm" value={billStatusFilter} onChange={e => setBillStatusFilter(e.target.value)}>
                {["All",...DOC_STATUSES].map(s => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn--primary btn--sm" onClick={openAddBill}><Plus size={14}/> New Bill</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>
                <th></th><th>Bill #</th><th>Vendor</th><th>Contract</th>
                <th>Date</th><th>Due Date</th><th>Amount</th><th>Paid</th><th>Debt</th>
                <th>Status</th><th>Correction</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {filteredBills.map(bill => (
                  <React.Fragment key={bill.id}>
                    <tr className={bill.originalBillId ? "inv-correction-row" : ""}>
                      <td><button className="icon-link" onClick={() => setExpandedBill(expandedBill === bill.id ? null : bill.id)}>{expandedBill === bill.id ? <ChevronDown size={14}/> : <ChevronRightIcon size={14}/>}</button></td>
                      <td className="font-mono text-primary">{bill.id}</td>
                      <td style={{ fontWeight:600 }}>{bill.vendor}</td>
                      <td style={{ fontSize:12, color:"var(--text-secondary)" }}>{bill.contract||""}</td>
                      <td>{bill.date}</td><td>{bill.dueDate||""}</td>
                      <td className="font-semibold">{fmt(bill.amount)}</td>
                      <td style={{ color:"#10b981" }}>{fmt(bill.paid)}</td>
                      <td style={{ color:bill.debt>0?"#ef4444":"#10b981", fontWeight:700 }}>{fmt(bill.debt)}</td>
                      <td><StatusPill status={bill.status}/></td>
                      <td>
                        {bill.originalBillId
                          ? <span style={{ fontSize:11, color:"#8b5cf6" }}>Corr. of {bill.originalBillId} ({bill.correctionMode})</span>
                          : <span style={{ fontSize:11, color:"var(--text-secondary)" }}>{billList.filter(b => b.originalBillId === bill.id).length > 0 ? `${billList.filter(b => b.originalBillId === bill.id).length} correction(s)` : ""}</span>}
                      </td>
                      <td style={{ display:"flex", gap:4, alignItems:"center" }}>
                        <button className="link-btn" onClick={() => openEditBill(bill)}><Edit2 size={12}/></button>
                        {STATUS_FLOW[bill.status] && <button className="link-btn" style={{ color:"#6366f1" }} onClick={() => advanceBillStatus(bill.id)} title={`Move to ${STATUS_FLOW[bill.status]}`}><CheckCircle2 size={12}/></button>}
                        {bill.status === "To Pay" && bill.debt > 0 && <button className="link-btn" style={{ color:"#10b981" }} title="Register Payment" onClick={() => registerBillPayment(bill)}><ArrowUpCircle size={12}/></button>}
                        {!bill.originalBillId && bill.status !== "Draft" && <button className="link-btn" style={{ color:"#8b5cf6" }} title="Create Correction" onClick={() => { setCorrectionModal(bill); setCorrMode("Replacement"); }}><RotateCcw size={12}/></button>}
                      </td>
                    </tr>
                    {expandedBill === bill.id && (
                      <tr key={`${bill.id}-lines`}>
                        <td colSpan={12} style={{ padding:0 }}>
                          <div className="inv-lines-panel">
                            <table className="data-table inv-lines-table">
                              <thead><tr><th>Item</th><th>Description</th><th>Qty</th><th>Price</th><th>Tax</th><th>Subtotal</th><th>Tax Amt</th><th>Total</th></tr></thead>
                              <tbody>
                                {bill.lines.map(l => (
                                  <tr key={l.id}>
                                    <td style={{ fontWeight:600 }}>{l.item}</td>
                                    <td style={{ fontSize:12, color:"var(--text-secondary)" }}>{l.description}</td>
                                    <td>{l.qty}</td><td>{fmt(l.price)}</td>
                                    <td><span className="inv-tax-badge">{l.tax}</span></td>
                                    <td>{fmt(l.subtotal)}</td><td>{fmt(l.taxAmount)}</td>
                                    <td style={{ fontWeight:700 }}>{fmt(l.total)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            <div className="inv-lines-footer">
                              <span>Subtotal: <strong>{fmt(bill.subtotal)}</strong></span>
                              <span>Tax: <strong>{fmt(bill.taxTotal)}</strong></span>
                              <span>Total: <strong style={{ color:"#6366f1" }}>{fmt(bill.amount)}</strong></span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
                {filteredBills.length === 0 && <tr><td colSpan={12} className="empty-row">No bills found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/*  INCOMING PAYMENTS  */}
      {activeTab === "incoming" && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Incoming Payments ({filteredIncoming.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14}/><input placeholder="Search..." value={incomingSearch} onChange={e => setIncomingSearch(e.target.value)}/></div>
              <select className="select-sm" value={incomingFilter} onChange={e => setIncomingFilter(e.target.value)}>
                {["All","Matched","Partial","Not Matched"].map(s => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn--primary btn--sm" onClick={() => { setIncomingForm(blankIncoming()); setIncomingModal(true); }}><Plus size={14}/> New</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>ID</th><th>Date</th><th>Partner</th><th>Type</th><th>Amount</th><th>Matched</th><th>Remaining</th><th>Match Status</th><th>Base Ref</th><th>Actions</th></tr></thead>
              <tbody>
                {filteredIncoming.map(p => (
                  <tr key={p.id}>
                    <td className="font-mono text-primary">{p.id}</td>
                    <td>{p.date}</td>
                    <td style={{ fontWeight:600 }}>{p.partner}</td>
                    <td><span className="inv-type-badge">{p.type}</span></td>
                    <td className="font-semibold">{fmt(p.amount)}</td>
                    <td style={{ color:"#10b981" }}>{fmt(p.matchedAmount)}</td>
                    <td style={{ color:(p.amount-p.matchedAmount)>0?"#f59e0b":"#10b981", fontWeight:600 }}>{fmt(p.amount-p.matchedAmount)}</td>
                    <td><StatusPill status={p.matchStatus}/></td>
                    <td style={{ fontSize:12, color:"var(--text-secondary)" }}>{p.base||""}</td>
                    <td><button className="link-btn" style={{ color:"#6366f1" }} onClick={() => openMatchModal(p,"in")}>Match</button></td>
                  </tr>
                ))}
                {filteredIncoming.length === 0 && <tr><td colSpan={10} className="empty-row">No incoming payments found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/*  OUTGOING PAYMENTS  */}
      {activeTab === "outgoing" && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Outgoing Payments ({filteredOutgoing.length})</h2>
            <div className="card-actions">
              <div className="search-inline"><Search size={14}/><input placeholder="Search..." value={outgoingSearch} onChange={e => setOutgoingSearch(e.target.value)}/></div>
              <select className="select-sm" value={outgoingFilter} onChange={e => setOutgoingFilter(e.target.value)}>
                {["All","Matched","Partial","Not Matched"].map(s => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn--primary btn--sm" onClick={() => { setOutgoingForm(blankOutgoing()); setOutgoingModal(true); }}><Plus size={14}/> New</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>ID</th><th>Date</th><th>Partner</th><th>Type</th><th>Amount</th><th>Matched</th><th>Remaining</th><th>Match Status</th><th>Base Ref</th><th>Actions</th></tr></thead>
              <tbody>
                {filteredOutgoing.map(p => (
                  <tr key={p.id}>
                    <td className="font-mono text-primary">{p.id}</td>
                    <td>{p.date}</td>
                    <td style={{ fontWeight:600 }}>{p.partner}</td>
                    <td><span className="inv-type-badge">{p.type}</span></td>
                    <td className="font-semibold">{fmt(p.amount)}</td>
                    <td style={{ color:"#10b981" }}>{fmt(p.matchedAmount)}</td>
                    <td style={{ color:(p.amount-p.matchedAmount)>0?"#f59e0b":"#10b981", fontWeight:600 }}>{fmt(p.amount-p.matchedAmount)}</td>
                    <td><StatusPill status={p.matchStatus}/></td>
                    <td style={{ fontSize:12, color:"var(--text-secondary)" }}>{p.base||""}</td>
                    <td><button className="link-btn" style={{ color:"#6366f1" }} onClick={() => openMatchModal(p,"out")}>Match</button></td>
                  </tr>
                ))}
                {filteredOutgoing.length === 0 && <tr><td colSpan={10} className="empty-row">No outgoing payments found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/*  DEBT & CALENDAR  */}
      {activeTab === "debt" && (
        <div>
          <div className="card" style={{ marginBottom:16 }}>
            <div className="card-header">
              <h2 className="card-title">Debt by Partner</h2>
              <div className="card-actions">
                <select className="select-sm" value={debtPartner} onChange={e => setDebtPartner(e.target.value)}>
                  <option>All</option>{debtByPartner.map(d => <option key={d.name}>{d.name}</option>)}
                </select>
              </div>
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Partner</th><th>A/R (Receivable)</th><th>A/P (Payable)</th><th>Net</th></tr></thead>
                <tbody>
                  {debtByPartner.filter(d => debtPartner==="All"||d.name===debtPartner).map(d => (
                    <tr key={d.name}>
                      <td style={{ fontWeight:600 }}>{d.name}</td>
                      <td style={{ color:d.invoiceDebt>0?"#6366f1":"inherit" }}>{d.invoiceDebt>0?fmt(d.invoiceDebt):""}</td>
                      <td style={{ color:d.billDebt>0?"#ef4444":"inherit" }}>{d.billDebt>0?fmt(d.billDebt):""}</td>
                      <td style={{ fontWeight:700, color:(d.invoiceDebt-d.billDebt)>=0?"#10b981":"#ef4444" }}>{fmt(d.invoiceDebt-d.billDebt)}</td>
                    </tr>
                  ))}
                  {debtByPartner.length===0 && <tr><td colSpan={4} className="empty-row">No outstanding debt.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card" style={{ marginBottom:16 }}>
            <h2 className="card-title" style={{ marginBottom:12 }}>A/R Aging</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={agingData} margin={{ top:8, right:20, left:0, bottom:0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
                <XAxis dataKey="range" tick={{ fontSize:12 }}/>
                <YAxis tickFormatter={v => `$${(Number(v)/1000).toFixed(0)}K`} tick={{ fontSize:12 }}/>
                <Tooltip formatter={(v:any) => fmt(Number(v))}/>
                <Bar dataKey="amount" name="Debt" fill="#ef4444" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Payment Calendar</h2>
              <div className="card-actions">
                <input type="month" className="form-input" style={{ maxWidth:160 }} value={calendarMonth} onChange={e => setCalendarMonth(e.target.value)}/>
              </div>
            </div>
            {calendarItems.length===0
              ? <div className="empty-row" style={{ padding:28, textAlign:"center" }}>No due documents for {calendarMonth}.</div>
              : <div className="table-wrapper">
                  <table className="data-table">
                    <thead><tr><th>Doc #</th><th>Partner</th><th>Due Date</th><th>Amount Due</th><th>Direction</th><th>Overdue?</th></tr></thead>
                    <tbody>
                      {calendarItems.map(c => (
                        <tr key={c.id} className={c.isOverdue?"inv-row-overdue":""}>
                          <td className="font-mono text-primary">{c.id}</td>
                          <td style={{ fontWeight:600 }}>{c.partner}</td>
                          <td>{c.dueDate}</td>
                          <td style={{ fontWeight:700 }}>{fmt(c.amount)}</td>
                          <td><span className={`inv-type-badge${c.dir==="Receivable"?" inv-type-badge--in":" inv-type-badge--out"}`}>{c.dir}</span></td>
                          <td>{c.isOverdue?<span style={{ color:"#ef4444", fontWeight:700, display:"flex", alignItems:"center", gap:4 }}><AlertTriangle size={13}/> Overdue</span>:""}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
            }
          </div>
        </div>
      )}

      {/*  JOURNAL  */}
      {activeTab === "journal" && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Journal Entries ({journalList.length})</h2>
            <div className="card-actions">
              <button className="btn btn--primary btn--sm" onClick={() => setJournalModal(true)}><Plus size={14}/> New Entry</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>Entry #</th><th>Date</th><th>Description</th><th>Account</th><th>Debit</th><th>Credit</th></tr></thead>
              <tbody>
                {journalList.map(je => (
                  <tr key={je.id}>
                    <td className="font-mono text-primary">{je.id}</td>
                    <td>{je.date}</td><td>{je.description}</td>
                    <td><span className="badge badge--gray">{je.account}</span></td>
                    <td style={{ textAlign:"right", color:"#ef4444" }}>{je.debit>0?fmt(je.debit):""}</td>
                    <td style={{ textAlign:"right", color:"#10b981" }}>{je.credit>0?fmt(je.credit):""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/*  TAXES  */}
      {activeTab === "taxes" && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Tax Definitions ({taxList.length})</h2>
            <div className="card-actions">
              <button className="btn btn--primary btn--sm" onClick={openAddTax}><Plus size={14}/> New Tax</button>
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>ID</th><th>Name</th><th>Rate (%)</th><th>Type</th><th>Active</th><th>Actions</th></tr></thead>
              <tbody>
                {taxList.map(t => (
                  <tr key={t.id}>
                    <td className="font-mono text-primary">{t.id}</td>
                    <td style={{ fontWeight:600 }}>{t.name}</td>
                    <td>{t.rate}%</td>
                    <td><span className="inv-type-badge">{t.taxType}</span></td>
                    <td>{t.isActive?<span style={{ color:"#10b981", fontWeight:700 }}>Yes</span>:<span style={{ color:"#94a3b8" }}>No</span>}</td>
                    <td>
                      <button className="link-btn" onClick={() => openEditTax(t)}><Edit2 size={12}/></button>
                      <button className="link-btn" style={{ color:"#ef4444" }} onClick={() => setTaxList(p => p.filter(x => x.id!==t.id))}><Trash2 size={12}/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/*  SETTINGS  */}
      {activeTab === "settings" && (
        <div>
          <div className="card" style={{ marginBottom:16 }}>
            <h2 className="card-title" style={{ marginBottom:16 }}>Payment Terms</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>ID</th><th>Name</th><th>Due Days</th><th>Description</th></tr></thead>
                <tbody>
                  {paymentTermDefs.map(pt => (
                    <tr key={pt.id}>
                      <td className="font-mono text-primary">{pt.id}</td>
                      <td style={{ fontWeight:600 }}>{pt.name}</td>
                      <td>{pt.dueDays}</td>
                      <td style={{ color:"var(--text-secondary)", fontSize:13 }}>{pt.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card" style={{ marginBottom:16 }}>
            <h2 className="card-title" style={{ marginBottom:16 }}>Bank Accounts & Cash Registers</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Account</th><th>Type</th><th>Currency</th><th>Status</th></tr></thead>
                <tbody>
                  {[{id:"NEXA-MAIN-USD",type:"Bank",currency:"USD"},{id:"NEXA-EUR-001",type:"Bank",currency:"EUR"},{id:"NEXA-CASH-01",type:"Cash",currency:"USD"}].map(a => (
                    <tr key={a.id}>
                      <td className="font-mono text-primary">{a.id}</td>
                      <td><span className="inv-type-badge">{a.type}</span></td>
                      <td>{a.currency}</td>
                      <td><span style={{ color:"#10b981", fontWeight:700 }}>Active</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="card">
            <h2 className="card-title" style={{ marginBottom:16 }}>Document Types</h2>
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Type</th><th>Category</th><th>Default Terms</th><th>Auto-Shipment</th></tr></thead>
                <tbody>
                  {[{name:"Customer Invoice",cat:"Invoice",terms:"Net 30",autoShip:true},{name:"Proforma",cat:"Invoice",terms:"Net 30",autoShip:false},{name:"Supplier Bill",cat:"Bill",terms:"Net 30",autoShip:false},{name:"Expense",cat:"Bill",terms:"Immediate",autoShip:false}].map(dt => (
                    <tr key={dt.name}>
                      <td style={{ fontWeight:600 }}>{dt.name}</td>
                      <td><span className="inv-type-badge">{dt.cat}</span></td>
                      <td>{dt.terms}</td>
                      <td>{dt.autoShip?<span style={{ color:"#10b981" }}>Yes</span>:""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/*  MODALS  */}

      {/* Invoice modal */}
      {invModal && (
        <Modal title={editInv?`Edit ${editInv.id}`:"New Customer Invoice"} onClose={() => setInvModal(false)}>
          <form onSubmit={handleInvSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Customer</label>
                <select className="form-select" required value={invForm.customer??""} onChange={e => setInvForm({...invForm,customer:e.target.value})}>
                  <option value=""> Select </option>{PARTNERS.map(p=><option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Contract</label>
                <input className="form-input" placeholder="e.g. CON-2026-001" value={invForm.contract??""} onChange={e => setInvForm({...invForm,contract:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Invoice Date</label>
                <input className="form-input" type="date" required value={invForm.date??today} onChange={e => setInvForm({...invForm,date:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Due Date</label>
                <input className="form-input" type="date" value={invForm.dueDate??""} onChange={e => setInvForm({...invForm,dueDate:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Payment Terms</label>
                <select className="form-select" value={invForm.paymentTerms??"Net 30"} onChange={e => setInvForm({...invForm,paymentTerms:e.target.value as PaymentTerms})}>
                  {PAYMENT_TERMS.map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Status</label>
                <select className="form-select" value={invForm.status??"Draft"} onChange={e => setInvForm({...invForm,status:e.target.value as InvoiceDocStatus})}>
                  {DOC_STATUSES.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-field span-2"><label className="form-label">Note</label>
                <input className="form-input" placeholder="Optional note" value={invForm.note??""} onChange={e => setInvForm({...invForm,note:e.target.value})}/>
              </div>
            </div>
            <LineEditor lines={invLines} setLines={setInvLines}/>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setInvModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">{editInv?"Save Changes":"Create Invoice"}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Bill modal */}
      {billModal && (
        <Modal title={editBill?`Edit ${editBill.id}`:"New Supplier Bill"} onClose={() => setBillModal(false)}>
          <form onSubmit={handleBillSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Vendor</label>
                <select className="form-select" required value={billForm.vendor??""} onChange={e => setBillForm({...billForm,vendor:e.target.value})}>
                  <option value=""> Select </option>{VENDORS.map(v=><option key={v}>{v}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Contract</label>
                <input className="form-input" placeholder="e.g. SUP-2026-001" value={billForm.contract??""} onChange={e => setBillForm({...billForm,contract:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Bill Date</label>
                <input className="form-input" type="date" required value={billForm.date??today} onChange={e => setBillForm({...billForm,date:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Due Date</label>
                <input className="form-input" type="date" value={billForm.dueDate??""} onChange={e => setBillForm({...billForm,dueDate:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Payment Terms</label>
                <select className="form-select" value={billForm.paymentTerms??"Net 30"} onChange={e => setBillForm({...billForm,paymentTerms:e.target.value as PaymentTerms})}>
                  {PAYMENT_TERMS.map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Status</label>
                <select className="form-select" value={billForm.status??"Draft"} onChange={e => setBillForm({...billForm,status:e.target.value as InvoiceDocStatus})}>
                  {DOC_STATUSES.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-field span-2"><label className="form-label">Note</label>
                <input className="form-input" placeholder="Optional note" value={billForm.note??""} onChange={e => setBillForm({...billForm,note:e.target.value})}/>
              </div>
            </div>
            <LineEditor lines={billLines} setLines={setBillLines}/>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setBillModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">{editBill?"Save Changes":"Create Bill"}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Correction modal */}
      {correctionModal && (
        <Modal title={`Create Correction for ${correctionModal.id}`} onClose={() => setCorrectionModal(null)}>
          <p style={{ fontSize:13, color:"var(--text-secondary)", marginBottom:12 }}>A new bill linked to <strong>{correctionModal.id}</strong> will be created as a correction document.</p>
          <div className="form-field" style={{ marginBottom:12 }}>
            <label className="form-label">Correction Mode</label>
            <select className="form-select" value={corrMode} onChange={e => setCorrMode(e.target.value as CorrectionMode)}>
              <option>Replacement</option><option>Reversal</option>
            </select>
          </div>
          <p style={{ fontSize:12, color:"var(--text-secondary)", marginBottom:16 }}>
            {corrMode==="Replacement" ? "Replacement: the correction bill replaces previous values." : "Reversal: the correction bill carries reversal/negative lines."}
          </p>
          <div className="form-actions">
            <button className="btn btn--outline btn--sm" onClick={() => setCorrectionModal(null)}>Cancel</button>
            <button className="btn btn--primary btn--sm" onClick={() => createCorrection(correctionModal)}>Create Correction</button>
          </div>
        </Modal>
      )}

      {/* Incoming payment modal */}
      {incomingModal && (
        <Modal title="New Incoming Payment" onClose={() => setIncomingModal(false)}>
          <form onSubmit={addIncoming}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Type</label>
                <select className="form-select" value={incomingForm.type??"Bank"} onChange={e => setIncomingForm({...incomingForm,type:e.target.value as "Bank"|"Cash"})}><option>Bank</option><option>Cash</option></select>
              </div>
              <div className="form-field"><label className="form-label">Date</label>
                <input className="form-input" type="date" required value={incomingForm.date??today} onChange={e => setIncomingForm({...incomingForm,date:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Amount</label>
                <input className="form-input" type="number" min="0" step="0.01" required value={incomingForm.amount??0} onChange={e => setIncomingForm({...incomingForm,amount:Number(e.target.value)})}/>
              </div>
              <div className="form-field"><label className="form-label">Partner</label>
                <select className="form-select" required value={incomingForm.partner??""} onChange={e => setIncomingForm({...incomingForm,partner:e.target.value})}>
                  <option value=""> Select </option>{PARTNERS.map(p=><option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Company Account</label>
                <select className="form-select" value={incomingForm.companyAccount??"NEXA-MAIN-USD"} onChange={e => setIncomingForm({...incomingForm,companyAccount:e.target.value})}>
                  {BANK_ACCOUNTS.map(a=><option key={a}>{a}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Base / Reference</label>
                <input className="form-input" placeholder="e.g. INV-1002" value={incomingForm.base??""} onChange={e => setIncomingForm({...incomingForm,base:e.target.value})}/>
              </div>
              <div className="form-field span-2"><label className="form-label">Note</label>
                <input className="form-input" value={incomingForm.note??""} onChange={e => setIncomingForm({...incomingForm,note:e.target.value})}/>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setIncomingModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">Save Payment</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Outgoing payment modal */}
      {outgoingModal && (
        <Modal title="New Outgoing Payment" onClose={() => setOutgoingModal(false)}>
          <form onSubmit={addOutgoing}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Type</label>
                <select className="form-select" value={outgoingForm.type??"Bank"} onChange={e => setOutgoingForm({...outgoingForm,type:e.target.value as "Bank"|"Cash"})}><option>Bank</option><option>Cash</option></select>
              </div>
              <div className="form-field"><label className="form-label">Date</label>
                <input className="form-input" type="date" required value={outgoingForm.date??today} onChange={e => setOutgoingForm({...outgoingForm,date:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Amount</label>
                <input className="form-input" type="number" min="0" step="0.01" required value={outgoingForm.amount??0} onChange={e => setOutgoingForm({...outgoingForm,amount:Number(e.target.value)})}/>
              </div>
              <div className="form-field"><label className="form-label">Vendor / Partner</label>
                <select className="form-select" required value={outgoingForm.partner??""} onChange={e => setOutgoingForm({...outgoingForm,partner:e.target.value})}>
                  <option value=""> Select </option>{[...VENDORS,...PARTNERS].map(p=><option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Company Account</label>
                <select className="form-select" value={outgoingForm.companyAccount??"NEXA-MAIN-USD"} onChange={e => setOutgoingForm({...outgoingForm,companyAccount:e.target.value})}>
                  {BANK_ACCOUNTS.map(a=><option key={a}>{a}</option>)}
                </select>
              </div>
              <div className="form-field"><label className="form-label">Base / Reference</label>
                <input className="form-input" placeholder="e.g. BILL-003" value={outgoingForm.base??""} onChange={e => setOutgoingForm({...outgoingForm,base:e.target.value})}/>
              </div>
              <div className="form-field span-2"><label className="form-label">Note</label>
                <input className="form-input" value={outgoingForm.note??""} onChange={e => setOutgoingForm({...outgoingForm,note:e.target.value})}/>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setOutgoingModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">Save Payment</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Match modal */}
      {matchModal && (
        <Modal title={`Match Payment ${matchModal.payment.id}`} onClose={() => setMatchModal(null)}>
          <div style={{ marginBottom:12, fontSize:13, color:"var(--text-secondary)" }}>
            Total: <strong>{fmt(matchModal.payment.amount)}</strong>  Matched: <strong>{fmt(matchModal.payment.matchedAmount)}</strong>  Remaining: <strong style={{ color:"#f59e0b" }}>{fmt(matchModal.payment.amount-matchModal.payment.matchedAmount)}</strong>
          </div>
          <div className="form-grid">
            <div className="form-field span-2">
              <label className="form-label">Document ({matchModal.dir==="in"?"Invoice":"Bill"} #)</label>
              <select className="form-select" value={matchDocId} onChange={e => setMatchDocId(e.target.value)}>
                <option value=""> Select </option>
                {matchModal.dir==="in"
                  ? invoiceList.filter(i=>i.debt>0&&i.status!=="Canceled").map(i=><option key={i.id} value={i.id}>{i.id}  {i.customer}  {fmt(i.debt)} due</option>)
                  : billList.filter(b=>b.debt>0&&b.status!=="Canceled"&&!b.originalBillId).map(b=><option key={b.id} value={b.id}>{b.id}  {b.vendor}  {fmt(b.debt)} due</option>)
                }
              </select>
            </div>
            <div className="form-field span-2">
              <label className="form-label">Amount to Match</label>
              <input className="form-input" type="number" min="0" step="0.01" value={matchAmt} onChange={e => setMatchAmt(e.target.value)}/>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn btn--outline btn--sm" onClick={() => setMatchModal(null)}>Cancel</button>
            <button className="btn btn--primary btn--sm" disabled={!matchDocId||!matchAmt} onClick={applyMatch}>Apply Match</button>
          </div>
        </Modal>
      )}

      {/* Tax modal */}
      {taxModal && (
        <Modal title={editTax?"Edit Tax":"New Tax Definition"} onClose={() => setTaxModal(false)}>
          <form onSubmit={handleTaxSubmit}>
            <div className="form-grid">
              <div className="form-field span-2"><label className="form-label">Name</label>
                <input className="form-input" required value={taxForm.name} onChange={e => setTaxForm({...taxForm,name:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Rate (%)</label>
                <input className="form-input" type="number" min="0" max="100" step="0.01" required value={taxForm.rate} onChange={e => setTaxForm({...taxForm,rate:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Type</label>
                <select className="form-select" value={taxForm.taxType} onChange={e => setTaxForm({...taxForm,taxType:e.target.value as TaxDefinition["taxType"]})}>
                  <option>Both</option><option>Sales</option><option>Purchase</option>
                </select>
              </div>
              <div className="form-field"><label className="form-label">Active</label>
                <select className="form-select" value={taxForm.isActive?"Yes":"No"} onChange={e => setTaxForm({...taxForm,isActive:e.target.value==="Yes"})}>
                  <option>Yes</option><option>No</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setTaxModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">{editTax?"Save":"Create Tax"}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Journal modal */}
      {journalModal && (
        <Modal title="New Journal Entry" onClose={() => setJournalModal(false)}>
          <form onSubmit={e => {
            e.preventDefault();
            setJournalList(p => [{ id:`JE-${String(p.length+1).padStart(3,"0")}`, date:journalForm.date, description:journalForm.description, account:journalForm.account, debit:parseFloat(journalForm.debit)||0, credit:parseFloat(journalForm.credit)||0 }, ...p]);
            setJournalModal(false);
          }}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Date</label>
                <input className="form-input" type="date" required value={journalForm.date} onChange={e => setJournalForm({...journalForm,date:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Account</label>
                <select className="form-select" value={journalForm.account} onChange={e => setJournalForm({...journalForm,account:e.target.value})}>
                  {["Assets","Liabilities","Revenue","Expenses","Equity"].map(a=><option key={a}>{a}</option>)}
                </select>
              </div>
              <div className="form-field span-2"><label className="form-label">Description</label>
                <input className="form-input" required value={journalForm.description} onChange={e => setJournalForm({...journalForm,description:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Debit ($)</label>
                <input className="form-input" type="number" min="0" step="0.01" placeholder="0.00" value={journalForm.debit} onChange={e => setJournalForm({...journalForm,debit:e.target.value})}/>
              </div>
              <div className="form-field"><label className="form-label">Credit ($)</label>
                <input className="form-input" type="number" min="0" step="0.01" placeholder="0.00" value={journalForm.credit} onChange={e => setJournalForm({...journalForm,credit:e.target.value})}/>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setJournalModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">Create Entry</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Finance;
