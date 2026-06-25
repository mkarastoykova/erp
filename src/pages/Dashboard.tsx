import React, { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import Topbar from "../components/Topbar";
import KpiCard from "../components/KpiCard";
import { kpis, revenueChartData, departmentExpenses } from "../data/mockData";
import { formatCurrency } from "../utils/format";
import { CHART_COLORS } from "../constants";

const Dashboard: React.FC = () => {
  const activityItems = useMemo(() => [
    { time: "10 min ago", action: "Invoice INV-1010 created for Orion Enterprises ($39,500)", type: "finance" },
    { time: "25 min ago", action: "PO-2007 approved — HeavyMach Corp ($86,000)", type: "purchasing" },
    { time: "1 hr ago",   action: "Payment PAY-5001 completed — Acme Corp ($24,500)", type: "payment" },
    { time: "2 hr ago",   action: "Lead L009 updated to Qualified — Raj Patel @ PinnacleTech", type: "crm" },
    { time: "3 hr ago",   action: "Inventory alert: Circuit Board CB-7 is Out of Stock", type: "inventory" },
    { time: "4 hr ago",   action: "New employee Tyler Johnson onboarded — Operations Dept", type: "hr" },
  ], []);

  return (
    <div className="page">
      <Topbar title="Dashboard" subtitle="Welcome back, Alex — here's your business overview" />
      <div className="page-content">
        {/* KPI Cards */}
        <div className="kpi-grid">
          {kpis.map((k) => (
            <KpiCard key={k.label} {...k} trend={k.trend as "up" | "down" | "neutral"} />
          ))}
        </div>

        {/* Charts Row */}
        <div className="charts-row">
          <div className="card chart-card chart-card--lg">
            <h2 className="card-title">Revenue vs Expenses (2026)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueChartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#6366f1" fill="url(#colorRevenue)" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" fill="url(#colorExpenses)" strokeWidth={2} />
                <Area type="monotone" dataKey="profit" name="Profit" stroke="#10b981" fill="url(#colorProfit)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="card chart-card">
            <h2 className="card-title">Expenses by Department</h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={departmentExpenses}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  dataKey="value"
                  nameKey="name"
                  paddingAngle={3}
                >
                  {departmentExpenses.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h2 className="card-title">Recent System Activity</h2>
          <ul className="activity-list">
            {activityItems.map((item, i) => (
              <li key={i} className="activity-item">
                <span className={`activity-dot activity-dot--${item.type}`} />
                <div>
                  <span className="activity-action">{item.action}</span>
                  <span className="activity-time">{item.time}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
