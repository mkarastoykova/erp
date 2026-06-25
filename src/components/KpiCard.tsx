import React, { memo } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface KpiCardProps {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down" | "neutral";
}

const KpiCard: React.FC<KpiCardProps> = memo(({ label, value, change, trend }) => {
  const TrendIcon = trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;
  const trendClass = trend === "up" ? "kpi-trend--up" : trend === "down" ? "kpi-trend--down" : "kpi-trend--neutral";

  return (
    <div className="kpi-card">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      <div className={`kpi-trend ${trendClass}`}>
        <TrendIcon size={14} />
        <span>{change}</span>
      </div>
    </div>
  );
}) as React.FC<KpiCardProps>;

export default KpiCard;
