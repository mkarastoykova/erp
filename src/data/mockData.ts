// ─── DASHBOARD KPIs ───────────────────────────────────────────────────────────
export const kpis = [
  { label: "Total Revenue", value: "$4,820,340", change: "+12.4%", trend: "up" },
  { label: "Net Profit", value: "$1,134,220", change: "+8.1%", trend: "up" },
  { label: "Total Expenses", value: "$3,686,120", change: "+5.2%", trend: "up" },
  { label: "Open Invoices", value: "142", change: "-3", trend: "down" },
  { label: "Active Employees", value: "387", change: "+5", trend: "up" },
  { label: "Inventory Items", value: "2,841", change: "+63", trend: "up" },
];

export const revenueChartData = [
  { month: "Jan", revenue: 320000, expenses: 210000, profit: 110000 },
  { month: "Feb", revenue: 380000, expenses: 240000, profit: 140000 },
  { month: "Mar", revenue: 420000, expenses: 270000, profit: 150000 },
  { month: "Apr", revenue: 390000, expenses: 260000, profit: 130000 },
  { month: "May", revenue: 450000, expenses: 290000, profit: 160000 },
  { month: "Jun", revenue: 480000, expenses: 310000, profit: 170000 },
  { month: "Jul", revenue: 520000, expenses: 330000, profit: 190000 },
  { month: "Aug", revenue: 490000, expenses: 320000, profit: 170000 },
  { month: "Sep", revenue: 540000, expenses: 350000, profit: 190000 },
  { month: "Oct", revenue: 580000, expenses: 370000, profit: 210000 },
  { month: "Nov", revenue: 610000, expenses: 390000, profit: 220000 },
  { month: "Dec", revenue: 640000, expenses: 410000, profit: 230000 },
];

export const departmentExpenses = [
  { name: "Operations", value: 1200000 },
  { name: "Sales", value: 780000 },
  { name: "HR", value: 460000 },
  { name: "IT", value: 520000 },
  { name: "Marketing", value: 340000 },
  { name: "Finance", value: 386120 },
];

// ─── FINANCE / ACCOUNTING ─────────────────────────────────────────────────────
export type InvoiceDocStatus = "Draft" | "To Pay" | "Done" | "Canceled";
export type PaymentTerms = "Immediate" | "Net 15" | "Net 30" | "Net 60" | "Net 90";
export type TaxRate = "None" | "5%" | "10%" | "15%" | "20%";
export type PaymentMatchStatus = "Not Matched" | "Partial" | "Matched";
export type CorrectionMode = "Replacement" | "Reversal";

export interface InvoiceLine {
  id: string;
  item: string;
  description: string;
  qty: number;
  price: number;
  tax: TaxRate;
  subtotal: number;
  taxAmount: number;
  total: number;
}

export interface Invoice {
  id: string;
  type: "Customer Invoice" | "Proforma";
  customer: string;
  contract: string;
  date: string;
  dueDate: string;
  paymentTerms: PaymentTerms;
  status: InvoiceDocStatus;
  lines: InvoiceLine[];
  subtotal: number;
  taxTotal: number;
  amount: number;
  paid: number;
  debt: number;
  note: string;
  shipmentCreated: boolean;
}

export interface Bill {
  id: string;
  type: "Supplier Bill" | "Expense";
  vendor: string;
  contract: string;
  date: string;
  dueDate: string;
  paymentTerms: PaymentTerms;
  status: InvoiceDocStatus;
  lines: InvoiceLine[];
  subtotal: number;
  taxTotal: number;
  amount: number;
  paid: number;
  debt: number;
  note: string;
  originalBillId?: string;
  correctionMode?: CorrectionMode;
}

export interface IncomingPayment {
  id: string;
  type: "Bank" | "Cash";
  date: string;
  number: string;
  amount: number;
  partner: string;
  partnerAccount: string;
  company: string;
  companyAccount: string;
  note: string;
  base: string;
  status: "Draft" | "Done" | "Canceled";
  matchStatus: PaymentMatchStatus;
  matchedAmount: number;
  matchedDocs: string[];
}

export interface OutgoingPayment {
  id: string;
  type: "Bank" | "Cash";
  date: string;
  number: string;
  amount: number;
  partner: string;
  partnerAccount: string;
  company: string;
  companyAccount: string;
  note: string;
  base: string;
  status: "Draft" | "To Pay" | "Done" | "Canceled";
  matchStatus: PaymentMatchStatus;
  matchedAmount: number;
  matchedDocs: string[];
}

export interface TaxDefinition {
  id: string;
  name: string;
  rate: number; // percent
  taxType: "Sales" | "Purchase" | "Both";
  isActive: boolean;
}

export interface PaymentTermDef {
  id: string;
  name: string;
  dueDays: number;
  description: string;
}

// ── Tax definitions ───────────────────────────────────────────────────────────
export const taxDefinitions: TaxDefinition[] = [
  { id: "TX-S1", name: "Standard 10%", rate: 10, taxType: "Both",     isActive: true },
  { id: "TX-S2", name: "Reduced 5%",   rate: 5,  taxType: "Both",     isActive: true },
  { id: "TX-S3", name: "High 20%",     rate: 20, taxType: "Sales",    isActive: true },
  { id: "TX-S4", name: "Low 15%",      rate: 15, taxType: "Purchase", isActive: true },
  { id: "TX-S5", name: "Zero-rated",   rate: 0,  taxType: "Both",     isActive: true },
];

// ── Payment terms definitions ─────────────────────────────────────────────────
export const paymentTermDefs: PaymentTermDef[] = [
  { id: "PT1", name: "Immediate",  dueDays: 0,  description: "Payment due upon receipt" },
  { id: "PT2", name: "Net 15",     dueDays: 15, description: "Payment due in 15 days" },
  { id: "PT3", name: "Net 30",     dueDays: 30, description: "Payment due in 30 days" },
  { id: "PT4", name: "Net 60",     dueDays: 60, description: "Payment due in 60 days" },
  { id: "PT5", name: "Net 90",     dueDays: 90, description: "Payment due in 90 days" },
];

// ── Helper: build a line ──────────────────────────────────────────────────────
const mkLine = (id: string, item: string, desc: string, qty: number, price: number, taxPct: number): InvoiceLine => {
  const subtotal = qty * price;
  const taxAmount = Math.round(subtotal * taxPct) / 100;
  return { id, item, description: desc, qty, price, tax: (taxPct === 0 ? "None" : `${taxPct}%`) as TaxRate, subtotal, taxAmount, total: subtotal + taxAmount };
};

// ── Invoices ──────────────────────────────────────────────────────────────────
const buildInvoice = (id: string, customer: string, contract: string, date: string, dueDate: string, pt: PaymentTerms, status: InvoiceDocStatus, lines: InvoiceLine[], paid: number, note: string, shipmentCreated?: boolean): Invoice => {
  const subtotal = lines.reduce((s, l) => s + l.subtotal, 0);
  const taxTotal = lines.reduce((s, l) => s + l.taxAmount, 0);
  const amount = subtotal + taxTotal;
  return { id, type: "Customer Invoice", customer, contract, date, dueDate, paymentTerms: pt, status, lines, subtotal, taxTotal, amount, paid, debt: Math.max(0, amount - paid), note, shipmentCreated: !!shipmentCreated };
};

export const invoices: Invoice[] = [
  buildInvoice("INV-1001", "Acme Corp",            "CON-2024-001", "2026-03-01", "2026-03-31", "Net 30", "Done",    [mkLine("L1", "Laptop Pro 15\"", "15-inch business laptop", 5,  1299, 10), mkLine("L2", "Enterprise SW License", "Annual per-seat license", 10, 199, 0)],  8485, "Q1 delivery"),
  buildInvoice("INV-1002", "TechNova Ltd",          "CON-2024-002", "2026-03-05", "2026-04-04", "Net 30", "To Pay",  [mkLine("L1", "IT Support Package", "Annual support contract",  3, 2999, 0), mkLine("L2", "Cloud Storage 1TB",   "12-month subscription",   5, 240,  0)],  0,    "Annual renewal"),
  buildInvoice("INV-1003", "GlobalRetail Inc",      "CON-2025-003", "2026-02-15", "2026-03-15", "Net 30", "To Pay",  [mkLine("L1", "Monitor 27\" 4K",    "4K UHD display",          10,  549, 10), mkLine("L2", "USB-C Hub 7-in-1",     "7-port USB-C hub",        10, 59, 10)], 0,   "Overdue — follow up", false),
  buildInvoice("INV-1004", "BlueSky Partners",      "",             "2026-03-10", "2026-04-09", "Net 30", "To Pay",  [mkLine("L1", "Ergonomic Chair",    "Fully adjustable chair",   5,  449, 10)],                                                                              0,    ""),
  buildInvoice("INV-1005", "Sunrise Manufacturing", "CON-2024-005", "2026-03-12", "2026-04-11", "Net 30", "To Pay",  [mkLine("L1", "Standing Desk 60\"", "Electric adjustable desk", 8,  799, 10), mkLine("L2", "Ergonomic Chair",     "Office chair",            8, 449, 10)], 0,   "New office fit-out"),
  buildInvoice("INV-1006", "Vertex Solutions",      "",             "2026-02-20", "2026-03-20", "Net 30", "To Pay",  [mkLine("L1", "IT Support Package", "Support contract",         1, 2999, 0)],                                                                               0,    "Overdue"),
  buildInvoice("INV-1007", "PinnacleTech",          "CON-2025-007", "2026-03-15", "2026-04-14", "Net 30", "Draft",   [mkLine("L1", "Analytics Platform", "Business analytics",       1, 9500, 10), mkLine("L2", "Setup Fee",           "One-time setup",          1, 800, 10)],  0,   "Pending review"),
  buildInvoice("INV-1008", "Atlantic Logistics",    "CON-2024-008", "2026-03-18", "2026-04-17", "Net 30", "Done",    [mkLine("L1", "Supply Chain Suite", "12-month license",         1,14400, 0), mkLine("L2", "Training Package",     "On-site training days",   3, 1500, 10)], 18900, "Paid in full"),
  buildInvoice("INV-1009", "Nexus Dynamics",        "CON-2024-007", "2026-03-20", "2026-04-19", "Net 30", "To Pay",  [mkLine("L1", "Dev Tools License",  "Annual dev license",       5,  780, 0)],                                                                                0,   ""),
  buildInvoice("INV-1010", "Orion Enterprises",     "CON-2025-008", "2026-03-22", "2026-04-21", "Net 60", "Draft",   [mkLine("L1", "Logistics Suite",    "ERP logistics module",     1,18500, 0), mkLine("L2", "Implementation",       "Setup & migration",       1, 4500, 0)], 0,   ""),
];

// ── Bills ─────────────────────────────────────────────────────────────────────
const buildBill = (id: string, vendor: string, contract: string, date: string, dueDate: string, pt: PaymentTerms, status: InvoiceDocStatus, lines: InvoiceLine[], paid: number, note: string): Bill => {
  const subtotal = lines.reduce((s, l) => s + l.subtotal, 0);
  const taxTotal = lines.reduce((s, l) => s + l.taxAmount, 0);
  const amount = subtotal + taxTotal;
  return { id, type: "Supplier Bill", vendor, contract, date, dueDate, paymentTerms: pt, status, lines, subtotal, taxTotal, amount, paid, debt: Math.max(0, amount - paid), note };
};

export const bills: Bill[] = [
  buildBill("BILL-001", "Industrial Supplies Co", "SUP-2026-001", "2026-03-01", "2026-03-31", "Net 30", "Done",   [mkLine("L1", "Industrial Pump A200", "Pump unit",           2, 1200, 10), mkLine("L2", "Steel Pipe 2inch", "10m sections", 20, 85, 10)], 4290, "March supply"),
  buildBill("BILL-002", "TechParts Global",        "SUP-2026-002", "2026-03-05", "2026-04-04", "Net 30", "To Pay", [mkLine("L1", "Circuit Board CB-7",   "Electronics board",  10,  450, 10), mkLine("L2", "PLC Controller S7", "Automation ctrl", 2, 3800, 10)], 0,    ""),
  buildBill("BILL-003", "SafeGear Solutions",       "",             "2026-03-08", "2026-04-07", "Net 30", "To Pay", [mkLine("L1", "Safety Helmet XL",     "Hard hat PPE",       30,   38, 10), mkLine("L2", "Work Gloves pair",  "Safety gloves",   50,  6,  10)], 0,    ""),
  buildBill("BILL-004", "MetalWorks Ltd",           "SUP-2025-004", "2026-03-10", "2026-04-09", "Net 30", "To Pay", [mkLine("L1", "Steel Components",     "Custom fabricated parts", 100, 120, 10)], 0, "Rush order"),
  buildBill("BILL-005", "ElectroPro Inc",           "",             "2026-03-12", "2026-04-11", "Net 30", "Draft",  [mkLine("L1", "Electric Motor 5HP",   "Heavy motor unit",    5, 2200, 10)], 0, "Pending receipt"),
  buildBill("BILL-006", "ConsumPro Dist",           "SUP-2026-006", "2026-02-25", "2026-03-26", "Net 30", "Done",   [mkLine("L1", "Lubricant Oil 5L",     "Industrial lubricant", 50, 25, 0)], 1250, "Monthly consumables"),
  buildBill("BILL-007", "HeavyMach Corp",           "SUP-2025-007", "2026-03-15", "2026-04-14", "Net 30", "To Pay", [mkLine("L1", "CNC Milling Machine",  "Industrial CNC",      1, 86000, 10)], 0, "Major equipment purchase"),
  buildBill("BILL-008", "Office Supplies Ltd",      "",             "2026-03-18", "2026-04-17", "Net 15", "Done",   [mkLine("L1", "Office Stationery",    "Monthly supplies",    1,  480, 0)], 480, ""),
];

// ── Bill Correction ───────────────────────────────────────────────────────────
export const billCorrections: Bill[] = [
  {
    ...buildBill("BILL-002-C1", "TechParts Global", "SUP-2026-002", "2026-03-15", "2026-04-04", "Net 30", "To Pay",
      [mkLine("L1", "Circuit Board CB-7", "Correction — price adjustment", 10, 430, 10)], 0, "Price correction per supplier credit note"),
    originalBillId: "BILL-002",
    correctionMode: "Replacement",
  }
];

// ── Incoming Payments ─────────────────────────────────────────────────────────
export const incomingPayments: IncomingPayment[] = [
  { id: "IN-001", type: "Bank", date: "2026-03-08", number: "PMT-IN-001", amount: 8485,  partner: "Acme Corp",         partnerAccount: "ACME-BANK-001", company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "INV-1001 settlement", base: "INV-1001", status: "Done", matchStatus: "Matched",     matchedAmount: 8485,  matchedDocs: ["INV-1001"] },
  { id: "IN-002", type: "Bank", date: "2026-03-22", number: "PMT-IN-002", amount: 18900, partner: "Atlantic Logistics", partnerAccount: "ATL-BANK-001",  company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "INV-1008 full payment", base: "INV-1008", status: "Done", matchStatus: "Matched",  matchedAmount: 18900, matchedDocs: ["INV-1008"] },
  { id: "IN-003", type: "Cash", date: "2026-03-18", number: "PMT-IN-003", amount: 5000,  partner: "BlueSky Partners",  partnerAccount: "",              company: "NexaERP Corp", companyAccount: "NEXA-CASH-01",  note: "Partial advance",       base: "Advance",  status: "Done", matchStatus: "Not Matched", matchedAmount: 0,     matchedDocs: [] },
  { id: "IN-004", type: "Bank", date: "2026-03-25", number: "PMT-IN-004", amount: 3900,  partner: "Nexus Dynamics",    partnerAccount: "NEX-BANK-001",  company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "Partial payment INV-1009", base: "INV-1009", status: "Done", matchStatus: "Partial",  matchedAmount: 3900,  matchedDocs: ["INV-1009"] },
];

