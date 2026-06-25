import React, { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from "recharts";
import Modal from "../components/Modal";
import ColumnPicker, { useColumnPicker, ColDef } from "../components/ColumnPicker";
import {
  Employee, employees as initEmployees,
  LeaveRequest, leaveRequests as initLeaveRequests,
  PayrollRecord, payrollRecords as initPayroll,
  SalaryHistory, salaryHistory as initSalaryHistory,
  PerformanceReview, performanceReviews as initReviews,
  EmployeeBenefit, employeeBenefits as initBenefits,
  TaxSummary, taxSummaries as initTaxSummaries,
  headcountByDept,
} from "../data/mockData";
import {
  Plus, Search, Edit2, Trash2, Check, X, Download, TrendingUp, User,
  Calendar, DollarSign, Star, ChevronUp, ChevronLeft, ChevronRight, ChevronDown,
} from "lucide-react";

//  constants 
const DEPARTMENTS = ["All", "Sales", "Finance", "HR", "IT", "Operations", "Marketing"];
const LEAVE_TYPES  = ["Annual", "Sick", "Personal", "Maternity", "Paternity", "Unpaid"];
const TABS = ["Overview", "Employees", "Leave", "Payroll", "Salary", "Performance", "Vacations"];

const EMP_COLS: ColDef[] = [
  { key: "name",       label: "Employee",     required: true },
  { key: "dept",       label: "Department" },
  { key: "position",   label: "Position" },
  { key: "manager",    label: "Manager" },
  { key: "contact",    label: "Contact" },
  { key: "location",   label: "Location" },
  { key: "dob",        label: "Date of Birth" },
  { key: "gender",     label: "Gender" },
  { key: "empType",    label: "Employment Type" },
  { key: "startDate",  label: "Start Date" },
  { key: "salary",     label: "Salary" },
  { key: "emergency",  label: "Emergency Contact" },
  { key: "status",     label: "Status" },
  { key: "actions",    label: "Actions",      required: true },
];

const LEAVE_COLS: ColDef[] = [
  { key: "employee",  label: "Employee",  required: true },
  { key: "type",      label: "Type" },
  { key: "from",      label: "From" },
  { key: "to",        label: "To" },
  { key: "days",      label: "Days" },
  { key: "reason",    label: "Reason" },
  { key: "applied",   label: "Applied" },
  { key: "approvedBy",label: "Approved By" },
  { key: "status",    label: "Status" },
  { key: "actions",   label: "Actions",   required: true },
];

const PAYROLL_COLS: ColDef[] = [
  { key: "employee",   label: "Employee",       required: true },
  { key: "dept",       label: "Department" },
  { key: "base",       label: "Base (Monthly)" },
  { key: "bonus",      label: "Bonus" },
  { key: "deductions", label: "Benefits Ded." },
  { key: "taxes",      label: "Taxes" },
  { key: "netPay",     label: "Net Pay" },
  { key: "method",     label: "Payment Method" },
  { key: "status",     label: "Status" },
  { key: "actions",    label: "Actions",        required: true },
];

const SALARY_COLS: ColDef[] = [
  { key: "name",    label: "Employee",      required: true },
  { key: "dept",    label: "Department" },
  { key: "position",label: "Position" },
  { key: "annual",  label: "Annual Salary" },
  { key: "monthly", label: "Monthly Base" },
];

const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
const fullName = (e: Employee) => `${e.firstName} ${e.lastName}`;

//  helper: star row 
function StarRow({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <div className="star-rating">
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={`star${i < rating ? " filled" : ""}`}></span>
      ))}
    </div>
  );
}

//  helper: leave badge 
function LeaveBadge({ status }: { status: string }) {
  const cls = status === "Approved" ? "leave-badge--approved"
            : status === "Rejected" ? "leave-badge--rejected"
            : "leave-badge--pending";
  return <span className={`leave-badge ${cls}`}>{status}</span>;
}

//  helper: export csv 
function exportCSV(rows: object[], filename: string) {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(","), ...rows.map(r =>
    headers.map(h => JSON.stringify((r as any)[h] ?? "")).join(",")
  )].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = filename;
  a.click();
}

//  org chart  
const DEPT_COLORS: Record<string, string> = {
  Sales: "#3b82f6", Finance: "#10b981", HR: "#8b5cf6",
  IT: "#f59e0b", Operations: "#ef4444", Marketing: "#ec4899",
};

