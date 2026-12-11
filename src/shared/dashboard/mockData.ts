import type { DailyWorkOrderCount, DashboardData } from "./types";

// Mock dashboard data exactly as supplied in the assessment document.
export const dashboardData: DashboardData = {
  facility_name: "Xempla Corporate Office",
  total_assets: 250,
  active_work_orders: 32,
  completed_work_orders: 118,
  pending_work_orders: 15,
  critical_alerts: 4,
  work_order_summary: [
    { status: "Open", count: 32 },
    { status: "Completed", count: 118 },
    { status: "Pending", count: 15 },
  ],
  recent_activities: [
    { id: 1, title: "AHU-01 Maintenance", status: "Completed", date: "2026-12-09" },
    { id: 2, title: "Chiller-02 Inspection", status: "Pending", date: "2026-12-10" },
    { id: 3, title: "Pump-01 Repair", status: "Open", date: "2026-12-10" },
  ],
};

// Date-wise line graph data, values exactly as supplied (06 Dec – 12 Dec).
// Dates are stored as ISO strings and only formatted to "06 Dec" for display.
export const dailyWorkOrders: DailyWorkOrderCount[] = [
  { date: "2026-12-06", created_work_orders: 12, completed_work_orders: 8 },
  { date: "2026-12-07", created_work_orders: 18, completed_work_orders: 14 },
  { date: "2026-12-08", created_work_orders: 15, completed_work_orders: 11 },
  { date: "2026-12-09", created_work_orders: 22, completed_work_orders: 17 },
  { date: "2026-12-10", created_work_orders: 20, completed_work_orders: 19 },
  { date: "2026-12-11", created_work_orders: 25, completed_work_orders: 21 },
  { date: "2026-12-12", created_work_orders: 17, completed_work_orders: 15 },
];