// ── Outgoing Payments ─────────────────────────────────────────────────────────
export const outgoingPayments: OutgoingPayment[] = [
  { id: "OUT-001", type: "Bank", date: "2026-03-12", number: "PMT-OUT-001", amount: 4290,  partner: "Industrial Supplies Co", partnerAccount: "INDSUP-BANK-01", company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "BILL-001 settlement",  base: "BILL-001", status: "Done",   matchStatus: "Matched", matchedAmount: 4290, matchedDocs: ["BILL-001"] },
  { id: "OUT-002", type: "Bank", date: "2026-03-08", number: "PMT-OUT-002", amount: 1250,  partner: "ConsumPro Dist",        partnerAccount: "CONPRO-BANK-01", company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "BILL-006 consumables", base: "BILL-006", status: "Done",   matchStatus: "Matched", matchedAmount: 1250, matchedDocs: ["BILL-006"] },
  { id: "OUT-003", type: "Bank", date: "2026-03-19", number: "PMT-OUT-003", amount: 480,   partner: "Office Supplies Ltd",   partnerAccount: "",               company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "BILL-008 office supplies", base: "BILL-008", status: "Done", matchStatus: "Matched", matchedAmount: 480,  matchedDocs: ["BILL-008"] },
  { id: "OUT-004", type: "Bank", date: "2026-03-28", number: "PMT-OUT-004", amount: 12000, partner: "MetalWorks Ltd",        partnerAccount: "METAL-BANK-01",  company: "NexaERP Corp", companyAccount: "NEXA-MAIN-USD", note: "Partial advance on BILL-004", base: "BILL-004", status: "To Pay", matchStatus: "Partial", matchedAmount: 12000, matchedDocs: ["BILL-004"] },
];

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  debit: number;
  credit: number;
  account: string;
}

export const journalEntries: JournalEntry[] = [
  { id: "JE-001", date: "2026-03-01", description: "Sales Revenue", debit: 0, credit: 45000, account: "Revenue" },
  { id: "JE-002", date: "2026-03-01", description: "Accounts Receivable", debit: 45000, credit: 0, account: "Assets" },
  { id: "JE-003", date: "2026-03-03", description: "Office Rent", debit: 8500, credit: 0, account: "Expenses" },
  { id: "JE-004", date: "2026-03-03", description: "Cash", debit: 0, credit: 8500, account: "Assets" },
  { id: "JE-005", date: "2026-03-05", description: "Payroll Expense", debit: 62000, credit: 0, account: "Expenses" },
  { id: "JE-006", date: "2026-03-05", description: "Cash", debit: 0, credit: 62000, account: "Assets" },
  { id: "JE-007", date: "2026-03-08", description: "Inventory Purchase", debit: 18000, credit: 0, account: "Assets" },
  { id: "JE-008", date: "2026-03-08", description: "Accounts Payable", debit: 0, credit: 18000, account: "Liabilities" },
];

// ─── INVENTORY ────────────────────────────────────────────────────────────────
export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  unitCost: number;
  location: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
}

export const inventoryItems: InventoryItem[] = [
  { id: "P001", name: "Industrial Pump A200", sku: "IPA-200", category: "Machinery", quantity: 45, reorderLevel: 10, unitCost: 1200, location: "Warehouse A", status: "In Stock" },
  { id: "P002", name: "Bolt Set M10 (100pc)", sku: "BSM-010", category: "Hardware", quantity: 8, reorderLevel: 50, unitCost: 12, location: "Shelf B3", status: "Low Stock" },
  { id: "P003", name: "Circuit Board CB-7", sku: "CBR-007", category: "Electronics", quantity: 0, reorderLevel: 20, unitCost: 450, location: "Warehouse B", status: "Out of Stock" },
  { id: "P004", name: "Safety Helmet XL", sku: "SHX-001", category: "Safety", quantity: 120, reorderLevel: 30, unitCost: 38, location: "Shelf C1", status: "In Stock" },
  { id: "P005", name: "Lubricant Oil 5L", sku: "LOL-005", category: "Consumables", quantity: 62, reorderLevel: 20, unitCost: 25, location: "Storage D", status: "In Stock" },
  { id: "P006", name: "Steel Pipe 2inch", sku: "STP-002", category: "Raw Materials", quantity: 5, reorderLevel: 25, unitCost: 85, location: "Yard 1", status: "Low Stock" },
  { id: "P007", name: "Electric Motor 5HP", sku: "EMT-005", category: "Machinery", quantity: 18, reorderLevel: 5, unitCost: 2200, location: "Warehouse A", status: "In Stock" },
  { id: "P008", name: "Rubber Gasket Kit", sku: "RGK-001", category: "Hardware", quantity: 340, reorderLevel: 100, unitCost: 8, location: "Shelf B5", status: "In Stock" },
  { id: "P009", name: "PLC Controller S7", sku: "PLC-S07", category: "Electronics", quantity: 3, reorderLevel: 10, unitCost: 3800, location: "Warehouse B", status: "Low Stock" },
  { id: "P010", name: "Work Gloves (pair)", sku: "WGP-001", category: "Safety", quantity: 0, reorderLevel: 50, unitCost: 6, location: "Shelf C2", status: "Out of Stock" },
];

// ─── CRM / SALES ──────────────────────────────────────────────────────────────
export type LeadStatus = "New" | "Contacted" | "Qualified" | "Proposal" | "Won" | "Lost";

/** CRM — Contact (individual person, linked to an Account) */
export interface CrmContact {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
  company: string;          // denormalized for quick display
  accountId: string;
  email: string;
  phone: string;
  owner: string;
  lastActivity: string;     // ISO date
  status: "Active" | "Inactive";
  createdAt: string;
}

/** CRM — Account (company / organization) */
export interface CrmAccount {
  id: string;
  name: string;
  industry: string;
  type: "Prospect" | "Customer" | "Partner" | "Vendor";
  employees: number;
  annualRevenue: number;
  owner: string;
  phone: string;
  website: string;
  country: string;
  status: "Active" | "Inactive";
  createdAt: string;
}

/** CRM — Opportunity (deal linked to an account + contact) */
export type OpportunityStage = "Prospecting" | "Qualification" | "Needs Analysis" | "Value Proposition" | "Decision" | "Closed Won" | "Closed Lost";
export interface Opportunity {
  id: string;
  name: string;
  accountId: string;
  accountName: string;
  contactId: string;
  contactName: string;
  stage: OpportunityStage;
  value: number;
  probability: number;       // 0–100
  closeDate: string;
  owner: string;
  createdAt: string;
}

/** CRM — Activity (call, email, meeting, task) */
export type ActivityType = "Call" | "Email" | "Meeting" | "Task" | "Demo";
export type ActivityOutcome = "Completed" | "Scheduled" | "No Answer" | "Left Voicemail" | "Cancelled";
export interface CrmActivity {
  id: string;
  type: ActivityType;
  subject: string;
  contactId: string;
  contactName: string;
  accountName: string;
  owner: string;
  date: string;
  outcome: ActivityOutcome;
  notes: string;
}

/** CRM — Support Case */
export type CaseStatus = "Open" | "In Progress" | "Pending Customer" | "Resolved" | "Closed";
export type CasePriority = "Low" | "Medium" | "High" | "Critical";
export interface SupportCase {
  id: string;
  subject: string;
  accountId: string;
  accountName: string;
  contactName: string;
  status: CaseStatus;
  priority: CasePriority;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  description: string;
}

/** Sales — Quote */
export type QuoteStatus = "Draft" | "Sent" | "Accepted" | "Rejected" | "Expired";
export interface Quote {
  id: string;
  opportunityId: string;
  accountName: string;
  contactName: string;
  status: QuoteStatus;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  validUntil: string;
  owner: string;
  createdAt: string;
}

/** Sales — Forecast (monthly quota vs actuals per rep) */
export interface SalesForecast {
  month: string;
  quota: number;
  actual: number;
  pipeline: number;
}

/** Sales rep performance */
export interface SalesRep {
  id: string;
  name: string;
  territory: string;
  quota: number;
  actualClosed: number;
  openPipeline: number;
  dealsWon: number;
  dealsLost: number;
  avgDealSize: number;
}

// ── Leads (kept for backward compat) ──────────────────────────────────────────
export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  value: number;
  status: LeadStatus;
  owner: string;
  createdAt: string;
}

export const leads: Lead[] = [
  { id: "L001", name: "Marcus Reid", company: "Acme Corp", email: "m.reid@acme.com", phone: "+1-555-0101", value: 85000, status: "Won", owner: "Sarah Kim", createdAt: "2026-01-10" },
  { id: "L002", name: "Priya Sharma", company: "TechNova Ltd", email: "p.sharma@technova.com", phone: "+1-555-0102", value: 42000, status: "Proposal", owner: "James Carter", createdAt: "2026-01-25" },
  { id: "L003", name: "Carlos Vega", company: "GlobalRetail Inc", email: "c.vega@globalretail.com", phone: "+1-555-0103", value: 130000, status: "Qualified", owner: "Sarah Kim", createdAt: "2026-02-01" },
  { id: "L004", name: "Aisha Nwosu", company: "BlueSky Partners", email: "a.nwosu@bluesky.com", phone: "+1-555-0104", value: 25000, status: "Contacted", owner: "Mike Torres", createdAt: "2026-02-14" },
  { id: "L005", name: "Tom Lindqvist", company: "Sunrise Manufacturing", email: "t.lindq@sunrise.com", phone: "+1-555-0105", value: 200000, status: "Proposal", owner: "James Carter", createdAt: "2026-02-20" },
  { id: "L006", name: "Elena Novak", company: "Vertex Solutions", email: "e.novak@vertex.com", phone: "+1-555-0106", value: 15000, status: "New", owner: "Mike Torres", createdAt: "2026-03-01" },
  { id: "L007", name: "Kwame Asante", company: "Nexus Dynamics", email: "k.asante@nexus.com", phone: "+1-555-0107", value: 78000, status: "Won", owner: "Sarah Kim", createdAt: "2026-03-05" },
  { id: "L008", name: "Sophie Müller", company: "Orion Enterprises", email: "s.muller@orion.com", phone: "+1-555-0108", value: 55000, status: "Lost", owner: "James Carter", createdAt: "2026-03-10" },
  { id: "L009", name: "Raj Patel", company: "PinnacleTech", email: "r.patel@pinnacle.com", phone: "+1-555-0109", value: 95000, status: "Qualified", owner: "Mike Torres", createdAt: "2026-03-15" },
  { id: "L010", name: "Nina Bergström", company: "Atlantic Logistics", email: "n.berg@atlantic.com", phone: "+1-555-0110", value: 32000, status: "Contacted", owner: "Sarah Kim", createdAt: "2026-03-20" },
];

export const salesPipelineData = [
  { stage: "Prospecting", count: 3, value: 145000 },
  { stage: "Qualification", count: 4, value: 310000 },
  { stage: "Needs Analysis", count: 3, value: 255000 },
  { stage: "Value Proposition", count: 3, value: 420000 },
  { stage: "Decision", count: 2, value: 295000 },
  { stage: "Closed Won", count: 4, value: 498000 },
  { stage: "Closed Lost", count: 2, value: 110000 },
];

// ── CRM Accounts ──────────────────────────────────────────────────────────────
export const crmAccounts: CrmAccount[] = [
  { id: "ACC001", name: "Acme Corp", industry: "Manufacturing", type: "Customer", employees: 520, annualRevenue: 48000000, owner: "Sarah Kim", phone: "+1-555-1001", website: "acmecorp.com", country: "USA", status: "Active", createdAt: "2024-03-15" },
  { id: "ACC002", name: "TechNova Ltd", industry: "Technology", type: "Customer", employees: 180, annualRevenue: 22000000, owner: "James Carter", phone: "+1-555-1002", website: "technova.com", country: "USA", status: "Active", createdAt: "2024-05-20" },
  { id: "ACC003", name: "GlobalRetail Inc", industry: "Retail", type: "Prospect", employees: 1200, annualRevenue: 150000000, owner: "Sarah Kim", phone: "+1-555-1003", website: "globalretail.com", country: "USA", status: "Active", createdAt: "2025-01-10" },
  { id: "ACC004", name: "BlueSky Partners", industry: "Financial Services", type: "Prospect", employees: 95, annualRevenue: 18000000, owner: "Mike Torres", phone: "+1-555-1004", website: "bluesky.com", country: "Canada", status: "Active", createdAt: "2025-02-14" },
  { id: "ACC005", name: "Sunrise Manufacturing", industry: "Manufacturing", type: "Customer", employees: 670, annualRevenue: 85000000, owner: "James Carter", phone: "+1-555-1005", website: "sunrisemfg.com", country: "USA", status: "Active", createdAt: "2024-11-05" },
  { id: "ACC006", name: "Vertex Solutions", industry: "Consulting", type: "Partner", employees: 45, annualRevenue: 7500000, owner: "Mike Torres", phone: "+1-555-1006", website: "vertexsol.com", country: "UK", status: "Active", createdAt: "2025-03-01" },
  { id: "ACC007", name: "Nexus Dynamics", industry: "Technology", type: "Customer", employees: 320, annualRevenue: 55000000, owner: "Sarah Kim", phone: "+1-555-1007", website: "nexusdyn.com", country: "USA", status: "Active", createdAt: "2024-07-18" },
  { id: "ACC008", name: "Orion Enterprises", industry: "Logistics", type: "Prospect", employees: 280, annualRevenue: 35000000, owner: "James Carter", phone: "+1-555-1008", website: "orionent.com", country: "Australia", status: "Inactive", createdAt: "2025-01-22" },
  { id: "ACC009", name: "PinnacleTech", industry: "Technology", type: "Prospect", employees: 150, annualRevenue: 28000000, owner: "Mike Torres", phone: "+1-555-1009", website: "pinnacletech.io", country: "USA", status: "Active", createdAt: "2025-03-08" },
  { id: "ACC010", name: "Atlantic Logistics", industry: "Logistics", type: "Customer", employees: 440, annualRevenue: 62000000, owner: "Sarah Kim", phone: "+1-555-1010", website: "atlanticlog.com", country: "USA", status: "Active", createdAt: "2024-09-30" },
];