function OrgNode({ emp, allEmps }: { emp: Employee; allEmps: Employee[] }) {
  const [collapsed, setCollapsed] = React.useState(false);
  const reports = allEmps.filter(e => e.managerId === emp.id);
  const color = DEPT_COLORS[emp.department] || "#6366f1";
  return (
    <div className="org-node">
      <div className="org-card" style={{ borderTopColor: color }}>
        <div className="org-card-avatar" style={{ background: color + "20", color }}>
          {emp.firstName[0]}{emp.lastName[0]}
        </div>
        <div className="org-card-info">
          <div className="org-card-name">{emp.firstName} {emp.lastName}</div>
          <div className="org-card-title">{emp.position}</div>
          <span className="org-dept-badge" style={{ background: color + "15", color }}>{emp.department}</span>
          {emp.status !== "Active" && (
            <span className={`status-badge status-${emp.status === "On Leave" ? "pending" : "overdue"}`} style={{ fontSize: 10, display: "inline-block", marginLeft: 4 }}>{emp.status}</span>
          )}
        </div>
        {reports.length > 0 && (
          <button className="org-toggle-btn" onClick={() => setCollapsed(c => !c)} title={collapsed ? "Expand" : "Collapse"}>
            {collapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
            <span style={{ fontSize: 11 }}>{reports.length}</span>
          </button>
        )}
      </div>
      {!collapsed && reports.length > 0 && (
        <div className="org-children">
          {reports.map(r => <OrgNode key={r.id} emp={r} allEmps={allEmps} />)}
        </div>
      )}
    </div>
  );
}

//  main component 
export default function HR() {
  const [activeTab, setActiveTab] = useState("Overview");

  const empCols     = useColumnPicker(EMP_COLS);
  const leaveCols   = useColumnPicker(LEAVE_COLS);
  const payrollCols = useColumnPicker(PAYROLL_COLS);
  const salaryCols  = useColumnPicker(SALARY_COLS);

  //  Employee state 
  const [empList, setEmpList]       = useState<Employee[]>(initEmployees);
  const [empSearch, setEmpSearch]   = useState("");
  const [empDept, setEmpDept]       = useState("All");
  const [empStatus, setEmpStatus]   = useState("All");
  const [empView, setEmpView]       = useState<"table" | "org">("table");
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editEmp, setEditEmp]       = useState<Employee | null>(null);
  const [empForm, setEmpForm]       = useState({
    firstName: "", lastName: "", department: "Sales", position: "", email: "",
    phone: "", startDate: "", salary: "", status: "Active" as Employee["status"],
    dateOfBirth: "", gender: "Prefer not to say" as Employee["gender"],
    employmentType: "Full-time" as Employee["employmentType"],
    address: "", city: "", state: "", country: "United States", postalCode: "",
    emergencyContact: "", emergencyPhone: "", managerId: "",
  });

  //  Leave state 
  const [leaveList, setLeaveList]     = useState<LeaveRequest[]>(initLeaveRequests);
  const [leaveSearch, setLeaveSearch] = useState("");
  const [leaveStatus, setLeaveStatus] = useState("All");
  const [leaveType, setLeaveType]     = useState("All");
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [leaveForm, setLeaveForm]     = useState({
    employeeId: "E001", type: "Annual" as LeaveRequest["type"],
    startDate: "", endDate: "", reason: "",
  });

  //  Payroll state 
  const [payrollList, setPayrollList] = useState<PayrollRecord[]>(initPayroll);
  const [payrollMonth, setPayrollMonth] = useState("2026-04");
  const [payrollSubTab, setPayrollSubTab] = useState<"processing" | "benefits" | "tax">("processing");
  const [showBonusModal, setShowBonusModal] = useState(false);
  const [bonusTarget, setBonusTarget] = useState<PayrollRecord | null>(null);
  const [bonusForm, setBonusForm]     = useState({ bonus: "", deductions: "" });

  //  Benefits state 
  const [benefitList, setBenefitList]     = useState<EmployeeBenefit[]>(initBenefits);
  const [benefitEmpFilter, setBenefitEmpFilter] = useState("All");
  const [benefitTypeFilter, setBenefitTypeFilter] = useState("All");
  const [showBenefitModal, setShowBenefitModal] = useState(false);
  const [editBenefit, setEditBenefit]     = useState<EmployeeBenefit | null>(null);
  const [benefitForm, setBenefitForm]     = useState({
    employeeId: "E001", type: "Health Insurance" as EmployeeBenefit["type"],
    plan: "", employerCost: "", employeeCost: "", enrolledDate: "",
    status: "Active" as EmployeeBenefit["status"],
  });

  //  Tax state 
  const [taxList]                         = useState<TaxSummary[]>(initTaxSummaries);
  const [taxEmpFilter, setTaxEmpFilter]   = useState("All");
  const [taxYear, setTaxYear]             = useState("2025");
  const [taxSearch, setTaxSearch]         = useState("");

  //  Salary state 
  const [salaryHistoryList, setSalaryHistoryList] = useState<SalaryHistory[]>(initSalaryHistory);
  const [salaryEmpFilter, setSalaryEmpFilter]     = useState("All");
  const [showIncreaseModal, setShowIncreaseModal] = useState(false);
  const [increaseForm, setIncreaseForm] = useState({
    employeeId: "E001", increaseType: "percent" as "percent" | "fixed",
    value: "", reason: "", effectiveDate: "", approvedBy: "",
  });

  //  Performance state 
  const [reviewList, setReviewList]       = useState<PerformanceReview[]>(initReviews);
  const [reviewEmpFilter, setReviewEmpFilter] = useState("All");
  const [reviewDeptFilter, setReviewDeptFilter] = useState("All");
  const [reviewSearch, setReviewSearch]   = useState("");
  const [reviewStatus, setReviewStatus]   = useState("All");
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [editReview, setEditReview]       = useState<PerformanceReview | null>(null);
  const [reviewForm, setReviewForm]       = useState({
    employeeId: "E001", period: "", rating: "3",
    reviewer: "", notes: "", goals: "",
  });

  //  Vacation calendar state 
  const [calDate, setCalDate]             = useState(() => new Date(2026, 2, 1));
  const [calDeptFilter, setCalDeptFilter] = useState("All");

  // 
  //  Derived values 
  const activeEmps = empList.filter(e => e.status === "Active").length;
  const onLeave    = empList.filter(e => e.status === "On Leave").length;
  const pendingLeaves = leaveList.filter(l => l.status === "Pending").length;
  const thisMonthPayroll = payrollList
    .filter(p => p.month === payrollMonth)
    .reduce((s, p) => s + p.netPay, 0);
  const avgRating = (() => {
    const done = reviewList.filter(r => r.status === "Completed" && r.rating > 0);
    return done.length ? (done.reduce((s, r) => s + r.rating, 0) / done.length).toFixed(1) : "";
  })();
  const managerOf = (e: Employee): string => {
    if (!e.managerId) return "—";
    const mgr = empList.find(m => m.id === e.managerId);
    return mgr ? `${mgr.firstName} ${mgr.lastName}` : "—";
  };

  // 
  //  Employee CRUD 
  const openAddEmp = () => {
    setEditEmp(null);
    setEmpForm({
      firstName: "", lastName: "", department: "Sales", position: "", email: "",
      phone: "", startDate: "", salary: "", status: "Active",
      dateOfBirth: "", gender: "Prefer not to say", employmentType: "Full-time",
      address: "", city: "", state: "", country: "United States", postalCode: "",
      emergencyContact: "", emergencyPhone: "", managerId: "",
    });
    setShowEmpModal(true);
  };
  const openEditEmp = (e: Employee) => {
    setEditEmp(e);
    setEmpForm({
      firstName: e.firstName, lastName: e.lastName, department: e.department, position: e.position,
      email: e.email, phone: e.phone, startDate: e.startDate, salary: String(e.salary), status: e.status,
      dateOfBirth: e.dateOfBirth, gender: e.gender, employmentType: e.employmentType,
      address: e.address, city: e.city, state: e.state, country: e.country, postalCode: e.postalCode,
      emergencyContact: e.emergencyContact, emergencyPhone: e.emergencyPhone, managerId: e.managerId ?? "",
    });
    setShowEmpModal(true);
  };
  const saveEmp = () => {
    if (!empForm.firstName.trim() || !empForm.lastName.trim() || !empForm.position.trim()) return;
    const mgr = empForm.managerId || undefined;
    if (editEmp) {
      setEmpList(prev => prev.map(e => e.id === editEmp.id ? { ...e, ...empForm, salary: Number(empForm.salary), managerId: mgr } : e));
    } else {
      const newEmp: Employee = {
        id: `E${String(empList.length + 1).padStart(3, "0")}`,
        ...empForm, salary: Number(empForm.salary), managerId: mgr,
      };
      setEmpList(prev => [...prev, newEmp]);
    }
    setShowEmpModal(false);
  };
  const deleteEmp = (id: string) => setEmpList(prev => prev.filter(e => e.id !== id));

  const filteredEmps = empList.filter(e => {
    const q = empSearch.toLowerCase();
    return (
      (fullName(e).toLowerCase().includes(q) || e.position.toLowerCase().includes(q) || e.email.toLowerCase().includes(q)) &&
      (empDept === "All" || e.department === empDept) &&
      (empStatus === "All" || e.status === empStatus)
    );
  });

  // 
  //  Leave CRUD 
  const submitLeave = () => {
    if (!leaveForm.startDate || !leaveForm.endDate || !leaveForm.reason.trim()) return;
    const emp = empList.find(e => e.id === leaveForm.employeeId);
    if (!emp) return;
    const start = new Date(leaveForm.startDate);
    const end   = new Date(leaveForm.endDate);
    const days  = Math.max(1, Math.round((end.getTime() - start.getTime()) / 86400000) + 1);
    const req: LeaveRequest = {
      id: `LR${String(leaveList.length + 1).padStart(3, "0")}`,
      employeeId: emp.id, employeeName: fullName(emp), department: emp.department,
      type: leaveForm.type, startDate: leaveForm.startDate, endDate: leaveForm.endDate,
      days, reason: leaveForm.reason, status: "Pending",
      appliedOn: new Date().toISOString().split("T")[0],
    };
    setLeaveList(prev => [req, ...prev]);
    setShowLeaveModal(false);
    setLeaveForm({ employeeId: "E001", type: "Annual", startDate: "", endDate: "", reason: "" });
  };
  const approveLeave = (id: string) => setLeaveList(prev => prev.map(l => l.id === id ? { ...l, status: "Approved" as const, approvedBy: "Rachel Adams" } : l));
  const rejectLeave  = (id: string) => setLeaveList(prev => prev.map(l => l.id === id ? { ...l, status: "Rejected" as const, approvedBy: "Rachel Adams" } : l));
  const deleteLeave  = (id: string) => setLeaveList(prev => prev.filter(l => l.id !== id));

  const filteredLeaves = leaveList.filter(l => {
    const q = leaveSearch.toLowerCase();
    return (
      (l.employeeName.toLowerCase().includes(q) || l.type.toLowerCase().includes(q)) &&
      (leaveStatus === "All" || l.status === leaveStatus) &&
      (leaveType === "All" || l.type === leaveType)
    );
  });

  // 
  //  Payroll 
  const monthPayroll = payrollList.filter(p => p.month === payrollMonth);
  const totalGross   = monthPayroll.reduce((s, p) => s + p.baseSalary + p.bonus, 0);
  const totalBonus   = monthPayroll.reduce((s, p) => s + p.bonus, 0);
  const totalDeduct  = monthPayroll.reduce((s, p) => s + p.deductions, 0);
  const totalTaxes   = monthPayroll.reduce((s, p) => s + p.taxFederal + p.taxState + p.taxSS + p.taxMedicare, 0);
  const totalNet     = monthPayroll.reduce((s, p) => s + p.netPay, 0);

  const runPayroll = () => {
    setPayrollList(prev => prev.map(p =>
      p.month === payrollMonth ? { ...p, status: "Processed" as const, disbursed: true } : p
    ));
  };
  const openBonusModal = (rec: PayrollRecord) => {
    setBonusTarget(rec);
    setBonusForm({ bonus: String(rec.bonus), deductions: String(rec.deductions) });
    setShowBonusModal(true);
  };
  const saveBonusDeductions = () => {
    if (!bonusTarget) return;
    setPayrollList(prev => prev.map(p => {
      if (p.id !== bonusTarget.id) return p;
      const bonus = Number(bonusForm.bonus) || 0;
      const deductions = Number(bonusForm.deductions) || 0;
      const gross = p.baseSalary + bonus;
      const taxFederal = Math.round(gross * 0.2);
      const taxState   = Math.round(gross * 0.06);
      const taxSS      = Math.round(gross * 0.062);
      const taxMedicare= Math.round(gross * 0.0145);
      const netPay = gross - deductions - taxFederal - taxState - taxSS - taxMedicare;
      return { ...p, bonus, deductions, taxFederal, taxState, taxSS, taxMedicare, netPay };
    }));
    setShowBonusModal(false);
  };

  //  Benefits 
  const openAddBenefit = () => {
    setEditBenefit(null);
    setBenefitForm({ employeeId: "E001", type: "Health Insurance", plan: "", employerCost: "", employeeCost: "", enrolledDate: "", status: "Active" });
    setShowBenefitModal(true);
  };
  const openEditBenefit = (b: EmployeeBenefit) => {
    setEditBenefit(b);
    setBenefitForm({ employeeId: b.employeeId, type: b.type, plan: b.plan, employerCost: String(b.employerCost), employeeCost: String(b.employeeCost), enrolledDate: b.enrolledDate, status: b.status });
    setShowBenefitModal(true);
  };
  const saveBenefit = () => {
    if (!benefitForm.plan.trim()) return;
    const emp = empList.find(e => e.id === benefitForm.employeeId);
    if (!emp) return;
    if (editBenefit) {
      setBenefitList(prev => prev.map(b => b.id === editBenefit.id ? { ...b, ...benefitForm, employerCost: Number(benefitForm.employerCost), employeeCost: Number(benefitForm.employeeCost) } : b));
    } else {
      const nb: EmployeeBenefit = {
        id: `BEN${String(benefitList.length + 1).padStart(3, "0")}`,
        employeeId: emp.id, employeeName: fullName(emp), department: emp.department,
        type: benefitForm.type, plan: benefitForm.plan,
        employerCost: Number(benefitForm.employerCost), employeeCost: Number(benefitForm.employeeCost),
        enrolledDate: benefitForm.enrolledDate || new Date().toISOString().split("T")[0],
        status: benefitForm.status,
      };
      setBenefitList(prev => [...prev, nb]);
    }
    setShowBenefitModal(false);
    setEditBenefit(null);
  };
  const deleteBenefit = (id: string) => setBenefitList(prev => prev.filter(b => b.id !== id));

  const filteredBenefits = benefitList.filter(b =>
    (benefitEmpFilter === "All" || b.employeeId === benefitEmpFilter) &&
    (benefitTypeFilter === "All" || b.type === benefitTypeFilter)
  );
  const totalEmployerCost = filteredBenefits.reduce((s, b) => s + b.employerCost, 0);
  const totalEmployeeCost = filteredBenefits.reduce((s, b) => s + b.employeeCost, 0);

  const filteredTax = taxList.filter(t =>
    (taxEmpFilter === "All" || t.employeeId === taxEmpFilter) &&
    (String(t.year) === taxYear) &&
    (!taxSearch || t.employeeName.toLowerCase().includes(taxSearch.toLowerCase()) || t.department.toLowerCase().includes(taxSearch.toLowerCase()))
  );
  const totalFederal = filteredTax.reduce((s, t) => s + t.federalWithheld, 0);
  const totalState   = filteredTax.reduce((s, t) => s + t.stateWithheld, 0);
  const totalSS      = filteredTax.reduce((s, t) => s + t.socialSecurity, 0);
  const totalMedic   = filteredTax.reduce((s, t) => s + t.medicare, 0);

  // 
  //  Salary Increase 
  const applyIncrease = () => {
    const emp = empList.find(e => e.id === increaseForm.employeeId);
    if (!emp || !increaseForm.value || !increaseForm.effectiveDate) return;
    const prev = emp.salary;
    const delta = increaseForm.increaseType === "percent"
      ? Math.round(prev * Number(increaseForm.value) / 100)
      : Number(increaseForm.value);
    const newSal = prev + delta;
    const pct = parseFloat(((delta / prev) * 100).toFixed(1));
    const record: SalaryHistory = {
      id: `SH${String(salaryHistoryList.length + 1).padStart(3, "0")}`,
      employeeId: emp.id, employeeName: fullName(emp), department: emp.department,
      effectiveDate: increaseForm.effectiveDate,
      previousSalary: prev, newSalary: newSal,
      increaseAmount: delta, increasePercent: pct,
      reason: increaseForm.reason || "Salary adjustment",
      approvedBy: increaseForm.approvedBy || "Manager",
    };
    setSalaryHistoryList(prev => [record, ...prev]);
    setEmpList(prev => prev.map(e => e.id === emp.id ? { ...e, salary: newSal } : e));
    setShowIncreaseModal(false);
    setIncreaseForm({ employeeId: "E001", increaseType: "percent", value: "", reason: "", effectiveDate: "", approvedBy: "" });
  };

  const filteredSalaryHistory = salaryHistoryList.filter(s =>
    salaryEmpFilter === "All" || s.employeeId === salaryEmpFilter
  );

  // 
  //  Performance 
  const openNewReview = () => {
    setEditReview(null);
    setReviewForm({ employeeId: "E001", period: "", rating: "3", reviewer: "", notes: "", goals: "" });
    setShowReviewModal(true);
  };
  const openEditReview = (r: PerformanceReview) => {
    setEditReview(r);
    setReviewForm({
      employeeId: r.employeeId,
      period: r.period,
      rating: String(r.rating),
      reviewer: r.reviewer,
      notes: r.notes,
      goals: r.goals.join("\n"),
    });
    setShowReviewModal(true);
  };
  const submitReview = () => {
    if (!reviewForm.period.trim() || !reviewForm.reviewer.trim()) return;
    const emp = empList.find(e => e.id === reviewForm.employeeId);
    if (!emp) return;
    const updatedFields = {
      employeeId: emp.id, employeeName: fullName(emp), department: emp.department,
      period: reviewForm.period, rating: Number(reviewForm.rating),
      goals: reviewForm.goals.split("\n").map(g => g.trim()).filter(Boolean),
      reviewer: reviewForm.reviewer,
      status: (Number(reviewForm.rating) > 0 ? "Completed" : "Draft") as PerformanceReview["status"],
      notes: reviewForm.notes,
    };
    if (editReview) {
      setReviewList(prev => prev.map(r => r.id === editReview.id ? { ...r, ...updatedFields } : r));
    } else {
      const rev: PerformanceReview = {
        id: `PRV${String(reviewList.length + 1).padStart(3, "0")}`,
        ...updatedFields,
        reviewDate: new Date().toISOString().split("T")[0],
      };
      setReviewList(prev => [rev, ...prev]);
    }
    setShowReviewModal(false);
    setEditReview(null);
    setReviewForm({ employeeId: "E001", period: "", rating: "3", reviewer: "", notes: "", goals: "" });
  };
  const deleteReview = (id: string) => setReviewList(prev => prev.filter(r => r.id !== id));

  const filteredReviews = reviewList.filter(r => {
    const q = reviewSearch.toLowerCase();
    return (
      (reviewEmpFilter === "All" || r.employeeId === reviewEmpFilter) &&
      (reviewDeptFilter === "All" || r.department === reviewDeptFilter) &&
      (reviewStatus === "All" || r.status === reviewStatus) &&
      (!q || r.employeeName.toLowerCase().includes(q) || r.reviewer.toLowerCase().includes(q) || r.period.toLowerCase().includes(q))
    );
  });

  //  Vacation calendar derived 
  const calYear        = calDate.getFullYear();
  const calMon         = calDate.getMonth();
  const calFirstDow    = new Date(calYear, calMon, 1).getDay();
  const calDaysInMonth = new Date(calYear, calMon + 1, 0).getDate();
  const calTotalCells  = Math.ceil((calFirstDow + calDaysInMonth) / 7) * 7;
  const calApprovedLeaves = leaveList.filter(l =>
    l.status === "Approved" &&
    (calDeptFilter === "All" || l.department === calDeptFilter)
  );
  const leavesOnDay = (y: number, m: number, d: number): LeaveRequest[] => {
    const t = new Date(y, m, d).getTime();
    return calApprovedLeaves.filter(l => {
      const s = new Date(l.startDate + "T00:00:00").getTime();
      const e = new Date(l.endDate + "T00:00:00").getTime();
      return t >= s && t <= e;
    });
  };

  // 
  //  Render 
  return (
    <div className="page-content">
      <div className="page-header">
        <h1 className="page-title">Human Resources</h1>
        <p className="page-subtitle">Manage employees, leave, payroll and performance</p>
      </div>

      {/* Tab bar */}
      <div className="card" style={{ marginBottom: 20, padding: "12px 16px" }}>
        <div className="tab-bar--scrollable">
          {TABS.map(t => (
            <button key={t} className={`tab-btn${activeTab === t ? " active" : ""}`} onClick={() => setActiveTab(t)}>{t}</button>
          ))}
        </div>
      </div>

      {/*  OVERVIEW  */}
      {activeTab === "Overview" && (
        <>
          <div className="hr-kpi-grid">
            {[
              { label: "Total Employees", value: empList.length, icon: <User size={20} />, color: "#6366f1" },
              { label: "Active", value: activeEmps, icon: <Check size={20} />, color: "#10b981" },
              { label: "On Leave", value: onLeave, icon: <Calendar size={20} />, color: "#f59e0b" },
              { label: "Pending Leave Requests", value: pendingLeaves, icon: <Calendar size={20} />, color: "#ef4444" },
              { label: "Monthly Payroll (Net)", value: fmt(thisMonthPayroll), icon: <DollarSign size={20} />, color: "#6366f1" },
              { label: "Avg Performance Rating", value: `${avgRating} / 5`, icon: <Star size={20} />, color: "#f59e0b" },
            ].map(k => (
              <div key={k.label} className="card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: k.color + "18", display: "flex", alignItems: "center", justifyContent: "center", color: k.color, flexShrink: 0 }}>{k.icon}</div>
                <div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 2 }}>{k.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 700 }}>{k.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="charts-row">
            <div className="card">
              <div className="card-title">Headcount by Department</div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={headcountByDept} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="dept" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <div className="card-title">Recent Leave Requests</div>
              <div className="hr-activity-list">
                {leaveList.slice(0, 6).map(l => (
                  <div key={l.id} className="hr-activity-item">
                    <div className="hr-activity-dot" style={{ background: l.status === "Approved" ? "#10b981" : l.status === "Rejected" ? "#ef4444" : "#f59e0b" }} />
                    <div>
                      <div className="hr-activity-text">
                        <strong>{l.employeeName}</strong> requested {l.days}d {l.type} leave
                      </div>
                      <div className="hr-activity-time">{l.appliedOn}  <LeaveBadge status={l.status} /></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/*  EMPLOYEES  */}
      {activeTab === "Employees" && (
        <>
          <div className="emp-filter-bar">
            <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
              <Search size={16} />
              <input placeholder="Search by name, position, email" value={empSearch} onChange={e => setEmpSearch(e.target.value)} />
            </div>
            <select value={empDept} onChange={e => setEmpDept(e.target.value)}>
              {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
            </select>
            <select value={empStatus} onChange={e => setEmpStatus(e.target.value)}>
              {["All", "Active", "On Leave", "Terminated"].map(s => <option key={s}>{s}</option>)}
            </select>
            <div className="org-view-toggle">
              <button className={`org-view-btn${empView === "table" ? " active" : ""}`} onClick={() => setEmpView("table")}>Table</button>
              <button className={`org-view-btn${empView === "org" ? " active" : ""}`} onClick={() => setEmpView("org")}>Org Chart</button>
            </div>
            <button className="btn-primary" onClick={openAddEmp}><Plus size={16} /> Add Employee</button>
            <button className="btn-secondary" onClick={() => exportCSV(filteredEmps, "employees.csv")}><Download size={15} /> Export</button>
            <ColumnPicker columns={EMP_COLS} visible={empCols.visible} onChange={empCols.setVisible} />
          </div>

          <div className="card">
            {empView === "org" ? (
              <div className="org-chart-scroll">
                {empList
                  .filter(e => !e.managerId)
                  .map(root => <OrgNode key={root.id} emp={root} allEmps={empList} />)}
              </div>
            ) : (
            <table className="data-table">
              <thead>
                <tr>
                  {empCols.show("name")     && <th>Employee</th>}
                  {empCols.show("dept")     && <th>Department</th>}
                  {empCols.show("position") && <th>Position</th>}
                  {empCols.show("manager")  && <th>Manager</th>}
                  {empCols.show("contact")  && <th>Contact</th>}
                  {empCols.show("location") && <th>Location</th>}
                  {empCols.show("dob")      && <th>Date of Birth</th>}
                  {empCols.show("gender")   && <th>Gender</th>}
                  {empCols.show("empType")  && <th>Employment Type</th>}
                  {empCols.show("startDate")&& <th>Start Date</th>}
                  {empCols.show("salary")   && <th>Salary</th>}
                  {empCols.show("emergency")&& <th>Emergency Contact</th>}
                  {empCols.show("status")   && <th>Status</th>}
                  {empCols.show("actions")  && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredEmps.map(e => (
                  <tr key={e.id}>
                    {empCols.show("name") && <td>
                      <div style={{ fontWeight: 600 }}>{e.firstName} {e.lastName}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{e.id}</div>
                    </td>}
                    {empCols.show("dept")     && <td>{e.department}</td>}
                    {empCols.show("position") && <td>{e.position}</td>}
                    {empCols.show("manager")  && <td style={{ fontSize: 13 }}>{managerOf(e)}</td>}
                    {empCols.show("contact")  && <td>
                      <div style={{ fontSize: 12 }}>{e.email}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{e.phone}</div>
                    </td>}
                    {empCols.show("location") && <td>
                      <div style={{ fontSize: 12 }}>{e.city}, {e.state}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{e.country}</div>
                    </td>}
                    {empCols.show("dob")      && <td style={{ fontSize: 12 }}>{e.dateOfBirth}</td>}
                    {empCols.show("gender")   && <td style={{ fontSize: 12 }}>{e.gender}</td>}
                    {empCols.show("empType")  && <td><span style={{ fontSize: 12, padding: "2px 8px", background: "#e0e7ff", color: "#3730a3", borderRadius: 12, fontWeight: 600 }}>{e.employmentType}</span></td>}
                    {empCols.show("startDate")&& <td>{e.startDate}</td>}
                    {empCols.show("salary")   && <td>{fmt(e.salary)}</td>}
                    {empCols.show("emergency")&& <td style={{ fontSize: 12 }}>
                      <div>{e.emergencyContact}</div>
                      <div style={{ color: "var(--text-secondary)" }}>{e.emergencyPhone}</div>
                    </td>}
                    {empCols.show("status")   && <td>
                      <span className={`status-badge status-${e.status === "Active" ? "paid" : e.status === "On Leave" ? "pending" : "overdue"}`}>{e.status}</span>
                    </td>}
                    {empCols.show("actions")  && <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button className="icon-btn" onClick={() => openEditEmp(e)} title="Edit"><Edit2 size={15} /></button>
                        <button className="icon-btn danger" onClick={() => deleteEmp(e.id)} title="Delete"><Trash2 size={15} /></button>
                      </div>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
            )}
            {empView === "table" && filteredEmps.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No employees match your filters.</div>}
          </div>

          {/* Add / Edit Employee Modal */}
          {showEmpModal && (
            <Modal title={editEmp ? "Edit Employee" : "Add Employee"} onClose={() => setShowEmpModal(false)}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 8 }}>Personal Information</div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label>First Name *</label>
                  <input value={empForm.firstName} onChange={e => setEmpForm(p => ({ ...p, firstName: e.target.value }))} placeholder="First name" />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input value={empForm.lastName} onChange={e => setEmpForm(p => ({ ...p, lastName: e.target.value }))} placeholder="Last name" />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input type="date" value={empForm.dateOfBirth} onChange={e => setEmpForm(p => ({ ...p, dateOfBirth: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select value={empForm.gender} onChange={e => setEmpForm(p => ({ ...p, gender: e.target.value as Employee["gender"] }))}>
                    {["Male", "Female", "Other", "Prefer not to say"].map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 8 }}>Employment Details</div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label>Department *</label>
                  <select value={empForm.department} onChange={e => setEmpForm(p => ({ ...p, department: e.target.value }))}>
                    {DEPARTMENTS.filter(d => d !== "All").map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Position *</label>
                  <input value={empForm.position} onChange={e => setEmpForm(p => ({ ...p, position: e.target.value }))} placeholder="Job title" />
                </div>
                <div className="form-group">
                  <label>Employment Type</label>
                  <select value={empForm.employmentType} onChange={e => setEmpForm(p => ({ ...p, employmentType: e.target.value as Employee["employmentType"] }))}>
                    {["Full-time", "Part-time", "Contract", "Intern"].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Manager</label>
                  <select value={empForm.managerId} onChange={e => setEmpForm(p => ({ ...p, managerId: e.target.value }))}>
                    <option value="">— None (Top Level) —</option>
                    {empList
                      .filter(m => m.id !== editEmp?.id)
                      .map(m => <option key={m.id} value={m.id}>{m.firstName} {m.lastName} — {m.position}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Start Date</label>
                  <input type="date" value={empForm.startDate} onChange={e => setEmpForm(p => ({ ...p, startDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Annual Salary (USD)</label>
                  <input type="number" value={empForm.salary} onChange={e => setEmpForm(p => ({ ...p, salary: e.target.value }))} placeholder="75000" />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={empForm.status} onChange={e => setEmpForm(p => ({ ...p, status: e.target.value as Employee["status"] }))}>
                    {["Active", "On Leave", "Terminated"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 8 }}>Contact</div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={empForm.email} onChange={e => setEmpForm(p => ({ ...p, email: e.target.value }))} placeholder="email@company.com" />
                </div>
                <div className="form-group">
                  <label>Phone</label>
                  <input value={empForm.phone} onChange={e => setEmpForm(p => ({ ...p, phone: e.target.value }))} placeholder="+1-555-0000" />
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 8 }}>Address</div>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label>Street Address</label>
                  <input value={empForm.address} onChange={e => setEmpForm(p => ({ ...p, address: e.target.value }))} placeholder="123 Main St" />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input value={empForm.city} onChange={e => setEmpForm(p => ({ ...p, city: e.target.value }))} placeholder="New York" />
                </div>
                <div className="form-group">
                  <label>State / Province</label>
                  <input value={empForm.state} onChange={e => setEmpForm(p => ({ ...p, state: e.target.value }))} placeholder="NY" />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input value={empForm.country} onChange={e => setEmpForm(p => ({ ...p, country: e.target.value }))} placeholder="United States" />
                </div>
                <div className="form-group">
                  <label>Postal Code</label>
                  <input value={empForm.postalCode} onChange={e => setEmpForm(p => ({ ...p, postalCode: e.target.value }))} placeholder="10001" />
                </div>
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 8 }}>Emergency Contact</div>
              <div className="form-grid" style={{ marginBottom: 4 }}>
                <div className="form-group">
                  <label>Contact Name</label>
                  <input value={empForm.emergencyContact} onChange={e => setEmpForm(p => ({ ...p, emergencyContact: e.target.value }))} placeholder="Full name" />
                </div>
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input value={empForm.emergencyPhone} onChange={e => setEmpForm(p => ({ ...p, emergencyPhone: e.target.value }))} placeholder="+1-555-0000" />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => setShowEmpModal(false)}>Cancel</button>
                <button className="btn-primary" onClick={saveEmp}>{editEmp ? "Save Changes" : "Add Employee"}</button>
              </div>
            </Modal>
          )}
        </>
      )}

      {/*  LEAVE MANAGEMENT  */}
      {activeTab === "Leave" && (
        <>
          <div className="emp-filter-bar">
            <div className="search-box" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} />
              <input placeholder="Search employee or type" value={leaveSearch} onChange={e => setLeaveSearch(e.target.value)} />
            </div>
            <select value={leaveStatus} onChange={e => setLeaveStatus(e.target.value)}>
              {["All", "Pending", "Approved", "Rejected"].map(s => <option key={s}>{s}</option>)}
            </select>
            <select value={leaveType} onChange={e => setLeaveType(e.target.value)}>
              {["All", ...LEAVE_TYPES].map(t => <option key={t}>{t}</option>)}
            </select>
            <button className="btn-primary" onClick={() => setShowLeaveModal(true)}><Plus size={16} /> Request Leave</button>
            <button className="btn-secondary" onClick={() => exportCSV(filteredLeaves, "leave-requests.csv")}><Download size={15} /> Export</button>
            <ColumnPicker columns={LEAVE_COLS} visible={leaveCols.visible} onChange={leaveCols.setVisible} />
          </div>

          {/* Summary strip */}
          <div className="payroll-summary-strip" style={{ gridTemplateColumns: "repeat(4,1fr)", marginBottom: 16 }}>
            {[
              { label: "Total Requests", value: leaveList.length, color: "#6366f1" },
              { label: "Pending", value: leaveList.filter(l => l.status === "Pending").length, color: "#f59e0b" },
              { label: "Approved", value: leaveList.filter(l => l.status === "Approved").length, color: "#10b981" },
              { label: "Rejected", value: leaveList.filter(l => l.status === "Rejected").length, color: "#ef4444" },
            ].map(s => (
              <div key={s.label} className="payroll-summary-card">
                <div className="psc-label">{s.label}</div>
                <div className="psc-value" style={{ color: s.color }}>{s.value}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <table className="data-table">
              <thead>
                <tr>
                  {leaveCols.show("employee")  && <th>Employee</th>}
                  {leaveCols.show("type")      && <th>Type</th>}
                  {leaveCols.show("from")      && <th>From</th>}
                  {leaveCols.show("to")        && <th>To</th>}
                  {leaveCols.show("days")      && <th>Days</th>}
                  {leaveCols.show("reason")    && <th>Reason</th>}
                  {leaveCols.show("applied")   && <th>Applied</th>}
                  {leaveCols.show("approvedBy")&& <th>Approved By</th>}
                  {leaveCols.show("status")    && <th>Status</th>}
                  {leaveCols.show("actions")   && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredLeaves.map(l => (
                  <tr key={l.id}>
                    {leaveCols.show("employee")  && <td>
                      <div style={{ fontWeight: 600 }}>{l.employeeName}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{l.department}</div>
                    </td>}
                    {leaveCols.show("type")      && <td><span className="leave-type-chip">{l.type}</span></td>}
                    {leaveCols.show("from")      && <td>{l.startDate}</td>}
                    {leaveCols.show("to")        && <td>{l.endDate}</td>}
                    {leaveCols.show("days")      && <td style={{ fontWeight: 600 }}>{l.days}d</td>}
                    {leaveCols.show("reason")    && <td style={{ maxWidth: 200, fontSize: 13 }}>{l.reason}</td>}
                    {leaveCols.show("applied")   && <td style={{ fontSize: 12 }}>{l.appliedOn}</td>}
                    {leaveCols.show("approvedBy")&& <td style={{ fontSize: 12 }}>{l.approvedBy || "—"}</td>}
                    {leaveCols.show("status")    && <td><LeaveBadge status={l.status} /></td>}
                    {leaveCols.show("actions")   && <td>
                      <div style={{ display: "flex", gap: 4 }}>
                        {l.status === "Pending" && <>
                          <button className="icon-btn success" onClick={() => approveLeave(l.id)} title="Approve"><Check size={14} /></button>
                          <button className="icon-btn danger" onClick={() => rejectLeave(l.id)} title="Reject"><X size={14} /></button>
                        </>}
                        <button className="icon-btn danger" onClick={() => deleteLeave(l.id)} title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>}
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredLeaves.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No leave requests found.</div>}
          </div>

          {/* Request Leave Modal */}
          {showLeaveModal && (
            <Modal title="Submit Leave Request" onClose={() => setShowLeaveModal(false)}>
              <div className="form-grid">
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label>Employee *</label>
                  <select value={leaveForm.employeeId} onChange={e => setLeaveForm(p => ({ ...p, employeeId: e.target.value }))}>
                    {empList.filter(e => e.status !== "Terminated").map(e => (
                      <option key={e.id} value={e.id}>{e.firstName} {e.lastName} — {e.department}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Leave Type *</label>
                  <select value={leaveForm.type} onChange={e => setLeaveForm(p => ({ ...p, type: e.target.value as LeaveRequest["type"] }))}>
                    {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Reason *</label>
                  <input value={leaveForm.reason} onChange={e => setLeaveForm(p => ({ ...p, reason: e.target.value }))} placeholder="Brief reason for leave" />
                </div>
                <div className="form-group">
                  <label>Start Date *</label>
                  <input type="date" value={leaveForm.startDate} onChange={e => setLeaveForm(p => ({ ...p, startDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>End Date *</label>
                  <input type="date" value={leaveForm.endDate} onChange={e => setLeaveForm(p => ({ ...p, endDate: e.target.value }))} />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => setShowLeaveModal(false)}>Cancel</button>
                <button className="btn-primary" onClick={submitLeave}>Submit Request</button>
              </div>
            </Modal>
          )}
        </>
      )}

      {/*  PAYROLL  */}
      {activeTab === "Payroll" && (
        <>
          {/* Payroll sub-tabs */}
          <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
            {(["processing", "benefits", "tax"] as const).map(st => (
              <button key={st} className={`payroll-subtab-btn${payrollSubTab === st ? " active" : ""}`} onClick={() => setPayrollSubTab(st)}>
                {st === "processing" ? "Payroll Processing" : st === "benefits" ? "Benefits Administration" : "Tax & Compliance"}
              </button>
            ))}
          </div>

          {/* ── SUB-TAB: PAYROLL PROCESSING ── */}
          {payrollSubTab === "processing" && (
            <>
              <div className="section-header-row">
                <div className="month-selector">
                  <label style={{ fontSize: 14, fontWeight: 500, color: "var(--text-secondary)" }}>Month:</label>
                  <input type="month" value={payrollMonth} onChange={e => setPayrollMonth(e.target.value)} />
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn-run-payroll" onClick={runPayroll}>
                    <Check size={14} style={{ marginRight: 5 }} />Run Payroll
                  </button>
                  <button className="btn-secondary" onClick={() => exportCSV(monthPayroll, `payroll-${payrollMonth}.csv`)}><Download size={15} /> Export</button>
                  <ColumnPicker columns={PAYROLL_COLS} visible={payrollCols.visible} onChange={payrollCols.setVisible} />
                </div>
              </div>

              <div className="payroll-summary-strip">
                <div className="payroll-summary-card"><div className="psc-label">Gross Pay</div><div className="psc-value">{fmt(totalGross)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Total Bonuses</div><div className="psc-value" style={{ color: "#10b981" }}>{fmt(totalBonus)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Benefits Ded.</div><div className="psc-value" style={{ color: "#f59e0b" }}>{fmt(totalDeduct)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Total Taxes</div><div className="psc-value" style={{ color: "#ef4444" }}>{fmt(totalTaxes)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Net Pay</div><div className="psc-value" style={{ color: "#6366f1" }}>{fmt(totalNet)}</div></div>
              </div>

              <div className="card">
                <table className="data-table">
                  <thead>
                    <tr>
                      {payrollCols.show("employee")   && <th>Employee</th>}
                      {payrollCols.show("dept")       && <th>Department</th>}
                      {payrollCols.show("base")       && <th>Base (Monthly)</th>}
                      {payrollCols.show("bonus")      && <th>Bonus</th>}
                      {payrollCols.show("deductions") && <th>Benefits Ded.</th>}
                      {payrollCols.show("taxes")      && <th>Total Taxes</th>}
                      {payrollCols.show("netPay")     && <th>Net Pay</th>}
                      {payrollCols.show("method")     && <th>Payment</th>}
                      {payrollCols.show("status")     && <th>Status</th>}
                      {payrollCols.show("actions")    && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {monthPayroll.map(p => {
                      const totalTax = p.taxFederal + p.taxState + p.taxSS + p.taxMedicare;
                      return (
                        <tr key={p.id}>
                          {payrollCols.show("employee")   && <td style={{ fontWeight: 600 }}>{p.employeeName}</td>}
                          {payrollCols.show("dept")       && <td>{p.department}</td>}
                          {payrollCols.show("base")       && <td>{fmt(p.baseSalary)}</td>}
                          {payrollCols.show("bonus")      && <td className="bonus-cell">{p.bonus > 0 ? `+${fmt(p.bonus)}` : "—"}</td>}
                          {payrollCols.show("deductions") && <td className="deduction-cell">{p.deductions > 0 ? `-${fmt(p.deductions)}` : "—"}</td>}
                          {payrollCols.show("taxes")      && <td className="deduction-cell">-{fmt(totalTax)}</td>}
                          {payrollCols.show("netPay")     && <td style={{ fontWeight: 700 }}>{fmt(p.netPay)}</td>}
                          {payrollCols.show("method")     && <td>
                            <span style={{ fontSize: 12 }}>{p.paymentMethod}</span>
                            {p.bankLast4 && <span style={{ fontSize: 11, color: "var(--text-secondary)", display: "block" }}>••••{p.bankLast4}</span>}
                          </td>}
                          {payrollCols.show("status")     && <td>
                            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                              <span className={`payroll-badge payroll-badge--${p.status.toLowerCase()}`}>{p.status}</span>
                              {p.disbursed && <span style={{ fontSize: 10, color: "#10b981", fontWeight: 600 }}>✓ Disbursed</span>}
                            </div>
                          </td>}
                          {payrollCols.show("actions")    && <td><button className="icon-btn" onClick={() => openBonusModal(p)} title="Edit Pay"><Edit2 size={15} /></button></td>}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {monthPayroll.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No payroll records for this month.</div>}
              </div>

              {/* Tax breakdown panel */}
              {monthPayroll.length > 0 && (
                <div className="card" style={{ marginTop: 20 }}>
                  <div className="card-title">Monthly Tax Breakdown</div>
                  <div className="tax-breakdown-grid">
                    <div className="tax-bk-card" style={{ borderTopColor: "#ef4444" }}>
                      <div className="tax-bk-label">Federal Income Tax</div>
                      <div className="tax-bk-value">{fmt(monthPayroll.reduce((s, p) => s + p.taxFederal, 0))}</div>
                      <div className="tax-bk-sub">~20% effective rate</div>
                    </div>
                    <div className="tax-bk-card" style={{ borderTopColor: "#f59e0b" }}>
                      <div className="tax-bk-label">State Income Tax</div>
                      <div className="tax-bk-value">{fmt(monthPayroll.reduce((s, p) => s + p.taxState, 0))}</div>
                      <div className="tax-bk-sub">~6% effective rate</div>
                    </div>
                    <div className="tax-bk-card" style={{ borderTopColor: "#6366f1" }}>
                      <div className="tax-bk-label">Social Security</div>
                      <div className="tax-bk-value">{fmt(monthPayroll.reduce((s, p) => s + p.taxSS, 0))}</div>
                      <div className="tax-bk-sub">6.2% of gross</div>
                    </div>
                    <div className="tax-bk-card" style={{ borderTopColor: "#10b981" }}>
                      <div className="tax-bk-label">Medicare</div>
                      <div className="tax-bk-value">{fmt(monthPayroll.reduce((s, p) => s + p.taxMedicare, 0))}</div>
                      <div className="tax-bk-sub">1.45% of gross</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Edit Pay Modal */}
              {showBonusModal && bonusTarget && (
                <Modal title={`Adjust Pay — ${bonusTarget.employeeName}`} onClose={() => setShowBonusModal(false)} width={480}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Bonus (USD)</label>
                      <input type="number" value={bonusForm.bonus} onChange={e => setBonusForm(p => ({ ...p, bonus: e.target.value }))} placeholder="0" />
                    </div>
                    <div className="form-group">
                      <label>Benefits Deductions (USD)</label>
                      <input type="number" value={bonusForm.deductions} onChange={e => setBonusForm(p => ({ ...p, deductions: e.target.value }))} placeholder="0" />
                    </div>
                  </div>
                  <div className="tax-preview-box">
                    {(() => {
                      const gross = bonusTarget.baseSalary + (Number(bonusForm.bonus) || 0);
                      const deductions = Number(bonusForm.deductions) || 0;
                      const fed = Math.round(gross * 0.2);
                      const state = Math.round(gross * 0.06);
                      const ss = Math.round(gross * 0.062);
                      const med = Math.round(gross * 0.0145);
                      const net = gross - deductions - fed - state - ss - med;
                      return (
                        <table style={{ width: "100%", fontSize: 13 }}>
                          <tbody>
                            <tr><td style={{ color: "var(--text-secondary)" }}>Base Salary</td><td style={{ textAlign: "right" }}>{fmt(bonusTarget.baseSalary)}</td></tr>
                            <tr><td style={{ color: "var(--text-secondary)" }}>Bonus</td><td style={{ textAlign: "right", color: "#10b981" }}>+{fmt(Number(bonusForm.bonus) || 0)}</td></tr>
                            <tr><td style={{ color: "var(--text-secondary)" }}>Benefits Deductions</td><td style={{ textAlign: "right", color: "#f59e0b" }}>-{fmt(deductions)}</td></tr>
                            <tr><td style={{ color: "var(--text-secondary)" }}>Federal Tax (~20%)</td><td style={{ textAlign: "right", color: "#ef4444" }}>-{fmt(fed)}</td></tr>
                            <tr><td style={{ color: "var(--text-secondary)" }}>State Tax (~6%)</td><td style={{ textAlign: "right", color: "#ef4444" }}>-{fmt(state)}</td></tr>
                            <tr><td style={{ color: "var(--text-secondary)" }}>Social Security (6.2%)</td><td style={{ textAlign: "right", color: "#ef4444" }}>-{fmt(ss)}</td></tr>
                            <tr><td style={{ color: "var(--text-secondary)" }}>Medicare (1.45%)</td><td style={{ textAlign: "right", color: "#ef4444" }}>-{fmt(med)}</td></tr>
                            <tr style={{ borderTop: "1px solid var(--border)", fontWeight: 700 }}>
                              <td>Net Pay</td><td style={{ textAlign: "right", color: "#6366f1" }}>{fmt(net)}</td>
                            </tr>
                          </tbody>
                        </table>
                      );
                    })()}
                  </div>
                  <div className="modal-footer">
                    <button className="btn-secondary" onClick={() => setShowBonusModal(false)}>Cancel</button>
                    <button className="btn-primary" onClick={saveBonusDeductions}>Save</button>
                  </div>
                </Modal>
              )}
            </>
          )}

          {/* ── SUB-TAB: BENEFITS ADMINISTRATION ── */}
          {payrollSubTab === "benefits" && (
            <>
              <div className="section-header-row">
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                  <select value={benefitEmpFilter} onChange={e => setBenefitEmpFilter(e.target.value)} style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 8, fontSize: 14 }}>
                    <option value="All">All Employees</option>
                    {empList.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
                  </select>
                  <select value={benefitTypeFilter} onChange={e => setBenefitTypeFilter(e.target.value)} style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 8, fontSize: 14 }}>
                    {["All", "Health Insurance", "Dental", "Vision", "401(k)", "Life Insurance", "Gym", "Remote Stipend", "Stock Options"].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <button className="btn-primary" onClick={openAddBenefit}><Plus size={16} /> Enroll Benefit</button>
              </div>

              <div className="payroll-summary-strip">
                <div className="payroll-summary-card"><div className="psc-label">Total Records</div><div className="psc-value">{filteredBenefits.length}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Employer Cost/mo</div><div className="psc-value" style={{ color: "#ef4444" }}>{fmt(totalEmployerCost)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Employee Cost/mo</div><div className="psc-value" style={{ color: "#f59e0b" }}>{fmt(totalEmployeeCost)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Total Cost/mo</div><div className="psc-value" style={{ color: "#6366f1" }}>{fmt(totalEmployerCost + totalEmployeeCost)}</div></div>
              </div>

              <div className="card">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Employee</th><th>Department</th><th>Benefit Type</th><th>Plan</th>
                      <th>Employer Cost</th><th>Employee Cost</th><th>Enrolled</th><th>Status</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBenefits.map(b => (
                      <tr key={b.id}>
                        <td style={{ fontWeight: 600 }}>{b.employeeName}</td>
                        <td>{b.department}</td>
                        <td><span className="benefit-type-chip">{b.type}</span></td>
                        <td style={{ fontSize: 13 }}>{b.plan}</td>
                        <td className="bonus-cell">{fmt(b.employerCost)}</td>
                        <td className="deduction-cell">{fmt(b.employeeCost)}</td>
                        <td style={{ fontSize: 12 }}>{b.enrolledDate}</td>
                        <td><span className={`benefit-status benefit-status--${b.status.toLowerCase().replace(/ /g, "-")}`}>{b.status}</span></td>
                        <td>
                          <div style={{ display: "flex", gap: 4 }}>
                            <button className="icon-btn" onClick={() => openEditBenefit(b)} title="Edit"><Edit2 size={14} /></button>
                            <button className="icon-btn danger" onClick={() => deleteBenefit(b.id)} title="Delete"><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredBenefits.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No benefit records match your filters.</div>}
              </div>

              {showBenefitModal && (
                <Modal title={editBenefit ? "Edit Benefit" : "Enroll Benefit"} onClose={() => { setShowBenefitModal(false); setEditBenefit(null); }}>
                  <div className="form-grid">
                    <div className="form-group" style={{ gridColumn: "1/-1" }}>
                      <label>Employee *</label>
                      <select value={benefitForm.employeeId} onChange={e => setBenefitForm(p => ({ ...p, employeeId: e.target.value }))}>
                        {empList.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} — {e.department}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Benefit Type *</label>
                      <select value={benefitForm.type} onChange={e => setBenefitForm(p => ({ ...p, type: e.target.value as EmployeeBenefit["type"] }))}>
                        {["Health Insurance", "Dental", "Vision", "401(k)", "Life Insurance", "Gym", "Remote Stipend", "Stock Options"].map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Plan Name *</label>
                      <input value={benefitForm.plan} onChange={e => setBenefitForm(p => ({ ...p, plan: e.target.value }))} placeholder="e.g. PPO Gold, 5% Match" />
                    </div>
                    <div className="form-group">
                      <label>Employer Cost / month (USD)</label>
                      <input type="number" value={benefitForm.employerCost} onChange={e => setBenefitForm(p => ({ ...p, employerCost: e.target.value }))} placeholder="0" />
                    </div>
                    <div className="form-group">
                      <label>Employee Cost / month (USD)</label>
                      <input type="number" value={benefitForm.employeeCost} onChange={e => setBenefitForm(p => ({ ...p, employeeCost: e.target.value }))} placeholder="0" />
                    </div>
                    <div className="form-group">
                      <label>Enrollment Date</label>
                      <input type="date" value={benefitForm.enrolledDate} onChange={e => setBenefitForm(p => ({ ...p, enrolledDate: e.target.value }))} />
                    </div>
                    <div className="form-group">
                      <label>Status</label>
                      <select value={benefitForm.status} onChange={e => setBenefitForm(p => ({ ...p, status: e.target.value as EmployeeBenefit["status"] }))}>
                        {["Active", "Waived", "Pending Enrollment"].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="modal-footer">
                    <button className="btn-secondary" onClick={() => { setShowBenefitModal(false); setEditBenefit(null); }}>Cancel</button>
                    <button className="btn-primary" onClick={saveBenefit}>{editBenefit ? "Save Changes" : "Enroll"}</button>
                  </div>
                </Modal>
              )}
            </>
          )}

          {/* ── SUB-TAB: TAX & COMPLIANCE ── */}
          {payrollSubTab === "tax" && (
            <>
              <div className="section-header-row">
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                  <div className="search-box" style={{ minWidth: 200 }}>
                    <Search size={15} />
                    <input placeholder="Search employee or dept" value={taxSearch} onChange={e => setTaxSearch(e.target.value)} />
                  </div>
                  <select value={taxEmpFilter} onChange={e => setTaxEmpFilter(e.target.value)} style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 8, fontSize: 14 }}>
                    <option value="All">All Employees</option>
                    {empList.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
                  </select>
                  <select value={taxYear} onChange={e => setTaxYear(e.target.value)} style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 8, fontSize: 14 }}>
                    {["2025", "2024", "2023"].map(y => <option key={y}>{y}</option>)}
                  </select>
                </div>
                <button className="btn-secondary" onClick={() => exportCSV(filteredTax, `tax-summary-${taxYear}.csv`)}><Download size={15} /> Export W-2 Data</button>
              </div>

              <div className="payroll-summary-strip">
                <div className="payroll-summary-card"><div className="psc-label">Federal Withheld</div><div className="psc-value" style={{ color: "#ef4444" }}>{fmt(totalFederal)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">State Withheld</div><div className="psc-value" style={{ color: "#f59e0b" }}>{fmt(totalState)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Social Security</div><div className="psc-value" style={{ color: "#6366f1" }}>{fmt(totalSS)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Medicare</div><div className="psc-value" style={{ color: "#10b981" }}>{fmt(totalMedic)}</div></div>
                <div className="payroll-summary-card"><div className="psc-label">Total Tax Liability</div><div className="psc-value" style={{ color: "#1d1d35" }}>{fmt(totalFederal + totalState + totalSS + totalMedic)}</div></div>
              </div>

              <div className="card">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Employee</th><th>Department</th><th>Filing Status</th>
                      <th>Gross Earnings</th><th>Federal Tax</th><th>State Tax</th>
                      <th>Social Security</th><th>Medicare</th><th>Total Taxes</th><th>W-2</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTax.map(t => (
                      <tr key={t.id}>
                        <td style={{ fontWeight: 600 }}>{t.employeeName}</td>
                        <td>{t.department}</td>
                        <td style={{ fontSize: 12 }}>{t.filingStatus}</td>
                        <td style={{ fontWeight: 700 }}>{fmt(t.grossEarnings)}</td>
                        <td className="deduction-cell">{fmt(t.federalWithheld)}</td>
                        <td className="deduction-cell">{fmt(t.stateWithheld)}</td>
                        <td className="deduction-cell">{fmt(t.socialSecurity)}</td>
                        <td className="deduction-cell">{fmt(t.medicare)}</td>
                        <td style={{ fontWeight: 700, color: "#ef4444" }}>{fmt(t.totalTaxes)}</td>
                        <td>
                          {t.w2Issued
                            ? <span style={{ fontSize: 11, color: "#10b981", fontWeight: 700, padding: "2px 8px", background: "#dcfce7", borderRadius: 12 }}>Issued</span>
                            : <span style={{ fontSize: 11, color: "#f59e0b", fontWeight: 700, padding: "2px 8px", background: "#fef3c7", borderRadius: 12 }}>Pending</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredTax.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No tax records match your filters.</div>}
              </div>

              <div className="card" style={{ marginTop: 20 }}>
                <div className="card-title">Compliance Checklist — {taxYear}</div>
                <div className="compliance-list">
                  {[
                    { label: "W-2 Forms Issued to All Employees",         done: filteredTax.every(t => t.w2Issued) },
                    { label: "Federal 941 Quarterly Returns Filed",        done: true },
                    { label: "State Payroll Tax Deposits — Q1 2026",       done: true },
                    { label: "Social Security & Medicare Remitted",        done: true },
                    { label: "Year-End 940 FUTA Return Filed",             done: String(taxYear) === "2025" },
                    { label: "Affordable Care Act (ACA) 1095-C Filing",    done: String(taxYear) === "2025" },
                    { label: "EEO-1 Component 1 Report Submitted",         done: false },
                    { label: "OSHA 300A Summary Posted",                   done: true },
                  ].map((item, i) => (
                    <div key={i} className={`compliance-item${item.done ? " done" : ""}`}>
                      <span className="compliance-icon">{item.done ? "✓" : "○"}</span>
                      <span>{item.label}</span>
                      <span className={`compliance-tag${item.done ? " done" : ""}`}>{item.done ? "Complete" : "Pending"}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/*  SALARY & INCREASES  */}
      {activeTab === "Salary" && (
        <>
          <div className="section-header-row">
            <div className="emp-select-row" style={{ margin: 0 }}>
              <label>Filter by Employee:</label>
              <select value={salaryEmpFilter} onChange={e => setSalaryEmpFilter(e.target.value)}>
                <option value="All">All Employees</option>
                {empList.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
              </select>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-primary" onClick={() => setShowIncreaseModal(true)}><TrendingUp size={16} /> Apply Increase</button>
              <button className="btn-secondary" onClick={() => exportCSV(filteredSalaryHistory, "salary-history.csv")}><Download size={15} /> Export</button>
            </div>
          </div>

          {/* Current salary table */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div className="card-title" style={{ marginBottom: 0 }}>Current Salaries</div>
              <ColumnPicker columns={SALARY_COLS} visible={salaryCols.visible} onChange={salaryCols.setVisible} />
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  {salaryCols.show("name")    && <th>Employee</th>}
                  {salaryCols.show("dept")    && <th>Department</th>}
                  {salaryCols.show("position")&& <th>Position</th>}
                  {salaryCols.show("annual")  && <th>Annual Salary</th>}
                  {salaryCols.show("monthly") && <th>Monthly Base</th>}
                </tr>
              </thead>
              <tbody>
                {empList
                  .filter(e => salaryEmpFilter === "All" || e.id === salaryEmpFilter)
                  .map(e => (
                    <tr key={e.id}>
                      {salaryCols.show("name")    && <td style={{ fontWeight: 600 }}>{e.firstName} {e.lastName}</td>}
                      {salaryCols.show("dept")    && <td>{e.department}</td>}
                      {salaryCols.show("position")&& <td>{e.position}</td>}
                      {salaryCols.show("annual")  && <td style={{ fontWeight: 700 }}>{fmt(e.salary)}</td>}
                      {salaryCols.show("monthly") && <td>{fmt(Math.round(e.salary / 12))}</td>}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Salary history timeline */}
          <div className="card">
            <div className="card-title">Salary Change History</div>
            {filteredSalaryHistory.length === 0
              ? <div style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No salary history records.</div>
              : (
                <div className="salary-timeline">
                  {filteredSalaryHistory.map(s => (
                    <div key={s.id} className="salary-timeline-item">
                      <div className="salary-tl-dot"><ChevronUp size={16} /></div>
                      <div className="salary-tl-body">
                        <div className="salary-tl-title">{s.employeeName}  {s.department}</div>
                        <div className="salary-tl-sub">{s.effectiveDate}  Approved by {s.approvedBy}  {s.reason}</div>
                        <div className="salary-tl-amount">
                          <span className="salary-tl-old">{fmt(s.previousSalary)}</span>
                          <span style={{ color: "var(--text-secondary)" }}></span>
                          <span className="salary-tl-new">{fmt(s.newSalary)}</span>
                          <span className="salary-increase-tag">
                            <ChevronUp size={12} />+{s.increasePercent}% ({fmt(s.increaseAmount)})
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            }
          </div>

          {/* Apply Increase Modal */}
          {showIncreaseModal && (
            <Modal title="Apply Salary Increase" onClose={() => setShowIncreaseModal(false)}>
              <div className="form-grid">
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label>Employee *</label>
                  <select value={increaseForm.employeeId} onChange={e => setIncreaseForm(p => ({ ...p, employeeId: e.target.value }))}>
                    {empList.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} — {fmt(e.salary)}/yr</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Increase Type</label>
                  <select value={increaseForm.increaseType} onChange={e => setIncreaseForm(p => ({ ...p, increaseType: e.target.value as "percent" | "fixed" }))}>
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Value * {increaseForm.increaseType === "percent" ? "(%)" : "($)"}</label>
                  <input type="number" value={increaseForm.value} onChange={e => setIncreaseForm(p => ({ ...p, value: e.target.value }))} placeholder={increaseForm.increaseType === "percent" ? "e.g. 8" : "e.g. 5000"} />
                </div>
                <div className="form-group">
                  <label>Effective Date *</label>
                  <input type="date" value={increaseForm.effectiveDate} onChange={e => setIncreaseForm(p => ({ ...p, effectiveDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Reason</label>
                  <input value={increaseForm.reason} onChange={e => setIncreaseForm(p => ({ ...p, reason: e.target.value }))} placeholder="Annual review, promotion, market adj" />
                </div>
                <div className="form-group">
                  <label>Approved By</label>
                  <input value={increaseForm.approvedBy} onChange={e => setIncreaseForm(p => ({ ...p, approvedBy: e.target.value }))} placeholder="Manager name" />
                </div>
              </div>
              {increaseForm.value && (() => {
                const emp = empList.find(e => e.id === increaseForm.employeeId);
                if (!emp) return null;
                const delta = increaseForm.increaseType === "percent"
                  ? Math.round(emp.salary * Number(increaseForm.value) / 100)
                  : Number(increaseForm.value);
                return <p style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>Preview: {fmt(emp.salary)}  <strong style={{ color: "var(--text)" }}>{fmt(emp.salary + delta)}</strong> (+{fmt(delta)})</p>;
              })()}
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => setShowIncreaseModal(false)}>Cancel</button>
                <button className="btn-primary" onClick={applyIncrease}>Apply Increase</button>
              </div>
            </Modal>
          )}
        </>
      )}

      {/*  PERFORMANCE  */}
      {activeTab === "Performance" && (
        <>
          <div className="section-header-row">
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <div className="search-box" style={{ minWidth: 210 }}>
                <Search size={15} />
                <input placeholder="Search name, reviewer, period" value={reviewSearch} onChange={e => setReviewSearch(e.target.value)} />
              </div>
              <select value={reviewDeptFilter} onChange={e => setReviewDeptFilter(e.target.value)} style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 8, fontSize: 14 }}>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
              <select value={reviewEmpFilter} onChange={e => setReviewEmpFilter(e.target.value)} style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 8, fontSize: 14 }}>
                <option value="All">All Employees</option>
                {empList.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName}</option>)}
              </select>
              <select value={reviewStatus} onChange={e => setReviewStatus(e.target.value)} style={{ padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 8, fontSize: 14 }}>
                {["All", "Completed", "Draft"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <button className="btn-primary" onClick={openNewReview}><Plus size={16} /> New Review</button>
          </div>

          <div className="perf-grid">
            {filteredReviews.map(r => (
              <div key={r.id} className="perf-card">
                <div className="perf-card-header">
                  <div>
                    <div className="perf-card-name">{r.employeeName}</div>
                    <div className="perf-card-meta">{r.department}  Reviewer: {r.reviewer}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                    <span className="perf-card-period">{r.period}</span>
                    <span className={`perf-status perf-status-${r.status.toLowerCase()}`}>{r.status}</span>
                  </div>
                </div>
                {r.status === "Completed" && <StarRow rating={r.rating} />}
                {r.goals.length > 0 && (
                  <div className="perf-goals">
                    {r.goals.map((g, i) => <div key={i} className="perf-goal-item">{g}</div>)}
                  </div>
                )}
                {r.notes && <div className="perf-notes">{r.notes}</div>}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                  <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>Review date: {r.reviewDate}</span>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className="icon-btn" onClick={() => openEditReview(r)} title="Edit"><Edit2 size={14} /></button>
                    <button className="icon-btn danger" onClick={() => deleteReview(r.id)} title="Delete"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filteredReviews.length === 0 && <div style={{ textAlign: "center", padding: 48, color: "var(--text-secondary)" }}>No performance reviews found.</div>}

          {/* Create / Edit Review Modal */}
          {showReviewModal && (
            <Modal title={editReview ? "Edit Performance Review" : "Create Performance Review"} onClose={() => { setShowReviewModal(false); setEditReview(null); }}>
              <div className="form-grid">
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label>Employee *</label>
                  <select value={reviewForm.employeeId} onChange={e => setReviewForm(p => ({ ...p, employeeId: e.target.value }))}>
                    {empList.map(e => <option key={e.id} value={e.id}>{e.firstName} {e.lastName} — {e.department}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Review Period *</label>
                  <input value={reviewForm.period} onChange={e => setReviewForm(p => ({ ...p, period: e.target.value }))} placeholder="e.g. H1 2026 or Q2 2026" />
                </div>
                <div className="form-group">
                  <label>Reviewer *</label>
                  <input value={reviewForm.reviewer} onChange={e => setReviewForm(p => ({ ...p, reviewer: e.target.value }))} placeholder="Reviewer name" />
                </div>
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label>Rating (1–5, 0 = Draft)</label>
                  <select value={reviewForm.rating} onChange={e => setReviewForm(p => ({ ...p, rating: e.target.value }))}>
                    {["0 (Draft)", "1  Needs Improvement", "2  Below Expectations", "3  Meets Expectations", "4  Exceeds Expectations", "5  Outstanding"].map((opt, i) => (
                      <option key={i} value={String(i)}>{opt}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label>Goals (one per line)</label>
                  <textarea rows={3} value={reviewForm.goals} onChange={e => setReviewForm(p => ({ ...p, goals: e.target.value }))} placeholder={"Hit $1M quota\nComplete leadership training"} />
                </div>
                <div className="form-group" style={{ gridColumn: "1/-1" }}>
                  <label>Review Notes</label>
                  <textarea rows={3} value={reviewForm.notes} onChange={e => setReviewForm(p => ({ ...p, notes: e.target.value }))} placeholder="Summary of performance, achievements, areas for improvement" />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => { setShowReviewModal(false); setEditReview(null); }}>Cancel</button>
                <button className="btn-primary" onClick={submitReview}>{editReview ? "Save Changes" : "Save Review"}</button>
              </div>
            </Modal>
          )}
        </>
      )}

      {/*  VACATIONS  */}
      {activeTab === "Vacations" && (
        <>
          <div className="section-header-row" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div className="vac-cal-nav">
                <button className="vac-nav-btn" onClick={() => setCalDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))}><ChevronLeft size={16} /></button>
                <span className="vac-cal-month-label">{calDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
                <button className="vac-nav-btn" onClick={() => setCalDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))}><ChevronRight size={16} /></button>
              </div>
              <select value={calDeptFilter} onChange={e => setCalDeptFilter(e.target.value)} style={{ padding: "7px 12px", border: "1px solid var(--border)", borderRadius: 8, fontSize: 14 }}>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
              <button className="btn-secondary" style={{ fontSize: 12 }} onClick={() => setCalDate(new Date(2026, 2, 1))}>Today</button>
            </div>
          </div>

          {/* Leave type legend */}
          <div className="vac-legend">
            {[
              { type: "Annual",    color: "#7c3aed", bg: "#ede9fe" },
              { type: "Sick",      color: "#dc2626", bg: "#fef2f2" },
              { type: "Personal",  color: "#2563eb", bg: "#eff6ff" },
              { type: "Maternity", color: "#a21caf", bg: "#fdf4ff" },
              { type: "Paternity", color: "#7e22ce", bg: "#f5f3ff" },
              { type: "Unpaid",    color: "#d97706", bg: "#fff7ed" },
            ].map(l => (
              <span key={l.type} className="vac-legend-item" style={{ background: l.bg, color: l.color }}>{l.type}</span>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="card" style={{ padding: "16px 12px" }}>
            <div className="vac-cal-grid">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
                <div key={d} className="vac-cal-weekday">{d}</div>
              ))}
              {Array.from({ length: calTotalCells }).map((_, i) => {
                const dayNum = i - calFirstDow + 1;
                const inMonth = dayNum >= 1 && dayNum <= calDaysInMonth;
                const todayLocal = new Date();
                const isToday = inMonth &&
                  todayLocal.getDate() === dayNum &&
                  todayLocal.getMonth() === calMon &&
                  todayLocal.getFullYear() === calYear;
                const leaves = inMonth ? leavesOnDay(calYear, calMon, dayNum) : [];
                const displayDay = dayNum < 1
                  ? new Date(calYear, calMon, dayNum).getDate()
                  : dayNum > calDaysInMonth
                    ? new Date(calYear, calMon + 1, dayNum - calDaysInMonth).getDate()
                    : dayNum;
                return (
                  <div key={i} className={`vac-cal-day${!inMonth ? " vac-cal-other" : ""}${isToday ? " vac-cal-today" : ""}`}>
                    <div className={`vac-day-num${isToday ? " vac-day-num--today" : ""}`}>{displayDay}</div>
                    {inMonth && leaves.slice(0, 3).map(l => (
                      <div key={l.id} className={`vac-chip vac-chip--${l.type}`} title={`${l.employeeName}: ${l.type} leave`}>
                        {l.employeeName.split(" ")[0]}
                      </div>
                    ))}
                    {inMonth && leaves.length > 3 && (
                      <div className="vac-chip-more">+{leaves.length - 3} more</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly overview table */}
          <div className="card" style={{ marginTop: 20 }}>
            <div className="card-title">
              Leave Overview — {calDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </div>
            {(() => {
              const mStart = new Date(calYear, calMon, 1).getTime();
              const mEnd   = new Date(calYear, calMon + 1, 0).getTime();
              const rows = calApprovedLeaves
                .filter(l => {
                  const lStart = new Date(l.startDate + "T00:00:00").getTime();
                  const lEnd   = new Date(l.endDate + "T00:00:00").getTime();
                  return lStart <= mEnd && lEnd >= mStart;
                })
                .sort((a, b) => a.startDate.localeCompare(b.startDate));
              if (rows.length === 0)
                return <div style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No approved vacations this month.</div>;
              return (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Department</th>
                      <th>Type</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Days</th>
                      <th>Approved By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(l => (
                      <tr key={l.id}>
                        <td style={{ fontWeight: 600 }}>{l.employeeName}</td>
                        <td>{l.department}</td>
                        <td><span className={`vac-chip vac-chip--${l.type}`}>{l.type}</span></td>
                        <td>{l.startDate}</td>
                        <td>{l.endDate}</td>
                        <td style={{ fontWeight: 600 }}>{l.days}</td>
                        <td>{l.approvedBy || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              );
            })()}
          </div>
        </>
      )}
    </div>
  );
}
