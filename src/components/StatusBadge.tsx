import React, { memo } from "react";

interface StatusBadgeProps {
  status: string;
}

const statusColorMap: Record<string, string> = {
  // invoice / payment
  Paid: "badge--green",
  Completed: "badge--green",
  Received: "badge--green",
  Won: "badge--green",
  Active: "badge--green",
  Approved: "badge--blue",
  "In Stock": "badge--green",
  // warning
  Pending: "badge--yellow",
  "Low Stock": "badge--yellow",
  "On Leave": "badge--yellow",
  Contacted: "badge--yellow",
  Qualified: "badge--blue",
  Proposal: "badge--purple",
  Draft: "badge--gray",
  New: "badge--blue",
  // danger
  Overdue: "badge--red",
  Failed: "badge--red",
  "Out of Stock": "badge--red",
  Terminated: "badge--red",
  Cancelled: "badge--red",
  Lost: "badge--red",
  Inactive: "badge--gray",
  Refunded: "badge--purple",
};

const StatusBadge: React.FC<StatusBadgeProps> = memo(({ status }) => {
  const colorClass = statusColorMap[status] ?? "badge--gray";
  return <span className={`badge ${colorClass}`}>{status}</span>;
}) as React.FC<StatusBadgeProps>;

export default StatusBadge;