// ── CRM Contacts ──────────────────────────────────────────────────────────────
export const crmContacts: CrmContact[] = [
  { id: "CON001", firstName: "Marcus", lastName: "Reid", title: "VP of Operations", company: "Acme Corp", accountId: "ACC001", email: "m.reid@acme.com", phone: "+1-555-0101", owner: "Sarah Kim", lastActivity: "2026-03-18", status: "Active", createdAt: "2024-03-15" },
  { id: "CON002", firstName: "Priya", lastName: "Sharma", title: "CTO", company: "TechNova Ltd", accountId: "ACC002", email: "p.sharma@technova.com", phone: "+1-555-0102", owner: "James Carter", lastActivity: "2026-03-22", status: "Active", createdAt: "2024-05-20" },
  { id: "CON003", firstName: "Carlos", lastName: "Vega", title: "Director of Procurement", company: "GlobalRetail Inc", accountId: "ACC003", email: "c.vega@globalretail.com", phone: "+1-555-0103", owner: "Sarah Kim", lastActivity: "2026-03-25", status: "Active", createdAt: "2025-01-10" },
  { id: "CON004", firstName: "Aisha", lastName: "Nwosu", title: "CFO", company: "BlueSky Partners", accountId: "ACC004", email: "a.nwosu@bluesky.com", phone: "+1-555-0104", owner: "Mike Torres", lastActivity: "2026-03-10", status: "Active", createdAt: "2025-02-14" },
  { id: "CON005", firstName: "Tom", lastName: "Lindqvist", title: "CEO", company: "Sunrise Manufacturing", accountId: "ACC005", email: "t.lindq@sunrise.com", phone: "+1-555-0105", owner: "James Carter", lastActivity: "2026-03-28", status: "Active", createdAt: "2024-11-05" },
  { id: "CON006", firstName: "Elena", lastName: "Novak", title: "Head of IT", company: "Vertex Solutions", accountId: "ACC006", email: "e.novak@vertex.com", phone: "+1-555-0106", owner: "Mike Torres", lastActivity: "2026-02-20", status: "Active", createdAt: "2025-03-01" },
  { id: "CON007", firstName: "Kwame", lastName: "Asante", title: "VP of Engineering", company: "Nexus Dynamics", accountId: "ACC007", email: "k.asante@nexus.com", phone: "+1-555-0107", owner: "Sarah Kim", lastActivity: "2026-03-30", status: "Active", createdAt: "2024-07-18" },
  { id: "CON008", firstName: "Sophie", lastName: "Müller", title: "Purchasing Manager", company: "Orion Enterprises", accountId: "ACC008", email: "s.muller@orion.com", phone: "+1-555-0108", owner: "James Carter", lastActivity: "2026-01-15", status: "Inactive", createdAt: "2025-01-22" },
  { id: "CON009", firstName: "Raj", lastName: "Patel", title: "Director of Technology", company: "PinnacleTech", accountId: "ACC009", email: "r.patel@pinnacle.com", phone: "+1-555-0109", owner: "Mike Torres", lastActivity: "2026-03-27", status: "Active", createdAt: "2025-03-08" },
  { id: "CON010", firstName: "Nina", lastName: "Bergström", title: "Supply Chain Director", company: "Atlantic Logistics", accountId: "ACC010", email: "n.berg@atlantic.com", phone: "+1-555-0110", owner: "Sarah Kim", lastActivity: "2026-03-20", status: "Active", createdAt: "2024-09-30" },
  { id: "CON011", firstName: "David", lastName: "Chen", title: "Operations Manager", company: "Acme Corp", accountId: "ACC001", email: "d.chen@acme.com", phone: "+1-555-0111", owner: "Sarah Kim", lastActivity: "2026-03-12", status: "Active", createdAt: "2024-06-01" },
  { id: "CON012", firstName: "Laura", lastName: "Sánchez", title: "Head of Finance", company: "GlobalRetail Inc", accountId: "ACC003", email: "l.sanchez@globalretail.com", phone: "+1-555-0112", owner: "James Carter", lastActivity: "2026-03-05", status: "Active", createdAt: "2025-02-01" },
];

// ── CRM Opportunities ─────────────────────────────────────────────────────────
export const crmOpportunities: Opportunity[] = [
  { id: "OPP001", name: "Acme ERP Expansion", accountId: "ACC001", accountName: "Acme Corp", contactId: "CON001", contactName: "Marcus Reid", stage: "Closed Won", value: 85000, probability: 100, closeDate: "2026-02-28", owner: "Sarah Kim", createdAt: "2026-01-10" },
  { id: "OPP002", name: "TechNova Cloud Migration", accountId: "ACC002", accountName: "TechNova Ltd", contactId: "CON002", contactName: "Priya Sharma", stage: "Value Proposition", value: 42000, probability: 60, closeDate: "2026-04-30", owner: "James Carter", createdAt: "2026-01-25" },
  { id: "OPP003", name: "GlobalRetail Platform Deal", accountId: "ACC003", accountName: "GlobalRetail Inc", contactId: "CON003", contactName: "Carlos Vega", stage: "Needs Analysis", value: 130000, probability: 45, closeDate: "2026-05-15", owner: "Sarah Kim", createdAt: "2026-02-01" },
  { id: "OPP004", name: "BlueSky Finance Module", accountId: "ACC004", accountName: "BlueSky Partners", contactId: "CON004", contactName: "Aisha Nwosu", stage: "Qualification", value: 25000, probability: 30, closeDate: "2026-06-01", owner: "Mike Torres", createdAt: "2026-02-14" },
  { id: "OPP005", name: "Sunrise MES Integration", accountId: "ACC005", accountName: "Sunrise Manufacturing", contactId: "CON005", contactName: "Tom Lindqvist", stage: "Decision", value: 200000, probability: 75, closeDate: "2026-04-15", owner: "James Carter", createdAt: "2026-02-20" },
  { id: "OPP006", name: "Vertex IT Consulting Package", accountId: "ACC006", accountName: "Vertex Solutions", contactId: "CON006", contactName: "Elena Novak", stage: "Prospecting", value: 15000, probability: 20, closeDate: "2026-07-01", owner: "Mike Torres", createdAt: "2026-03-01" },
  { id: "OPP007", name: "Nexus Dev Tools License", accountId: "ACC007", accountName: "Nexus Dynamics", contactId: "CON007", contactName: "Kwame Asante", stage: "Closed Won", value: 78000, probability: 100, closeDate: "2026-03-15", owner: "Sarah Kim", createdAt: "2026-03-05" },
  { id: "OPP008", name: "Orion Logistics Suite", accountId: "ACC008", accountName: "Orion Enterprises", contactId: "CON008", contactName: "Sophie Müller", stage: "Closed Lost", value: 55000, probability: 0, closeDate: "2026-03-20", owner: "James Carter", createdAt: "2026-03-10" },
  { id: "OPP009", name: "PinnacleTech Analytics", accountId: "ACC009", accountName: "PinnacleTech", contactId: "CON009", contactName: "Raj Patel", stage: "Qualification", value: 95000, probability: 35, closeDate: "2026-05-30", owner: "Mike Torres", createdAt: "2026-03-15" },
  { id: "OPP010", name: "Atlantic Supply Chain Tracker", accountId: "ACC010", accountName: "Atlantic Logistics", contactId: "CON010", contactName: "Nina Bergström", stage: "Needs Analysis", value: 32000, probability: 40, closeDate: "2026-06-15", owner: "Sarah Kim", createdAt: "2026-03-20" },
  { id: "OPP011", name: "Acme HR Full Module", accountId: "ACC001", accountName: "Acme Corp", contactId: "CON011", contactName: "David Chen", stage: "Value Proposition", value: 120000, probability: 65, closeDate: "2026-05-01", owner: "Sarah Kim", createdAt: "2026-02-10" },
  { id: "OPP012", name: "GlobalRetail Finance Upgrade", accountId: "ACC003", accountName: "GlobalRetail Inc", contactId: "CON012", contactName: "Laura Sánchez", stage: "Decision", value: 95000, probability: 80, closeDate: "2026-04-20", owner: "James Carter", createdAt: "2026-03-01" },
];

// ── CRM Activities ─────────────────────────────────────────────────────────────
export const crmActivities: CrmActivity[] = [
  { id: "ACT001", type: "Call", subject: "Discovery call — ERP needs", contactId: "CON003", contactName: "Carlos Vega", accountName: "GlobalRetail Inc", owner: "Sarah Kim", date: "2026-03-25", outcome: "Completed", notes: "Discussed 3 modules. Follow up with proposal next week." },
  { id: "ACT002", type: "Email", subject: "Sent pricing proposal", contactId: "CON002", contactName: "Priya Sharma", accountName: "TechNova Ltd", owner: "James Carter", date: "2026-03-22", outcome: "Completed", notes: "Proposal for cloud migration package sent." },
  { id: "ACT003", type: "Meeting", subject: "On-site demo", contactId: "CON005", contactName: "Tom Lindqvist", accountName: "Sunrise Manufacturing", owner: "James Carter", date: "2026-03-28", outcome: "Completed", notes: "Full product demo, very positive reaction. Decision expected in 2 weeks." },
  { id: "ACT004", type: "Call", subject: "Follow-up after proposal", contactId: "CON004", contactName: "Aisha Nwosu", accountName: "BlueSky Partners", owner: "Mike Torres", date: "2026-03-10", outcome: "No Answer", notes: "Left voicemail, send email follow-up." },
  { id: "ACT005", type: "Demo", subject: "Analytics platform walkthrough", contactId: "CON009", contactName: "Raj Patel", accountName: "PinnacleTech", owner: "Mike Torres", date: "2026-03-27", outcome: "Completed", notes: "Showed reporting dashboards and AI insights. Very interested." },
  { id: "ACT006", type: "Email", subject: "Introduction email", contactId: "CON006", contactName: "Elena Novak", accountName: "Vertex Solutions", owner: "Mike Torres", date: "2026-03-01", outcome: "Completed", notes: "Initial outreach to schedule a discovery call." },
  { id: "ACT007", type: "Meeting", subject: "Contract negotiation", contactId: "CON007", contactName: "Kwame Asante", accountName: "Nexus Dynamics", owner: "Sarah Kim", date: "2026-03-12", outcome: "Completed", notes: "Terms agreed. Contract signed." },
  { id: "ACT008", type: "Call", subject: "Quarterly business review", contactId: "CON001", contactName: "Marcus Reid", accountName: "Acme Corp", owner: "Sarah Kim", date: "2026-03-18", outcome: "Completed", notes: "Customer satisfied with ERP. Upsell opportunity identified." },
  { id: "ACT009", type: "Task", subject: "Prepare technical proposal", contactId: "CON012", contactName: "Laura Sánchez", accountName: "GlobalRetail Inc", owner: "James Carter", date: "2026-04-01", outcome: "Scheduled", notes: "Need to include finance module pricing breakdown." },
  { id: "ACT010", type: "Call", subject: "Supply chain module overview", contactId: "CON010", contactName: "Nina Bergström", accountName: "Atlantic Logistics", owner: "Sarah Kim", date: "2026-03-20", outcome: "Completed", notes: "Intro to supply chain tracker. Requested sandbox access." },
  { id: "ACT011", type: "Email", subject: "Decision deadline reminder", contactId: "CON011", contactName: "David Chen", accountName: "Acme Corp", owner: "Sarah Kim", date: "2026-03-29", outcome: "Completed", notes: "Reminder sent for HR module decision." },
  { id: "ACT012", type: "Demo", subject: "Finance module live demo", contactId: "CON003", contactName: "Carlos Vega", accountName: "GlobalRetail Inc", owner: "Sarah Kim", date: "2026-03-30", outcome: "Scheduled", notes: "Demo scheduled for full executive team." },
];

// ── CRM Support Cases ─────────────────────────────────────────────────────────
export const supportCases: SupportCase[] = [
  { id: "CASE001", subject: "Data import failure on inventory module", accountId: "ACC001", accountName: "Acme Corp", contactName: "Marcus Reid", status: "In Progress", priority: "High", assignedTo: "Sarah Kim", createdAt: "2026-03-20", updatedAt: "2026-03-25", description: "Customer reports that bulk CSV import fails with 500+ rows." },
  { id: "CASE002", subject: "Report export producing blank PDFs", accountId: "ACC007", accountName: "Nexus Dynamics", contactName: "Kwame Asante", status: "Open", priority: "Medium", assignedTo: "James Carter", createdAt: "2026-03-22", updatedAt: "2026-03-22", description: "Finance reports export as blank when date range exceeds 90 days." },
  { id: "CASE003", subject: "User permissions not applying correctly", accountId: "ACC002", accountName: "TechNova Ltd", contactName: "Priya Sharma", status: "Pending Customer", priority: "High", assignedTo: "Mike Torres", createdAt: "2026-03-15", updatedAt: "2026-03-28", description: "New users created with admin role have no access to HR module." },
  { id: "CASE004", subject: "Email notification delays", accountId: "ACC005", accountName: "Sunrise Manufacturing", contactName: "Tom Lindqvist", status: "Resolved", priority: "Low", assignedTo: "Sarah Kim", createdAt: "2026-03-08", updatedAt: "2026-03-18", description: "Approval workflow emails delayed by 15–30 minutes." },
  { id: "CASE005", subject: "Dashboard KPIs showing incorrect totals", accountId: "ACC010", accountName: "Atlantic Logistics", contactName: "Nina Bergström", status: "Open", priority: "Critical", assignedTo: "James Carter", createdAt: "2026-03-28", updatedAt: "2026-03-28", description: "Monthly revenue chart shows double the actual value since last update." },
  { id: "CASE006", subject: "Integration sync failure with accounting software", accountId: "ACC003", accountName: "GlobalRetail Inc", contactName: "Carlos Vega", status: "In Progress", priority: "High", assignedTo: "Mike Torres", createdAt: "2026-03-24", updatedAt: "2026-03-29", description: "QuickBooks sync fails at midnight daily job." },
  { id: "CASE007", subject: "Mobile app cannot load on iOS 17", accountId: "ACC009", accountName: "PinnacleTech", contactName: "Raj Patel", status: "Open", priority: "Medium", assignedTo: "Sarah Kim", createdAt: "2026-03-26", updatedAt: "2026-03-26", description: "App freezes on login screen on devices running iOS 17.3+." },
  { id: "CASE008", subject: "Payroll export to bank rejecting file format", accountId: "ACC004", accountName: "BlueSky Partners", contactName: "Aisha Nwosu", status: "Closed", priority: "High", assignedTo: "James Carter", createdAt: "2026-03-01", updatedAt: "2026-03-10", description: "ACH file format was outdated. Fixed by updating export template." },
];

// ── Sales Quotes ──────────────────────────────────────────────────────────────
export const salesQuotes: Quote[] = [
  { id: "QT001", opportunityId: "OPP002", accountName: "TechNova Ltd", contactName: "Priya Sharma", status: "Sent", subtotal: 42000, discount: 2000, tax: 3200, total: 43200, validUntil: "2026-04-30", owner: "James Carter", createdAt: "2026-03-22" },
  { id: "QT002", opportunityId: "OPP003", accountName: "GlobalRetail Inc", contactName: "Carlos Vega", status: "Draft", subtotal: 130000, discount: 5000, tax: 10000, total: 135000, validUntil: "2026-05-15", owner: "Sarah Kim", createdAt: "2026-03-25" },
  { id: "QT003", opportunityId: "OPP005", accountName: "Sunrise Manufacturing", contactName: "Tom Lindqvist", status: "Accepted", subtotal: 200000, discount: 10000, tax: 15200, total: 205200, validUntil: "2026-04-10", owner: "James Carter", createdAt: "2026-03-20" },
  { id: "QT004", opportunityId: "OPP009", accountName: "PinnacleTech", contactName: "Raj Patel", status: "Draft", subtotal: 95000, discount: 0, tax: 7600, total: 102600, validUntil: "2026-06-01", owner: "Mike Torres", createdAt: "2026-03-27" },
  { id: "QT005", opportunityId: "OPP011", accountName: "Acme Corp", contactName: "David Chen", status: "Sent", subtotal: 120000, discount: 8000, tax: 8960, total: 120960, validUntil: "2026-05-01", owner: "Sarah Kim", createdAt: "2026-03-28" },
  { id: "QT006", opportunityId: "OPP004", accountName: "BlueSky Partners", contactName: "Aisha Nwosu", status: "Rejected", subtotal: 25000, discount: 0, tax: 2000, total: 27000, validUntil: "2026-03-31", owner: "Mike Torres", createdAt: "2026-03-01" },
  { id: "QT007", opportunityId: "OPP012", accountName: "GlobalRetail Inc", contactName: "Laura Sánchez", status: "Draft", subtotal: 95000, discount: 5000, tax: 7200, total: 97200, validUntil: "2026-04-25", owner: "James Carter", createdAt: "2026-03-30" },
  { id: "QT008", opportunityId: "OPP010", accountName: "Atlantic Logistics", contactName: "Nina Bergström", status: "Expired", subtotal: 32000, discount: 0, tax: 2560, total: 34560, validUntil: "2026-03-15", owner: "Sarah Kim", createdAt: "2026-02-20" },
];

// ── Sales Forecasting ─────────────────────────────────────────────────────────
export const salesForecastData: SalesForecast[] = [
  { month: "Jan", quota: 200000, actual: 185000, pipeline: 220000 },
  { month: "Feb", quota: 200000, actual: 210000, pipeline: 250000 },
  { month: "Mar", quota: 220000, actual: 163000, pipeline: 498000 },
  { month: "Apr", quota: 220000, actual: 0, pipeline: 452000 },
  { month: "May", quota: 250000, actual: 0, pipeline: 347000 },
  { month: "Jun", quota: 250000, actual: 0, pipeline: 120000 },
];

export const salesReps: SalesRep[] = [
  { id: "REP001", name: "Sarah Kim", territory: "Northeast", quota: 350000, actualClosed: 241000, openPipeline: 377000, dealsWon: 5, dealsLost: 1, avgDealSize: 48200 },
  { id: "REP002", name: "James Carter", territory: "Southeast", quota: 320000, actualClosed: 295200, openPipeline: 405000, dealsWon: 4, dealsLost: 2, avgDealSize: 73800 },
  { id: "REP003", name: "Mike Torres", territory: "West", quota: 280000, actualClosed: 225000, openPipeline: 135000, dealsWon: 3, dealsLost: 1, avgDealSize: 75000 },
];

// ─── PRODUCT CATALOG (SKUs) ───────────────────────────────────────────────────
export type SkuClass = "Physical" | "Digital" | "Service" | "Bundle";
export type SkuStatus = "Active" | "Draft" | "Discontinued";
export type SkuFieldType = "Text" | "Number" | "Boolean" | "Date" | "Select" | "URL" | "Currency";
export type SkuRelationType = "Accessory" | "Variant" | "Component" | "Compatible" | "Replacement" | "Includes" | "Alternative" | "Complementary";

export interface SkuFieldDef {
  id: string;
  name: string;           // camelCase key
  label: string;          // display name
  fieldType: SkuFieldType;
  required: boolean;
  options?: string[];     // for Select type
  defaultValue?: string;
  description?: string;
}

export interface SkuRelationDef {
  id: string;
  relationType: SkuRelationType;
  targetSkuId: string;
  targetSkuCode: string;
  targetSkuName: string;
  notes: string;
}

export interface Sku {
  id: string;
  code: string;
  name: string;
  label: string;
  description: string;
  category: string;
  skuClass: SkuClass;
  status: SkuStatus;
  color: string;
  icon: string;
  cost: number;
  price: number;
  unit: string;
  isActive: boolean;
  isTaxable: boolean;
  isTrackable: boolean;
  isSerializable: boolean;
  fields: SkuFieldDef[];
  relations: SkuRelationDef[];
  createdAt: string;
}

export const skus: Sku[] = [
  {
    id: "SKU001", code: "SKU-001", name: "Laptop Pro 15\"", label: "Laptop",
    description: "High-performance 15-inch business laptop", category: "Electronics",
    skuClass: "Physical", status: "Active", color: "#2196f3", icon: "💻",
    cost: 850, price: 1299, unit: "ea", isActive: true, isTaxable: true, isTrackable: true, isSerializable: true, createdAt: "2024-01-15",
    fields: [
      { id: "F001-1", name: "brand", label: "Brand", fieldType: "Text", required: true, description: "Manufacturer brand" },
      { id: "F001-2", name: "screenSize", label: "Screen Size", fieldType: "Text", required: true, defaultValue: "15.6\"" },
      { id: "F001-3", name: "ram", label: "RAM", fieldType: "Select", required: true, options: ["8GB", "16GB", "32GB", "64GB"], defaultValue: "16GB" },
      { id: "F001-4", name: "storage", label: "Storage", fieldType: "Select", required: true, options: ["256GB", "512GB", "1TB", "2TB"], defaultValue: "512GB" },
      { id: "F001-5", name: "color", label: "Color", fieldType: "Select", required: false, options: ["Silver", "Space Gray", "Black", "White"] },
      { id: "F001-6", name: "weightKg", label: "Weight (kg)", fieldType: "Number", required: false },
      { id: "F001-7", name: "warrantyYears", label: "Warranty (Years)", fieldType: "Select", required: false, options: ["1", "2", "3"], defaultValue: "1" },
    ],
    relations: [
      { id: "R001-1", relationType: "Accessory", targetSkuId: "SKU002", targetSkuCode: "SKU-002", targetSkuName: "Wireless Mouse", notes: "Compatible accessory" },
      { id: "R001-2", relationType: "Compatible", targetSkuId: "SKU003", targetSkuCode: "SKU-003", targetSkuName: "USB-C Hub 7-in-1", notes: "Tested and verified" },
      { id: "R001-3", relationType: "Compatible", targetSkuId: "SKU010", targetSkuCode: "SKU-010", targetSkuName: "Monitor 27\" 4K", notes: "Full resolution support" },
    ],
  },
  {
    id: "SKU002", code: "SKU-002", name: "Wireless Mouse", label: "Mouse",
    description: "Ergonomic wireless mouse with long battery life", category: "Electronics",
    skuClass: "Physical", status: "Active", color: "#9c27b0", icon: "🖱️",
    cost: 18, price: 45, unit: "ea", isActive: true, isTaxable: true, isTrackable: true, isSerializable: false, createdAt: "2024-01-20",
    fields: [
      { id: "F002-1", name: "brand", label: "Brand", fieldType: "Text", required: true },
      { id: "F002-2", name: "maxDpi", label: "Max DPI", fieldType: "Number", required: false, defaultValue: "1600" },
      { id: "F002-3", name: "connectivity", label: "Connectivity", fieldType: "Select", required: true, options: ["USB Dongle", "Bluetooth", "Both"], defaultValue: "USB Dongle" },
      { id: "F002-4", name: "color", label: "Color", fieldType: "Text", required: false },
      { id: "F002-5", name: "batteryLifeDays", label: "Battery Life (Days)", fieldType: "Number", required: false, defaultValue: "180" },
    ],
    relations: [
      { id: "R002-1", relationType: "Complementary", targetSkuId: "SKU001", targetSkuCode: "SKU-001", targetSkuName: "Laptop Pro 15\"", notes: "Frequently bought together" },
    ],
  },
  {
    id: "SKU003", code: "SKU-003", name: "USB-C Hub 7-in-1", label: "USB Hub",
    description: "7-port USB-C hub with 4K HDMI and 100W PD", category: "Electronics",
    skuClass: "Physical", status: "Active", color: "#ff9800", icon: "🔌",
    cost: 22, price: 59, unit: "ea", isActive: true, isTaxable: true, isTrackable: true, isSerializable: false, createdAt: "2024-02-05",
    fields: [
      { id: "F003-1", name: "brand", label: "Brand", fieldType: "Text", required: true },
      { id: "F003-2", name: "totalPorts", label: "Total Ports", fieldType: "Number", required: true, defaultValue: "7" },
      { id: "F003-3", name: "maxPowerDelivery", label: "Max Power Delivery (W)", fieldType: "Number", required: false, defaultValue: "100" },
      { id: "F003-4", name: "compatibleOs", label: "Compatible OS", fieldType: "Select", required: false, options: ["Windows", "macOS", "ChromeOS", "All"], defaultValue: "All" },
    ],
    relations: [
      { id: "R003-1", relationType: "Compatible", targetSkuId: "SKU001", targetSkuCode: "SKU-001", targetSkuName: "Laptop Pro 15\"", notes: "Tested combination" },
      { id: "R003-2", relationType: "Compatible", targetSkuId: "SKU010", targetSkuCode: "SKU-010", targetSkuName: "Monitor 27\" 4K", notes: "4K HDMI passthrough" },
    ],
  },
  {
    id: "SKU004", code: "SKU-004", name: "Enterprise SW License", label: "Software",
    description: "Annual enterprise software license, per seat", category: "Software",
    skuClass: "Digital", status: "Active", color: "#4caf50", icon: "📋",
    cost: 80, price: 199, unit: "seat/yr", isActive: true, isTaxable: false, isTrackable: false, isSerializable: false, createdAt: "2024-03-01",
    fields: [
      { id: "F004-1", name: "platform", label: "Platform", fieldType: "Select", required: true, options: ["Windows", "macOS", "Cross-Platform", "Web"], defaultValue: "Cross-Platform" },
      { id: "F004-2", name: "licenseType", label: "License Type", fieldType: "Select", required: true, options: ["Per Seat", "Site License", "Enterprise", "OEM"] },
      { id: "F004-3", name: "maxUsers", label: "Max Users", fieldType: "Number", required: true, defaultValue: "1" },
      { id: "F004-4", name: "currentVersion", label: "Current Version", fieldType: "Text", required: false },
      { id: "F004-5", name: "renewalType", label: "Renewal Type", fieldType: "Select", required: true, options: ["Annual", "Perpetual", "Monthly"], defaultValue: "Annual" },
    ],
    relations: [
      { id: "R004-1", relationType: "Complementary", targetSkuId: "SKU006", targetSkuCode: "SKU-006", targetSkuName: "IT Support Package", notes: "Recommended pairing" },
    ],
  },
  {
    id: "SKU005", code: "SKU-005", name: "Productivity Bundle", label: "Bundle",
    description: "Laptop + Mouse + Software — new hire starter bundle", category: "Bundles",
    skuClass: "Bundle", status: "Active", color: "#e91e63", icon: "📦",
    cost: 950, price: 1399, unit: "bundle", isActive: true, isTaxable: true, isTrackable: true, isSerializable: false, createdAt: "2024-03-15",
    fields: [
      { id: "F005-1", name: "componentCount", label: "Component Count", fieldType: "Number", required: true, defaultValue: "3" },
      { id: "F005-2", name: "bundleDiscount", label: "Bundle Discount (%)", fieldType: "Number", required: false, defaultValue: "10" },
    ],
    relations: [
      { id: "R005-1", relationType: "Includes", targetSkuId: "SKU001", targetSkuCode: "SKU-001", targetSkuName: "Laptop Pro 15\"", notes: "Base component" },
      { id: "R005-2", relationType: "Includes", targetSkuId: "SKU002", targetSkuCode: "SKU-002", targetSkuName: "Wireless Mouse", notes: "Included accessory" },
      { id: "R005-3", relationType: "Includes", targetSkuId: "SKU004", targetSkuCode: "SKU-004", targetSkuName: "Enterprise SW License", notes: "1-year license" },
    ],
  },
  {
    id: "SKU006", code: "SKU-006", name: "IT Support Package", label: "Support",
    description: "Annual IT support and maintenance service contract", category: "Services",
    skuClass: "Service", status: "Active", color: "#00bcd4", icon: "🛠️",
    cost: 120, price: 299, unit: "seat/yr", isActive: true, isTaxable: false, isTrackable: false, isSerializable: false, createdAt: "2024-04-01",
    fields: [
      { id: "F006-1", name: "supportLevel", label: "Support Level", fieldType: "Select", required: true, options: ["Basic", "Standard", "Premium", "Enterprise"], defaultValue: "Standard" },
      { id: "F006-2", name: "hoursPerMonth", label: "Hours / Month", fieldType: "Number", required: true, defaultValue: "8" },
      { id: "F006-3", name: "responseSla", label: "Response SLA", fieldType: "Select", required: true, options: ["4 hours", "8 hours", "24 hours", "48 hours"], defaultValue: "8 hours" },
      { id: "F006-4", name: "deliveryMethod", label: "Delivery Method", fieldType: "Select", required: true, options: ["Remote", "On-site", "Hybrid"], defaultValue: "Remote" },
    ],
    relations: [
      { id: "R006-1", relationType: "Complementary", targetSkuId: "SKU001", targetSkuCode: "SKU-001", targetSkuName: "Laptop Pro 15\"", notes: "Hardware support" },
      { id: "R006-2", relationType: "Complementary", targetSkuId: "SKU004", targetSkuCode: "SKU-004", targetSkuName: "Enterprise SW License", notes: "Software support" },
    ],
  },
  {
    id: "SKU007", code: "SKU-007", name: "Ergonomic Office Chair", label: "Chair",
    description: "Fully adjustable ergonomic office chair with lumbar support", category: "Furniture",
    skuClass: "Physical", status: "Active", color: "#795548", icon: "🪑",
    cost: 180, price: 449, unit: "ea", isActive: true, isTaxable: true, isTrackable: true, isSerializable: false, createdAt: "2024-05-10",
    fields: [
      { id: "F007-1", name: "maxLoadKg", label: "Max Load (kg)", fieldType: "Number", required: false, defaultValue: "120" },
      { id: "F007-2", name: "adjustableHeight", label: "Adjustable Height", fieldType: "Boolean", required: false, defaultValue: "true" },
      { id: "F007-3", name: "lumbarSupport", label: "Lumbar Support", fieldType: "Boolean", required: false, defaultValue: "true" },
      { id: "F007-4", name: "material", label: "Material", fieldType: "Select", required: false, options: ["Mesh", "Fabric", "Leather", "Faux Leather"] },
      { id: "F007-5", name: "colorFinish", label: "Color / Finish", fieldType: "Text", required: false },
    ],
    relations: [
      { id: "R007-1", relationType: "Compatible", targetSkuId: "SKU008", targetSkuCode: "SKU-008", targetSkuName: "Standing Desk 60\"", notes: "Matching office set" },
    ],
  },
  {
    id: "SKU008", code: "SKU-008", name: "Standing Desk 60\"", label: "Desk",
    description: "Electric height-adjustable standing desk, 60 inches wide", category: "Furniture",
    skuClass: "Physical", status: "Active", color: "#607d8b", icon: "🗃️",
    cost: 320, price: 799, unit: "ea", isActive: true, isTaxable: true, isTrackable: true, isSerializable: false, createdAt: "2024-05-15",
    fields: [
      { id: "F008-1", name: "widthInch", label: "Width (inches)", fieldType: "Number", required: true, defaultValue: "60" },
      { id: "F008-2", name: "depthInch", label: "Depth (inches)", fieldType: "Number", required: true, defaultValue: "30" },
      { id: "F008-3", name: "heightRangeInch", label: "Height Range (inches)", fieldType: "Text", required: false, defaultValue: "28-48" },
      { id: "F008-4", name: "maxLoadKg", label: "Max Load (kg)", fieldType: "Number", required: false, defaultValue: "80" },
      { id: "F008-5", name: "motorType", label: "Motor Type", fieldType: "Select", required: false, options: ["Single Motor", "Dual Motor"], defaultValue: "Dual Motor" },
    ],
    relations: [
      { id: "R008-1", relationType: "Compatible", targetSkuId: "SKU007", targetSkuCode: "SKU-007", targetSkuName: "Ergonomic Office Chair", notes: "Office set pairing" },
      { id: "R008-2", relationType: "Compatible", targetSkuId: "SKU010", targetSkuCode: "SKU-010", targetSkuName: "Monitor 27\" 4K", notes: "VESA arm compatible" },
    ],
  },
  {
    id: "SKU009", code: "SKU-009", name: "Cloud Storage 1TB", label: "Cloud",
    description: "Managed 1TB encrypted cloud storage with 99.9% uptime SLA", category: "Infrastructure",
    skuClass: "Digital", status: "Active", color: "#3f51b5", icon: "☁️",
    cost: 8, price: 20, unit: "month", isActive: true, isTaxable: false, isTrackable: false, isSerializable: false, createdAt: "2024-06-01",
    fields: [
      { id: "F009-1", name: "capacityTB", label: "Capacity (TB)", fieldType: "Number", required: true, defaultValue: "1" },
      { id: "F009-2", name: "isEncrypted", label: "Encrypted at Rest", fieldType: "Boolean", required: false, defaultValue: "true" },
      { id: "F009-3", name: "platform", label: "Platform", fieldType: "Select", required: true, options: ["AWS S3", "Azure Blob", "GCP"], defaultValue: "AWS S3" },
      { id: "F009-4", name: "slaUptime", label: "SLA Uptime", fieldType: "Text", required: false, defaultValue: "99.9%" },
      { id: "F009-5", name: "backupFrequency", label: "Backup Frequency", fieldType: "Select", required: false, options: ["Hourly", "Daily", "Weekly"], defaultValue: "Daily" },
    ],
    relations: [
      { id: "R009-1", relationType: "Complementary", targetSkuId: "SKU004", targetSkuCode: "SKU-004", targetSkuName: "Enterprise SW License", notes: "Cloud integration available" },
    ],
  },
  {
    id: "SKU010", code: "SKU-010", name: "Monitor 27\" 4K", label: "Monitor",
    description: "27-inch 4K IPS display with USB-C and VESA mount", category: "Electronics",
    skuClass: "Physical", status: "Active", color: "#f44336", icon: "🖥️",
    cost: 220, price: 549, unit: "ea", isActive: true, isTaxable: true, isTrackable: true, isSerializable: true, createdAt: "2024-06-15",
    fields: [
      { id: "F010-1", name: "screenSizeInch", label: "Screen Size (inches)", fieldType: "Number", required: true, defaultValue: "27" },
      { id: "F010-2", name: "resolution", label: "Resolution", fieldType: "Select", required: true, options: ["1080p", "1440p", "4K", "5K"], defaultValue: "4K" },
      { id: "F010-3", name: "panelType", label: "Panel Type", fieldType: "Select", required: true, options: ["IPS", "VA", "TN", "OLED"], defaultValue: "IPS" },
      { id: "F010-4", name: "refreshRateHz", label: "Refresh Rate (Hz)", fieldType: "Number", required: false, defaultValue: "60" },
      { id: "F010-5", name: "ports", label: "Available Ports", fieldType: "Text", required: false, defaultValue: "2x HDMI, 1x USB-C, 4x USB-A" },
      { id: "F010-6", name: "vesaMount", label: "VESA Mount", fieldType: "Boolean", required: false, defaultValue: "true" },
    ],
    relations: [
      { id: "R010-1", relationType: "Compatible", targetSkuId: "SKU001", targetSkuCode: "SKU-001", targetSkuName: "Laptop Pro 15\"", notes: "Full 4K output" },
      { id: "R010-2", relationType: "Compatible", targetSkuId: "SKU003", targetSkuCode: "SKU-003", targetSkuName: "USB-C Hub 7-in-1", notes: "4K via hub HDMI" },
    ],
  },
];

// ─── HR ───────────────────────────────────────────────────────────────────────
export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  department: string;
  position: string;
  email: string;
  phone: string;
  startDate: string;
  salary: number;
  status: "Active" | "On Leave" | "Terminated";
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other" | "Prefer not to say";
  employmentType: "Full-time" | "Part-time" | "Contract" | "Intern";
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  emergencyContact: string;
  emergencyPhone: string;
  managerId?: string;
}

export const employees: Employee[] = [
  { id: "E001", firstName: "Sarah", lastName: "Kim", department: "Sales", position: "Sales Manager", email: "s.kim@erp.com", phone: "+1-555-1001", startDate: "2021-03-15", salary: 92000, status: "Active", dateOfBirth: "1987-04-22", gender: "Female", employmentType: "Full-time", address: "742 Evergreen Terrace", city: "San Francisco", state: "CA", country: "United States", postalCode: "94103", emergencyContact: "Tom Kim", emergencyPhone: "+1-555-2001" },
  { id: "E002", firstName: "James", lastName: "Carter", department: "Sales", position: "Sales Rep", email: "j.carter@erp.com", phone: "+1-555-1002", startDate: "2022-07-01", salary: 68000, status: "Active", dateOfBirth: "1990-11-08", gender: "Male", employmentType: "Full-time", address: "156 Oak Street", city: "Austin", state: "TX", country: "United States", postalCode: "78701", emergencyContact: "Mary Carter", emergencyPhone: "+1-555-2002", managerId: "E001" },
  { id: "E003", firstName: "Mike", lastName: "Torres", department: "Sales", position: "Sales Rep", email: "m.torres@erp.com", phone: "+1-555-1003", startDate: "2023-01-10", salary: 65000, status: "Active", dateOfBirth: "1993-06-15", gender: "Male", employmentType: "Full-time", address: "89 Sunset Blvd", city: "Miami", state: "FL", country: "United States", postalCode: "33101", emergencyContact: "Ana Torres", emergencyPhone: "+1-555-2003", managerId: "E001" },
  { id: "E004", firstName: "Linda", lastName: "Chen", department: "Finance", position: "CFO", email: "l.chen@erp.com", phone: "+1-555-1004", startDate: "2019-06-01", salary: 145000, status: "Active", dateOfBirth: "1978-02-28", gender: "Female", employmentType: "Full-time", address: "330 Park Avenue", city: "New York", state: "NY", country: "United States", postalCode: "10022", emergencyContact: "Michael Chen", emergencyPhone: "+1-555-2004" },
  { id: "E005", firstName: "David", lastName: "Park", department: "Finance", position: "Accountant", email: "d.park@erp.com", phone: "+1-555-1005", startDate: "2020-09-15", salary: 72000, status: "Active", dateOfBirth: "1985-07-19", gender: "Male", employmentType: "Full-time", address: "2847 Pine Street", city: "Chicago", state: "IL", country: "United States", postalCode: "60601", emergencyContact: "Jennifer Park", emergencyPhone: "+1-555-2005", managerId: "E004" },
  { id: "E006", firstName: "Rachel", lastName: "Adams", department: "HR", position: "HR Manager", email: "r.adams@erp.com", phone: "+1-555-1006", startDate: "2020-02-01", salary: 88000, status: "Active", dateOfBirth: "1982-09-03", gender: "Female", employmentType: "Full-time", address: "15 Willow Lane", city: "Seattle", state: "WA", country: "United States", postalCode: "98101", emergencyContact: "David Adams", emergencyPhone: "+1-555-2006" },
  { id: "E007", firstName: "Omar", lastName: "Hassan", department: "IT", position: "IT Director", email: "o.hassan@erp.com", phone: "+1-555-1007", startDate: "2018-11-01", salary: 130000, status: "Active", dateOfBirth: "1980-03-12", gender: "Male", employmentType: "Full-time", address: "901 Silicon Way", city: "San Jose", state: "CA", country: "United States", postalCode: "95101", emergencyContact: "Fatima Hassan", emergencyPhone: "+1-555-2007" },
  { id: "E008", firstName: "Jessica", lastName: "Lam", department: "IT", position: "Developer", email: "j.lam@erp.com", phone: "+1-555-1008", startDate: "2022-04-15", salary: 95000, status: "Active", dateOfBirth: "1994-08-30", gender: "Female", employmentType: "Full-time", address: "478 Tech Drive", city: "San Jose", state: "CA", country: "United States", postalCode: "95110", emergencyContact: "William Lam", emergencyPhone: "+1-555-2008", managerId: "E007" },
  { id: "E009", firstName: "Brian", lastName: "Scott", department: "Operations", position: "Ops Manager", email: "b.scott@erp.com", phone: "+1-555-1009", startDate: "2017-08-01", salary: 105000, status: "On Leave", dateOfBirth: "1975-12-05", gender: "Male", employmentType: "Full-time", address: "55 Industrial Blvd", city: "Houston", state: "TX", country: "United States", postalCode: "77001", emergencyContact: "Patricia Scott", emergencyPhone: "+1-555-2009" },
  { id: "E010", firstName: "Mei", lastName: "Lin", department: "Marketing", position: "Marketing Lead", email: "m.lin@erp.com", phone: "+1-555-1010", startDate: "2021-10-01", salary: 82000, status: "Active", dateOfBirth: "1988-01-14", gender: "Female", employmentType: "Full-time", address: "22 Lakeview Dr", city: "Denver", state: "CO", country: "United States", postalCode: "80201", emergencyContact: "Kevin Lin", emergencyPhone: "+1-555-2010" },
  { id: "E011", firstName: "Tyler", lastName: "Johnson", department: "Operations", position: "Technician", email: "t.johnson@erp.com", phone: "+1-555-1011", startDate: "2023-05-01", salary: 52000, status: "Active", dateOfBirth: "1996-04-25", gender: "Male", employmentType: "Contract", address: "87 Factory Road", city: "Detroit", state: "MI", country: "United States", postalCode: "48201", emergencyContact: "Sandra Johnson", emergencyPhone: "+1-555-2011", managerId: "E009" },
  { id: "E012", firstName: "Fatima", lastName: "Al-Said", department: "Finance", position: "Financial Analyst", email: "f.alsaid@erp.com", phone: "+1-555-1012", startDate: "2022-01-15", salary: 78000, status: "Active", dateOfBirth: "1991-10-07", gender: "Female", employmentType: "Full-time", address: "1200 Finance Street", city: "New York", state: "NY", country: "United States", postalCode: "10005", emergencyContact: "Ahmed Al-Said", emergencyPhone: "+1-555-2012", managerId: "E004" },
];

export const headcountByDept = [
  { dept: "Operations", count: 82 },
  { dept: "Sales", count: 65 },
  { dept: "IT", count: 54 },
  { dept: "Finance", count: 48 },
  { dept: "HR", count: 28 },
  { dept: "Marketing", count: 35 },
  { dept: "Procurement", count: 42 },
  { dept: "Logistics", count: 33 },
];

// ─── HR EXTENDED ─────────────────────────────────────────────────────────────
export type LeaveType = "Annual" | "Sick" | "Personal" | "Maternity" | "Paternity" | "Unpaid";
export type LeaveStatus = "Pending" | "Approved" | "Rejected";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  type: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedOn: string;
  approvedBy?: string;
}

export const leaveRequests: LeaveRequest[] = [
  { id: "LR001", employeeId: "E009", employeeName: "Brian Scott", department: "Operations", type: "Sick", startDate: "2026-03-10", endDate: "2026-03-21", days: 10, reason: "Medical procedure and recovery", status: "Approved", appliedOn: "2026-03-05", approvedBy: "Rachel Adams" },
  { id: "LR002", employeeId: "E010", employeeName: "Mei Lin", department: "Marketing", type: "Annual", startDate: "2026-04-07", endDate: "2026-04-11", days: 5, reason: "Family vacation", status: "Approved", appliedOn: "2026-03-20", approvedBy: "Rachel Adams" },
  { id: "LR003", employeeId: "E003", employeeName: "Mike Torres", department: "Sales", type: "Personal", startDate: "2026-04-14", endDate: "2026-04-14", days: 1, reason: "Personal errand", status: "Pending", appliedOn: "2026-04-01" },
  { id: "LR004", employeeId: "E008", employeeName: "Jessica Lam", department: "IT", type: "Annual", startDate: "2026-04-21", endDate: "2026-04-25", days: 5, reason: "Spring break trip", status: "Pending", appliedOn: "2026-04-02" },
  { id: "LR005", employeeId: "E002", employeeName: "James Carter", department: "Sales", type: "Sick", startDate: "2026-03-25", endDate: "2026-03-26", days: 2, reason: "Flu symptoms", status: "Approved", appliedOn: "2026-03-25", approvedBy: "Rachel Adams" },
  { id: "LR006", employeeId: "E012", employeeName: "Fatima Al-Said", department: "Finance", type: "Annual", startDate: "2026-05-05", endDate: "2026-05-09", days: 5, reason: "Eid holiday", status: "Pending", appliedOn: "2026-04-10" },
  { id: "LR007", employeeId: "E011", employeeName: "Tyler Johnson", department: "Operations", type: "Personal", startDate: "2026-04-16", endDate: "2026-04-16", days: 1, reason: "Moving to new apartment", status: "Rejected", appliedOn: "2026-04-08", approvedBy: "Rachel Adams" },
  { id: "LR008", employeeId: "E001", employeeName: "Sarah Kim", department: "Sales", type: "Annual", startDate: "2026-05-19", endDate: "2026-05-23", days: 5, reason: "Conference + vacation", status: "Pending", appliedOn: "2026-04-15" },
  { id: "LR009", employeeId: "E005", employeeName: "David Park", department: "Finance", type: "Annual", startDate: "2026-06-02", endDate: "2026-06-06", days: 5, reason: "Summer holiday", status: "Pending", appliedOn: "2026-04-20" },
  { id: "LR010", employeeId: "E007", employeeName: "Omar Hassan", department: "IT", type: "Personal", startDate: "2026-04-28", endDate: "2026-04-28", days: 1, reason: "Attending graduation ceremony", status: "Approved", appliedOn: "2026-04-10", approvedBy: "Rachel Adams" },
  { id: "LR011", employeeId: "E007", employeeName: "Omar Hassan", department: "IT", type: "Annual", startDate: "2026-03-02", endDate: "2026-03-06", days: 5, reason: "Spring break trip", status: "Approved", appliedOn: "2026-02-24", approvedBy: "Rachel Adams" },
  { id: "LR012", employeeId: "E004", employeeName: "Linda Chen", department: "Finance", type: "Annual", startDate: "2026-03-16", endDate: "2026-03-20", days: 5, reason: "Family vacation", status: "Approved", appliedOn: "2026-03-01", approvedBy: "CEO" },
  { id: "LR013", employeeId: "E006", employeeName: "Rachel Adams", department: "HR", type: "Personal", startDate: "2026-03-23", endDate: "2026-03-24", days: 2, reason: "Personal matters", status: "Approved", appliedOn: "2026-03-15", approvedBy: "Linda Chen" },
  { id: "LR014", employeeId: "E010", employeeName: "Mei Lin", department: "Marketing", type: "Sick", startDate: "2026-03-03", endDate: "2026-03-04", days: 2, reason: "Cold and fever", status: "Approved", appliedOn: "2026-03-03", approvedBy: "Rachel Adams" },
  { id: "LR015", employeeId: "E001", employeeName: "Sarah Kim", department: "Sales", type: "Personal", startDate: "2026-03-30", endDate: "2026-03-31", days: 2, reason: "Moving to new home", status: "Approved", appliedOn: "2026-03-20", approvedBy: "Rachel Adams" },
  { id: "LR016", employeeId: "E005", employeeName: "David Park", department: "Finance", type: "Annual", startDate: "2026-04-13", endDate: "2026-04-17", days: 5, reason: "Spring vacation", status: "Approved", appliedOn: "2026-03-25", approvedBy: "Linda Chen" },
];

export interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  month: string;
  baseSalary: number;
  bonus: number;
  deductions: number;
  taxFederal: number;
  taxState: number;
  taxSS: number;
  taxMedicare: number;
  netPay: number;
  status: "Processed" | "Pending";
  paymentMethod: "Direct Deposit" | "Check";
  bankLast4?: string;
  disbursed: boolean;
}

export const payrollRecords: PayrollRecord[] = [
  { id: "PR001", employeeId: "E001", employeeName: "Sarah Kim",       department: "Sales",      month: "2026-03", baseSalary: 7667, bonus: 2000, deductions: 920,  taxFederal: 1533, taxState: 460,  taxSS: 475,  taxMedicare: 111, netPay: 6168, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "4421", disbursed: true },
  { id: "PR002", employeeId: "E002", employeeName: "James Carter",    department: "Sales",      month: "2026-03", baseSalary: 5667, bonus: 500,  deductions: 680,  taxFederal: 1133, taxState: 340,  taxSS: 351,  taxMedicare: 82,  netPay: 3581, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "7732", disbursed: true },
  { id: "PR003", employeeId: "E003", employeeName: "Mike Torres",     department: "Sales",      month: "2026-03", baseSalary: 5417, bonus: 0,    deductions: 650,  taxFederal: 1083, taxState: 325,  taxSS: 336,  taxMedicare: 79,  netPay: 2944, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "9901", disbursed: true },
  { id: "PR004", employeeId: "E004", employeeName: "Linda Chen",      department: "Finance",    month: "2026-03", baseSalary: 12083, bonus: 3000, deductions: 1450, taxFederal: 2417, taxState: 725,  taxSS: 748,  taxMedicare: 175, netPay: 9568, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "1144", disbursed: true },
  { id: "PR005", employeeId: "E005", employeeName: "David Park",      department: "Finance",    month: "2026-03", baseSalary: 6000, bonus: 0,    deductions: 720,  taxFederal: 1200, taxState: 360,  taxSS: 372,  taxMedicare: 87,  netPay: 3261, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "5566", disbursed: true },
  { id: "PR006", employeeId: "E006", employeeName: "Rachel Adams",    department: "HR",         month: "2026-03", baseSalary: 7333, bonus: 0,    deductions: 880,  taxFederal: 1467, taxState: 440,  taxSS: 455,  taxMedicare: 106, netPay: 3985, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "8823", disbursed: true },
  { id: "PR007", employeeId: "E007", employeeName: "Omar Hassan",     department: "IT",         month: "2026-03", baseSalary: 10833, bonus: 1500, deductions: 1300, taxFederal: 2167, taxState: 650,  taxSS: 671,  taxMedicare: 157, netPay: 7388, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "3391", disbursed: true },
  { id: "PR008", employeeId: "E008", employeeName: "Jessica Lam",     department: "IT",         month: "2026-03", baseSalary: 7917, bonus: 0,    deductions: 950,  taxFederal: 1583, taxState: 475,  taxSS: 491,  taxMedicare: 115, netPay: 4303, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "6672", disbursed: true },
  { id: "PR009", employeeId: "E009", employeeName: "Brian Scott",     department: "Operations", month: "2026-03", baseSalary: 8750, bonus: 0,    deductions: 1050, taxFederal: 1750, taxState: 525,  taxSS: 543,  taxMedicare: 127, netPay: 4755, status: "Processed", paymentMethod: "Check",          disbursed: true },
  { id: "PR010", employeeId: "E010", employeeName: "Mei Lin",         department: "Marketing",  month: "2026-03", baseSalary: 6833, bonus: 500,  deductions: 820,  taxFederal: 1367, taxState: 410,  taxSS: 423,  taxMedicare: 99,  netPay: 4214, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "2287", disbursed: true },
  { id: "PR011", employeeId: "E011", employeeName: "Tyler Johnson",   department: "Operations", month: "2026-03", baseSalary: 4333, bonus: 0,    deductions: 520,  taxFederal: 867,  taxState: 260,  taxSS: 269,  taxMedicare: 63,  netPay: 2354, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "5514", disbursed: true },
  { id: "PR012", employeeId: "E012", employeeName: "Fatima Al-Said",  department: "Finance",    month: "2026-03", baseSalary: 6500, bonus: 0,    deductions: 780,  taxFederal: 1300, taxState: 390,  taxSS: 403,  taxMedicare: 94,  netPay: 3533, status: "Processed", paymentMethod: "Direct Deposit", bankLast4: "9988", disbursed: true },
  { id: "PR013", employeeId: "E001", employeeName: "Sarah Kim",       department: "Sales",      month: "2026-04", baseSalary: 7667, bonus: 0,    deductions: 920,  taxFederal: 1533, taxState: 460,  taxSS: 475,  taxMedicare: 111, netPay: 4168, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "4421", disbursed: false },
  { id: "PR014", employeeId: "E002", employeeName: "James Carter",    department: "Sales",      month: "2026-04", baseSalary: 5667, bonus: 0,    deductions: 680,  taxFederal: 1133, taxState: 340,  taxSS: 351,  taxMedicare: 82,  netPay: 3081, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "7732", disbursed: false },
  { id: "PR015", employeeId: "E003", employeeName: "Mike Torres",     department: "Sales",      month: "2026-04", baseSalary: 5417, bonus: 0,    deductions: 650,  taxFederal: 1083, taxState: 325,  taxSS: 336,  taxMedicare: 79,  netPay: 2944, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "9901", disbursed: false },
  { id: "PR016", employeeId: "E004", employeeName: "Linda Chen",      department: "Finance",    month: "2026-04", baseSalary: 12083, bonus: 0,   deductions: 1450, taxFederal: 2417, taxState: 725,  taxSS: 748,  taxMedicare: 175, netPay: 6568, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "1144", disbursed: false },
  { id: "PR017", employeeId: "E005", employeeName: "David Park",      department: "Finance",    month: "2026-04", baseSalary: 6000, bonus: 0,    deductions: 720,  taxFederal: 1200, taxState: 360,  taxSS: 372,  taxMedicare: 87,  netPay: 3261, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "5566", disbursed: false },
  { id: "PR018", employeeId: "E006", employeeName: "Rachel Adams",    department: "HR",         month: "2026-04", baseSalary: 7333, bonus: 0,    deductions: 880,  taxFederal: 1467, taxState: 440,  taxSS: 455,  taxMedicare: 106, netPay: 3985, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "8823", disbursed: false },
  { id: "PR019", employeeId: "E007", employeeName: "Omar Hassan",     department: "IT",         month: "2026-04", baseSalary: 10833, bonus: 0,   deductions: 1300, taxFederal: 2167, taxState: 650,  taxSS: 671,  taxMedicare: 157, netPay: 5888, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "3391", disbursed: false },
  { id: "PR020", employeeId: "E008", employeeName: "Jessica Lam",     department: "IT",         month: "2026-04", baseSalary: 7917, bonus: 0,    deductions: 950,  taxFederal: 1583, taxState: 475,  taxSS: 491,  taxMedicare: 115, netPay: 4303, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "6672", disbursed: false },
  { id: "PR021", employeeId: "E009", employeeName: "Brian Scott",     department: "Operations", month: "2026-04", baseSalary: 8750, bonus: 0,    deductions: 1050, taxFederal: 1750, taxState: 525,  taxSS: 543,  taxMedicare: 127, netPay: 4755, status: "Pending",   paymentMethod: "Check",          disbursed: false },
  { id: "PR022", employeeId: "E010", employeeName: "Mei Lin",         department: "Marketing",  month: "2026-04", baseSalary: 6833, bonus: 0,    deductions: 820,  taxFederal: 1367, taxState: 410,  taxSS: 423,  taxMedicare: 99,  netPay: 4214, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "2287", disbursed: false },
  { id: "PR023", employeeId: "E011", employeeName: "Tyler Johnson",   department: "Operations", month: "2026-04", baseSalary: 4333, bonus: 0,    deductions: 520,  taxFederal: 867,  taxState: 260,  taxSS: 269,  taxMedicare: 63,  netPay: 2354, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "5514", disbursed: false },
  { id: "PR024", employeeId: "E012", employeeName: "Fatima Al-Said",  department: "Finance",    month: "2026-04", baseSalary: 6500, bonus: 0,    deductions: 780,  taxFederal: 1300, taxState: 390,  taxSS: 403,  taxMedicare: 94,  netPay: 3533, status: "Pending",   paymentMethod: "Direct Deposit", bankLast4: "9988", disbursed: false },
];

export interface SalaryHistory {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  effectiveDate: string;
  previousSalary: number;
  newSalary: number;
  increaseAmount: number;
  increasePercent: number;
  reason: string;
  approvedBy: string;
}

export const salaryHistory: SalaryHistory[] = [
  { id: "SH001", employeeId: "E001", employeeName: "Sarah Kim", department: "Sales", effectiveDate: "2026-01-01", previousSalary: 85000, newSalary: 92000, increaseAmount: 7000, increasePercent: 8.2, reason: "Annual review – top performer", approvedBy: "Linda Chen" },
  { id: "SH002", employeeId: "E001", employeeName: "Sarah Kim", department: "Sales", effectiveDate: "2025-01-01", previousSalary: 78000, newSalary: 85000, increaseAmount: 7000, increasePercent: 9.0, reason: "Annual review", approvedBy: "Linda Chen" },
  { id: "SH003", employeeId: "E004", employeeName: "Linda Chen", department: "Finance", effectiveDate: "2026-01-01", previousSalary: 135000, newSalary: 145000, increaseAmount: 10000, increasePercent: 7.4, reason: "Annual review + promotion", approvedBy: "CEO" },
  { id: "SH004", employeeId: "E007", employeeName: "Omar Hassan", department: "IT", effectiveDate: "2026-01-01", previousSalary: 120000, newSalary: 130000, increaseAmount: 10000, increasePercent: 8.3, reason: "Market adjustment", approvedBy: "Linda Chen" },
  { id: "SH005", employeeId: "E007", employeeName: "Omar Hassan", department: "IT", effectiveDate: "2025-01-01", previousSalary: 110000, newSalary: 120000, increaseAmount: 10000, increasePercent: 9.1, reason: "Annual review", approvedBy: "Linda Chen" },
  { id: "SH006", employeeId: "E008", employeeName: "Jessica Lam", department: "IT", effectiveDate: "2025-04-15", previousSalary: 88000, newSalary: 95000, increaseAmount: 7000, increasePercent: 8.0, reason: "Promotion to Senior Developer", approvedBy: "Omar Hassan" },
  { id: "SH007", employeeId: "E006", employeeName: "Rachel Adams", department: "HR", effectiveDate: "2026-01-01", previousSalary: 82000, newSalary: 88000, increaseAmount: 6000, increasePercent: 7.3, reason: "Annual review", approvedBy: "Linda Chen" },
  { id: "SH008", employeeId: "E009", employeeName: "Brian Scott", department: "Operations", effectiveDate: "2026-01-01", previousSalary: 98000, newSalary: 105000, increaseAmount: 7000, increasePercent: 7.1, reason: "Annual review", approvedBy: "Linda Chen" },
  { id: "SH009", employeeId: "E010", employeeName: "Mei Lin", department: "Marketing", effectiveDate: "2026-01-01", previousSalary: 76000, newSalary: 82000, increaseAmount: 6000, increasePercent: 7.9, reason: "Annual review + campaign success", approvedBy: "Linda Chen" },
  { id: "SH010", employeeId: "E002", employeeName: "James Carter", department: "Sales", effectiveDate: "2026-01-01", previousSalary: 63000, newSalary: 68000, increaseAmount: 5000, increasePercent: 7.9, reason: "Annual review", approvedBy: "Sarah Kim" },
  { id: "SH011", employeeId: "E005", employeeName: "David Park", department: "Finance", effectiveDate: "2026-01-01", previousSalary: 67000, newSalary: 72000, increaseAmount: 5000, increasePercent: 7.5, reason: "Annual review", approvedBy: "Linda Chen" },
  { id: "SH012", employeeId: "E012", employeeName: "Fatima Al-Said", department: "Finance", effectiveDate: "2025-01-01", previousSalary: 72000, newSalary: 78000, increaseAmount: 6000, increasePercent: 8.3, reason: "Promotion to Sr. Financial Analyst", approvedBy: "Linda Chen" },
];

// ─── BENEFITS ────────────────────────────────────────────────────────────────
export type BenefitType = "Health Insurance" | "Dental" | "Vision" | "401(k)" | "Life Insurance" | "Gym" | "Remote Stipend" | "Stock Options";
export type BenefitStatus = "Active" | "Waived" | "Pending Enrollment";

export interface EmployeeBenefit {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  type: BenefitType;
  plan: string;
  employerCost: number;
  employeeCost: number;
  enrolledDate: string;
  status: BenefitStatus;
}

export const employeeBenefits: EmployeeBenefit[] = [
  { id: "BEN001", employeeId: "E001", employeeName: "Sarah Kim",      department: "Sales",      type: "Health Insurance", plan: "PPO Gold",          employerCost: 620, employeeCost: 180, enrolledDate: "2021-04-01", status: "Active" },
  { id: "BEN002", employeeId: "E001", employeeName: "Sarah Kim",      department: "Sales",      type: "401(k)",          plan: "5% employer match",  employerCost: 384, employeeCost: 384, enrolledDate: "2021-04-01", status: "Active" },
  { id: "BEN003", employeeId: "E001", employeeName: "Sarah Kim",      department: "Sales",      type: "Dental",          plan: "Basic Plus",         employerCost: 45,  employeeCost: 15,  enrolledDate: "2021-04-01", status: "Active" },
  { id: "BEN004", employeeId: "E002", employeeName: "James Carter",   department: "Sales",      type: "Health Insurance", plan: "HMO Silver",         employerCost: 480, employeeCost: 120, enrolledDate: "2022-08-01", status: "Active" },
  { id: "BEN005", employeeId: "E002", employeeName: "James Carter",   department: "Sales",      type: "401(k)",          plan: "5% employer match",  employerCost: 283, employeeCost: 283, enrolledDate: "2022-08-01", status: "Active" },
  { id: "BEN006", employeeId: "E003", employeeName: "Mike Torres",    department: "Sales",      type: "Health Insurance", plan: "HMO Silver",         employerCost: 480, employeeCost: 120, enrolledDate: "2023-02-01", status: "Active" },
  { id: "BEN007", employeeId: "E003", employeeName: "Mike Torres",    department: "Sales",      type: "Gym",             plan: "On-site + Peloton",  employerCost: 80,  employeeCost: 20,  enrolledDate: "2023-03-01", status: "Active" },
  { id: "BEN008", employeeId: "E004", employeeName: "Linda Chen",     department: "Finance",    type: "Health Insurance", plan: "PPO Platinum",       employerCost: 750, employeeCost: 200, enrolledDate: "2019-07-01", status: "Active" },
  { id: "BEN009", employeeId: "E004", employeeName: "Linda Chen",     department: "Finance",    type: "401(k)",          plan: "6% employer match",  employerCost: 725, employeeCost: 725, enrolledDate: "2019-07-01", status: "Active" },
  { id: "BEN010", employeeId: "E004", employeeName: "Linda Chen",     department: "Finance",    type: "Stock Options",   plan: "Executive RSU 2026", employerCost: 1200, employeeCost: 0, enrolledDate: "2022-01-01", status: "Active" },
  { id: "BEN011", employeeId: "E005", employeeName: "David Park",     department: "Finance",    type: "Health Insurance", plan: "PPO Gold",          employerCost: 620, employeeCost: 180, enrolledDate: "2020-10-01", status: "Active" },
  { id: "BEN012", employeeId: "E005", employeeName: "David Park",     department: "Finance",    type: "401(k)",          plan: "5% employer match",  employerCost: 300, employeeCost: 300, enrolledDate: "2020-10-01", status: "Active" },
  { id: "BEN013", employeeId: "E006", employeeName: "Rachel Adams",   department: "HR",         type: "Health Insurance", plan: "PPO Gold",          employerCost: 620, employeeCost: 180, enrolledDate: "2020-03-01", status: "Active" },
  { id: "BEN014", employeeId: "E006", employeeName: "Rachel Adams",   department: "HR",         type: "401(k)",          plan: "5% employer match",  employerCost: 367, employeeCost: 367, enrolledDate: "2020-03-01", status: "Active" },
  { id: "BEN015", employeeId: "E007", employeeName: "Omar Hassan",    department: "IT",         type: "Health Insurance", plan: "PPO Platinum",       employerCost: 750, employeeCost: 200, enrolledDate: "2018-12-01", status: "Active" },
  { id: "BEN016", employeeId: "E007", employeeName: "Omar Hassan",    department: "IT",         type: "401(k)",          plan: "6% employer match",  employerCost: 650, employeeCost: 650, enrolledDate: "2018-12-01", status: "Active" },
  { id: "BEN017", employeeId: "E007", employeeName: "Omar Hassan",    department: "IT",         type: "Stock Options",   plan: "Director RSU 2026",  employerCost: 800, employeeCost: 0,  enrolledDate: "2021-01-01", status: "Active" },
  { id: "BEN018", employeeId: "E008", employeeName: "Jessica Lam",    department: "IT",         type: "Health Insurance", plan: "PPO Gold",          employerCost: 620, employeeCost: 180, enrolledDate: "2022-05-01", status: "Active" },
  { id: "BEN019", employeeId: "E008", employeeName: "Jessica Lam",    department: "IT",         type: "Remote Stipend",  plan: "$150/mo home office",employerCost: 150, employeeCost: 0,  enrolledDate: "2022-05-01", status: "Active" },
  { id: "BEN020", employeeId: "E009", employeeName: "Brian Scott",    department: "Operations", type: "Health Insurance", plan: "HMO Silver",         employerCost: 480, employeeCost: 120, enrolledDate: "2017-09-01", status: "Active" },
  { id: "BEN021", employeeId: "E009", employeeName: "Brian Scott",    department: "Operations", type: "Life Insurance",  plan: "2x Salary Coverage", employerCost: 45,  employeeCost: 0,  enrolledDate: "2017-09-01", status: "Active" },
  { id: "BEN022", employeeId: "E010", employeeName: "Mei Lin",        department: "Marketing",  type: "Health Insurance", plan: "PPO Gold",          employerCost: 620, employeeCost: 180, enrolledDate: "2021-11-01", status: "Active" },
  { id: "BEN023", employeeId: "E010", employeeName: "Mei Lin",        department: "Marketing",  type: "Gym",             plan: "On-site + Peloton",  employerCost: 80,  employeeCost: 20,  enrolledDate: "2022-01-01", status: "Active" },
  { id: "BEN024", employeeId: "E011", employeeName: "Tyler Johnson",  department: "Operations", type: "Health Insurance", plan: "HMO Bronze",         employerCost: 320, employeeCost: 80,  enrolledDate: "2023-06-01", status: "Active" },
  { id: "BEN025", employeeId: "E011", employeeName: "Tyler Johnson",  department: "Operations", type: "Vision",          plan: "Standard",           employerCost: 20,  employeeCost: 5,   enrolledDate: "2023-06-01", status: "Active" },
  { id: "BEN026", employeeId: "E012", employeeName: "Fatima Al-Said", department: "Finance",    type: "Health Insurance", plan: "PPO Gold",          employerCost: 620, employeeCost: 180, enrolledDate: "2022-02-01", status: "Active" },
  { id: "BEN027", employeeId: "E012", employeeName: "Fatima Al-Said", department: "Finance",    type: "401(k)",          plan: "5% employer match",  employerCost: 325, employeeCost: 325, enrolledDate: "2022-02-01", status: "Active" },
];

// ─── TAX SUMMARIES ────────────────────────────────────────────────────────────
export interface TaxSummary {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  year: number;
  grossEarnings: number;
  federalWithheld: number;
  stateWithheld: number;
  socialSecurity: number;
  medicare: number;
  totalTaxes: number;
  filingStatus: "Single" | "Married Filing Jointly" | "Married Filing Separately" | "Head of Household";
  w2Issued: boolean;
}

export const taxSummaries: TaxSummary[] = [
  { id: "TX001", employeeId: "E001", employeeName: "Sarah Kim",      department: "Sales",      year: 2025, grossEarnings: 87000, federalWithheld: 17400, stateWithheld: 5220, socialSecurity: 5394, medicare: 1262, totalTaxes: 29276, filingStatus: "Single",                    w2Issued: true },
  { id: "TX002", employeeId: "E002", employeeName: "James Carter",   department: "Sales",      year: 2025, grossEarnings: 68500, federalWithheld: 13700, stateWithheld: 4110, socialSecurity: 4247, medicare: 993,  totalTaxes: 23050, filingStatus: "Married Filing Jointly",    w2Issued: true },
  { id: "TX003", employeeId: "E003", employeeName: "Mike Torres",    department: "Sales",      year: 2025, grossEarnings: 65000, federalWithheld: 13000, stateWithheld: 3900, socialSecurity: 4030, medicare: 943,  totalTaxes: 21873, filingStatus: "Single",                    w2Issued: true },
  { id: "TX004", employeeId: "E004", employeeName: "Linda Chen",     department: "Finance",    year: 2025, grossEarnings: 148000, federalWithheld: 37000, stateWithheld: 11100, socialSecurity: 9114, medicare: 2146, totalTaxes: 59360, filingStatus: "Married Filing Jointly",  w2Issued: true },
  { id: "TX005", employeeId: "E005", employeeName: "David Park",     department: "Finance",    year: 2025, grossEarnings: 72000, federalWithheld: 14400, stateWithheld: 4320, socialSecurity: 4464, medicare: 1044, totalTaxes: 24228, filingStatus: "Single",                    w2Issued: true },
  { id: "TX006", employeeId: "E006", employeeName: "Rachel Adams",   department: "HR",         year: 2025, grossEarnings: 83000, federalWithheld: 16600, stateWithheld: 4980, socialSecurity: 5146, medicare: 1204, totalTaxes: 27930, filingStatus: "Head of Household",        w2Issued: true },
  { id: "TX007", employeeId: "E007", employeeName: "Omar Hassan",    department: "IT",         year: 2025, grossEarnings: 131500, federalWithheld: 32875, stateWithheld: 9863, socialSecurity: 8153, medicare: 1907, totalTaxes: 52798, filingStatus: "Married Filing Jointly",  w2Issued: true },
  { id: "TX008", employeeId: "E008", employeeName: "Jessica Lam",    department: "IT",         year: 2025, grossEarnings: 91000, federalWithheld: 18200, stateWithheld: 5460, socialSecurity: 5642, medicare: 1320, totalTaxes: 30622, filingStatus: "Single",                    w2Issued: true },
  { id: "TX009", employeeId: "E009", employeeName: "Brian Scott",    department: "Operations", year: 2025, grossEarnings: 99000, federalWithheld: 19800, stateWithheld: 5940, socialSecurity: 6138, medicare: 1436, totalTaxes: 33314, filingStatus: "Married Filing Jointly",    w2Issued: true },
  { id: "TX010", employeeId: "E010", employeeName: "Mei Lin",        department: "Marketing",  year: 2025, grossEarnings: 78500, federalWithheld: 15700, stateWithheld: 4710, socialSecurity: 4867, medicare: 1138, totalTaxes: 26415, filingStatus: "Single",                    w2Issued: true },
  { id: "TX011", employeeId: "E011", employeeName: "Tyler Johnson",  department: "Operations", year: 2025, grossEarnings: 52000, federalWithheld: 10400, stateWithheld: 3120, socialSecurity: 3224, medicare: 754,  totalTaxes: 17498, filingStatus: "Single",                    w2Issued: true },
  { id: "TX012", employeeId: "E012", employeeName: "Fatima Al-Said", department: "Finance",    year: 2025, grossEarnings: 74000, federalWithheld: 14800, stateWithheld: 4440, socialSecurity: 4588, medicare: 1073, totalTaxes: 24901, filingStatus: "Married Filing Jointly",    w2Issued: true },
];

export interface PerformanceReview {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  period: string;
  rating: number;
  goals: string[];
  reviewer: string;
  status: "Draft" | "Completed";
  notes: string;
  reviewDate: string;
}

export const performanceReviews: PerformanceReview[] = [
  { id: "PRV001", employeeId: "E001", employeeName: "Sarah Kim", department: "Sales", period: "H2 2025", rating: 5, goals: ["Exceed $2M quota", "Build 3 enterprise accounts", "Mentor junior reps"], reviewer: "Linda Chen", status: "Completed", notes: "Exceptional quarter. Exceeded all targets and brought in 2 new enterprise accounts.", reviewDate: "2026-01-15" },
  { id: "PRV002", employeeId: "E002", employeeName: "James Carter", department: "Sales", period: "H2 2025", rating: 4, goals: ["Hit $900K quota", "Improve close rate to 25%"], reviewer: "Sarah Kim", status: "Completed", notes: "Strong performer. Reached 108% of quota. Close rate improved to 27%.", reviewDate: "2026-01-16" },
  { id: "PRV003", employeeId: "E003", employeeName: "Mike Torres", department: "Sales", period: "H2 2025", rating: 3, goals: ["Hit $800K quota", "Complete CRM training"], reviewer: "Sarah Kim", status: "Completed", notes: "Met quota at 98%. CRM training completed. Needs improvement on pipeline hygiene.", reviewDate: "2026-01-16" },
  { id: "PRV004", employeeId: "E004", employeeName: "Linda Chen", department: "Finance", period: "H2 2025", rating: 5, goals: ["Close annual audit clean", "Implement new FP&A tool", "Reduce DSO by 10%"], reviewer: "CEO", status: "Completed", notes: "Outstanding. Clean audit, DSO reduced by 14%. FP&A tool launched on schedule.", reviewDate: "2026-01-20" },
  { id: "PRV005", employeeId: "E005", employeeName: "David Park", department: "Finance", period: "H2 2025", rating: 4, goals: ["Automate monthly close", "Reduce reporting errors"], reviewer: "Linda Chen", status: "Completed", notes: "Good progress on automation. Monthly close reduced from 5 to 3 days.", reviewDate: "2026-01-21" },
  { id: "PRV006", employeeId: "E006", employeeName: "Rachel Adams", department: "HR", period: "H2 2025", rating: 4, goals: ["Reduce attrition under 8%", "Complete eNPS rollout"], reviewer: "CEO", status: "Completed", notes: "Attrition held at 7.2%. eNPS programme fully live across all departments.", reviewDate: "2026-01-22" },
  { id: "PRV007", employeeId: "E007", employeeName: "Omar Hassan", department: "IT", period: "H2 2025", rating: 5, goals: ["Zero critical outages", "Deliver ERP phase 2", "SOC2 certification"], reviewer: "CEO", status: "Completed", notes: "Flawless infrastructure year. SOC2 Type II achieved. ERP delivered 2 weeks early.", reviewDate: "2026-01-23" },
  { id: "PRV008", employeeId: "E008", employeeName: "Jessica Lam", department: "IT", period: "H2 2025", rating: 4, goals: ["Ship 3 major features", "Achieve 90% test coverage"], reviewer: "Omar Hassan", status: "Completed", notes: "Delivered 4 features. Coverage at 88%. Strong contributor to code quality.", reviewDate: "2026-01-23" },
  { id: "PRV009", employeeId: "E009", employeeName: "Brian Scott", department: "Operations", period: "H2 2025", rating: 3, goals: ["95% on-time delivery", "Reduce waste 15%"], reviewer: "CEO", status: "Completed", notes: "On-time at 92%. Waste reduction initiative started but results pending.", reviewDate: "2026-01-24" },
  { id: "PRV010", employeeId: "E010", employeeName: "Mei Lin", department: "Marketing", period: "H2 2025", rating: 4, goals: ["Generate 500 MQLs", "Launch brand refresh"], reviewer: "CEO", status: "Completed", notes: "512 MQLs generated. Brand refresh launched on time with strong reception.", reviewDate: "2026-01-25" },
  { id: "PRV011", employeeId: "E001", employeeName: "Sarah Kim", department: "Sales", period: "H1 2026", rating: 0, goals: ["Exceed $2.5M quota", "Build 2 new verticals"], reviewer: "Linda Chen", status: "Draft", notes: "", reviewDate: "2026-07-01" },
  { id: "PRV012", employeeId: "E007", employeeName: "Omar Hassan", department: "IT", period: "H1 2026", rating: 0, goals: ["Complete cloud migration", "Hire 2 senior engineers"], reviewer: "CEO", status: "Draft", notes: "", reviewDate: "2026-07-01" },
];

// ─── PURCHASING ───────────────────────────────────────────────────────────────
export interface PurchaseOrder {
  id: string;
  vendor: string;
  date: string;
  expectedDelivery: string;
  items: number;
  total: number;
  status: "Pending" | "Approved" | "Received" | "Cancelled";
}

export const purchaseOrders: PurchaseOrder[] = [
  { id: "PO-2001", vendor: "Industrial Supplies Co", date: "2026-03-01", expectedDelivery: "2026-03-15", items: 5, total: 12400, status: "Received" },
  { id: "PO-2002", vendor: "TechParts Global", date: "2026-03-05", expectedDelivery: "2026-03-20", items: 3, total: 28700, status: "Approved" },
  { id: "PO-2003", vendor: "SafeGear Solutions", date: "2026-03-08", expectedDelivery: "2026-03-22", items: 8, total: 5600, status: "Pending" },
  { id: "PO-2004", vendor: "MetalWorks Ltd", date: "2026-03-10", expectedDelivery: "2026-03-25", items: 12, total: 43200, status: "Approved" },
  { id: "PO-2005", vendor: "ElectroPro Inc", date: "2026-03-12", expectedDelivery: "2026-03-28", items: 2, total: 18900, status: "Pending" },
  { id: "PO-2006", vendor: "ConsumPro Dist", date: "2026-02-25", expectedDelivery: "2026-03-10", items: 20, total: 3200, status: "Received" },
  { id: "PO-2007", vendor: "HeavyMach Corp", date: "2026-03-15", expectedDelivery: "2026-04-05", items: 1, total: 86000, status: "Pending" },
  { id: "PO-2008", vendor: "Fasteners World", date: "2026-01-10", expectedDelivery: "2026-01-20", items: 15, total: 880, status: "Cancelled" },
];

export interface Vendor {
  id: string;
  name: string;
  category: string;
  contact: string;
  email: string;
  rating: number;
  totalSpend: number;
  status: "Active" | "Inactive";
}

export const vendors: Vendor[] = [
  { id: "V001", name: "Industrial Supplies Co", category: "Consumables", contact: "Greg Hall", email: "ghall@indsupply.com", rating: 4.5, totalSpend: 128000, status: "Active" },
  { id: "V002", name: "TechParts Global", category: "Electronics", contact: "Amy Wong", email: "awong@techparts.com", rating: 4.8, totalSpend: 245000, status: "Active" },
  { id: "V003", name: "SafeGear Solutions", category: "Safety", contact: "Paul Kent", email: "pkent@safegear.com", rating: 4.2, totalSpend: 56000, status: "Active" },
  { id: "V004", name: "MetalWorks Ltd", category: "Raw Materials", contact: "Ivan Rossi", email: "irossi@metalworks.com", rating: 3.9, totalSpend: 382000, status: "Active" },
  { id: "V005", name: "ElectroPro Inc", category: "Electronics", contact: "Dana Bell", email: "dbell@electropro.com", rating: 4.6, totalSpend: 174000, status: "Active" },
  { id: "V006", name: "HeavyMach Corp", category: "Machinery", contact: "Rob Crane", email: "rcrane@heavymach.com", rating: 4.1, totalSpend: 510000, status: "Active" },
  { id: "V007", name: "Fasteners World", category: "Hardware", contact: "Sam Cho", email: "scho@fasteners.com", rating: 3.5, totalSpend: 14000, status: "Inactive" },
];

// ─── PAYMENTS ─────────────────────────────────────────────────────────────────
export type PaymentStatus = "Completed" | "Pending" | "Failed" | "Refunded";
export type PaymentMethod = "Credit Card" | "ACH Transfer" | "Wire Transfer" | "Check" | "Digital Wallet";

export interface Payment {
  id: string;
  date: string;
  payer: string;
  description: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  reference: string;
}

export const payments: Payment[] = [
  { id: "PAY-5001", date: "2026-03-22", payer: "Acme Corp", description: "INV-1001 Payment", amount: 24500, method: "ACH Transfer", status: "Completed", reference: "ACH-88291" },
  { id: "PAY-5002", date: "2026-03-21", payer: "Atlantic Logistics", description: "INV-1008 Payment", amount: 28900, method: "Wire Transfer", status: "Completed", reference: "WIRE-44512" },
  { id: "PAY-5003", date: "2026-03-20", payer: "Nexus Dynamics", description: "INV-1009 Partial", amount: 3000, method: "Credit Card", status: "Pending", reference: "CC-77342" },
  { id: "PAY-5004", date: "2026-03-19", payer: "TechNova Ltd", description: "INV-1002 Payment", amount: 18750, method: "ACH Transfer", status: "Pending", reference: "ACH-88405" },
  { id: "PAY-5005", date: "2026-03-18", payer: "BlueSky Partners", description: "Advance Payment", amount: 5000, method: "Check", status: "Completed", reference: "CHK-1120" },
  { id: "PAY-5006", date: "2026-03-17", payer: "Sunrise Manufacturing", description: "Deposit INV-1005", amount: 20000, method: "Wire Transfer", status: "Completed", reference: "WIRE-44499" },
  { id: "PAY-5007", date: "2026-03-15", payer: "GlobalRetail Inc", description: "Overdue INV-1003", amount: 32000, method: "ACH Transfer", status: "Failed", reference: "ACH-88310" },
  { id: "PAY-5008", date: "2026-03-14", payer: "PinnacleTech", description: "Refund - returned goods", amount: 4200, method: "Credit Card", status: "Refunded", reference: "CC-77210" },
  { id: "PAY-5009", date: "2026-03-13", payer: "Orion Enterprises", description: "Consulting Fees", amount: 12000, method: "Digital Wallet", status: "Completed", reference: "DW-11098" },
  { id: "PAY-5010", date: "2026-03-12", payer: "Vertex Solutions", description: "INV-1006 Payment", amount: 7650, method: "Check", status: "Pending", reference: "CHK-1118" },
];

export const paymentsByMethod = [
  { method: "ACH Transfer", total: 245000, count: 38 },
  { method: "Wire Transfer", total: 580000, count: 22 },
  { method: "Credit Card", total: 127000, count: 65 },
  { method: "Check", total: 84000, count: 31 },
  { method: "Digital Wallet", total: 42000, count: 18 },
];

export const paymentsTrend = [
  { week: "W1 Feb", received: 82000, outstanding: 45000 },
  { week: "W2 Feb", received: 94000, outstanding: 38000 },
  { week: "W3 Feb", received: 76000, outstanding: 52000 },
  { week: "W4 Feb", received: 110000, outstanding: 29000 },
  { week: "W1 Mar", received: 98000, outstanding: 41000 },
  { week: "W2 Mar", received: 125000, outstanding: 36000 },
  { week: "W3 Mar", received: 115000, outstanding: 48000 },
];

// ─── SYSTEM USERS ─────────────────────────────────────────────────────────────
export type UserRole = "Admin" | "Finance" | "HR" | "Sales" | "Inventory" | "Purchasing" | "Viewer";
export type UserStatus = "Active" | "Inactive" | "Pending";

export interface SystemUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  role: UserRole;
  department: string;
  phone: string;
  status: UserStatus;
  avatar: string;
  lastLogin: string;
  createdAt: string;
}

export const systemUsers: SystemUser[] = [
  { id: "USR001", firstName: "Alex", lastName: "Kumar", email: "a.kumar@nexaerp.com", username: "akumar", role: "Admin", department: "IT", phone: "+1-555-9001", status: "Active", avatar: "AK", lastLogin: "2026-03-25 08:30", createdAt: "2024-01-01" },
  { id: "USR002", firstName: "Linda", lastName: "Chen", email: "l.chen@nexaerp.com", username: "lchen", role: "Finance", department: "Finance", phone: "+1-555-9002", status: "Active", avatar: "LC", lastLogin: "2026-03-25 09:15", createdAt: "2024-01-01" },
  { id: "USR003", firstName: "Rachel", lastName: "Adams", email: "r.adams@nexaerp.com", username: "radams", role: "HR", department: "HR", phone: "+1-555-9003", status: "Active", avatar: "RA", lastLogin: "2026-03-24 17:40", createdAt: "2024-01-01" },
  { id: "USR004", firstName: "Sarah", lastName: "Kim", email: "s.kim@nexaerp.com", username: "skim", role: "Sales", department: "Sales", phone: "+1-555-9004", status: "Active", avatar: "SK", lastLogin: "2026-03-25 08:48", createdAt: "2024-01-15" },
  { id: "USR005", firstName: "Omar", lastName: "Hassan", email: "o.hassan@nexaerp.com", username: "ohassan", role: "Admin", department: "IT", phone: "+1-555-9005", status: "Active", avatar: "OH", lastLogin: "2026-03-25 08:05", createdAt: "2024-01-01" },
  { id: "USR006", firstName: "Brian", lastName: "Scott", email: "b.scott@nexaerp.com", username: "bscott", role: "Inventory", department: "Operations", phone: "+1-555-9006", status: "Active", avatar: "BS", lastLogin: "2026-03-22 14:30", createdAt: "2024-02-01" },
  { id: "USR007", firstName: "James", lastName: "Carter", email: "j.carter@nexaerp.com", username: "jcarter", role: "Sales", department: "Sales", phone: "+1-555-9007", status: "Active", avatar: "JC", lastLogin: "2026-03-23 10:00", createdAt: "2024-02-01" },
  { id: "USR008", firstName: "Dana", lastName: "Reyes", email: "d.reyes@nexaerp.com", username: "dreyes", role: "Purchasing", department: "Purchasing", phone: "+1-555-9008", status: "Active", avatar: "DR", lastLogin: "2026-03-23 09:20", createdAt: "2024-03-01" },
  { id: "USR009", firstName: "New", lastName: "User", email: "newuser@nexaerp.com", username: "nuser", role: "Viewer", department: "General", phone: "", status: "Pending", avatar: "NU", lastLogin: "", createdAt: "2026-03-20" },
];

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
export type NotificationType = "info" | "warning" | "error" | "success";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  module: string;
  isRead: boolean;
  createdAt: string;
}

export const appNotifications: AppNotification[] = [
  { id: "NTF001", type: "error", title: "Overdue Invoice", message: "INV-1003 (GlobalRetail Inc · $32,000) is 10 days overdue.", module: "Finance", isRead: false, createdAt: "2026-03-25 10:00" },
  { id: "NTF002", type: "warning", title: "Low Stock Alert", message: "P002 – Bolt Set M10: only 8 units left (reorder level: 50).", module: "Inventory", isRead: false, createdAt: "2026-03-25 09:45" },
  { id: "NTF003", type: "warning", title: "Low Stock Alert", message: "P009 – PLC Controller S7: only 3 units remaining.", module: "Inventory", isRead: false, createdAt: "2026-03-24 15:30" },
  { id: "NTF004", type: "info", title: "Payroll Due Soon", message: "April 2026 payroll processing is due in 6 days (Apr 30).", module: "HR", isRead: false, createdAt: "2026-03-24 09:00" },
  { id: "NTF005", type: "info", title: "PO Awaiting Approval", message: "PO-2003 (SafeGear Solutions · $5,600) is pending your approval.", module: "Purchasing", isRead: false, createdAt: "2026-03-23 14:00" },
  { id: "NTF006", type: "info", title: "PO Awaiting Approval", message: "PO-2005 (ElectroPro Inc · $18,900) is pending your approval.", module: "Purchasing", isRead: false, createdAt: "2026-03-23 11:30" },
  { id: "NTF007", type: "warning", title: "Contract Expiring", message: "Vertex Solutions support contract expires in 14 days.", module: "CRM", isRead: false, createdAt: "2026-03-22 08:00" },
  { id: "NTF008", type: "success", title: "Payment Received", message: "INV-1008 (Atlantic Logistics · $28,900) has been paid.", module: "Finance", isRead: true, createdAt: "2026-03-20 16:00" },
  { id: "NTF009", type: "success", title: "Deal Closed", message: "OPP007 – Nexus Dev Tools License ($78,000) marked Closed Won.", module: "Sales", isRead: true, createdAt: "2026-03-15 13:00" },
  { id: "NTF010", type: "error", title: "Overdue Invoice", message: "INV-1006 (Vertex Solutions · $7,650) is 5 days overdue.", module: "Finance", isRead: true, createdAt: "2026-03-22 07:00" },
];

// ─── AUDIT LOG ────────────────────────────────────────────────────────────────
export interface AuditEntry {
  id: string;
  userId: string;
  userName: string;
  action: string;
  module: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}

export const auditLog: AuditEntry[] = [
  { id: "AUD001", userId: "USR001", userName: "Alex Kumar", action: "User Created", module: "Settings", details: "Created user account for New User (nuser)", ipAddress: "192.168.1.1", timestamp: "2026-03-25 09:15:32" },
  { id: "AUD002", userId: "USR004", userName: "Sarah Kim", action: "Invoice Updated", module: "Finance", details: "Updated INV-1001 status from Pending to Paid", ipAddress: "192.168.1.45", timestamp: "2026-03-25 08:48:20" },
  { id: "AUD003", userId: "USR001", userName: "Alex Kumar", action: "Login", module: "System", details: "Successful login", ipAddress: "192.168.1.1", timestamp: "2026-03-25 08:30:00" },
  { id: "AUD004", userId: "USR005", userName: "Omar Hassan", action: "Login", module: "System", details: "Successful login", ipAddress: "10.0.0.5", timestamp: "2026-03-25 08:05:14" },
  { id: "AUD005", userId: "USR007", userName: "James Carter", action: "Opportunity Updated", module: "CRM", details: "Changed OPP005 stage from Decision to Closed Won", ipAddress: "192.168.1.88", timestamp: "2026-03-24 17:22:10" },
  { id: "AUD006", userId: "USR002", userName: "Linda Chen", action: "Payroll Processed", module: "HR", details: "Processed March 2026 payroll for 12 employees", ipAddress: "192.168.1.12", timestamp: "2026-03-24 15:00:01" },
  { id: "AUD007", userId: "USR003", userName: "Rachel Adams", action: "Employee Updated", module: "HR", details: "Updated E011 (Tyler Johnson) — title changed", ipAddress: "192.168.1.20", timestamp: "2026-03-24 11:30:55" },
  { id: "AUD008", userId: "USR006", userName: "Brian Scott", action: "Inventory Adjusted", module: "Inventory", details: "Adjusted P001 (Industrial Pump A200) qty: 40 → 45", ipAddress: "192.168.1.77", timestamp: "2026-03-23 16:14:08" },
  { id: "AUD009", userId: "USR005", userName: "Omar Hassan", action: "PO Approved", module: "Purchasing", details: "Approved PO-2004 (MetalWorks Ltd · $43,200)", ipAddress: "10.0.0.5", timestamp: "2026-03-23 14:58:30" },
  { id: "AUD010", userId: "USR001", userName: "Alex Kumar", action: "Settings Changed", module: "Settings", details: "Updated company profile: phone number changed", ipAddress: "192.168.1.1", timestamp: "2026-03-22 10:00:00" },
  { id: "AUD011", userId: "USR004", userName: "Sarah Kim", action: "Quote Created", module: "Sales", details: "Created QT001 for TechNova Ltd — $43,200", ipAddress: "192.168.1.45", timestamp: "2026-03-22 09:30:00" },
  { id: "AUD012", userId: "USR007", userName: "James Carter", action: "Contact Created", module: "CRM", details: "Created new contact: Laura Sánchez (GlobalRetail Inc)", ipAddress: "192.168.1.88", timestamp: "2026-03-21 16:00:00" },
  { id: "AUD013", userId: "USR002", userName: "Linda Chen", action: "Invoice Created", module: "Finance", details: "Created INV-1010 for Orion Enterprises — $39,500", ipAddress: "192.168.1.12", timestamp: "2026-03-21 11:20:15" },
  { id: "AUD014", userId: "USR009", userName: "New User", action: "Login Failed", module: "System", details: "Failed login attempt for username: nuser (wrong password)", ipAddress: "10.0.0.99", timestamp: "2026-03-20 18:45:00" },
  { id: "AUD015", userId: "USR001", userName: "Alex Kumar", action: "Role Updated", module: "Settings", details: "Updated Finance role — added Purchasing read access", ipAddress: "192.168.1.1", timestamp: "2026-03-19 09:00:00" },
];

// ─── COMPANY PROFILE ─────────────────────────────────────────────────────────
export interface CompanyProfile {
  name: string;
  tagline: string;
  industry: string;
  taxId: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  email: string;
  website: string;
  currency: string;
  timezone: string;
  fiscalYearStart: string;
  dateFormat: string;
  logoEmoji: string;
}

export const companyProfile: CompanyProfile = {
  name: "NexaERP Corp",
  tagline: "Powering Business Operations",
  industry: "Technology",
  taxId: "83-2749012",
  address: "1200 Innovation Drive, Suite 800",
  city: "Austin",
  state: "TX",
  zip: "78701",
  country: "United States",
  phone: "+1 (512) 555-9000",
  email: "admin@nexaerp.com",
  website: "https://nexaerp.com",
  currency: "USD",
  timezone: "America/Chicago (CST)",
  fiscalYearStart: "January 1",
  dateFormat: "MM/DD/YYYY",
  logoEmoji: "⚡",
};
