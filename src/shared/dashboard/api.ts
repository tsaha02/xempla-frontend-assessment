import { getMockMode, simulateRequest } from "../mockServer";
import { dailyWorkOrders, dashboardData } from "./mockData";
import type { DashboardResponse } from "./types";

/**
 * Mock dashboard API. A real version would be one fetch() to the backend;
 * the UI only depends on this function's signature.
 */
export async function fetchDashboard(): Promise<DashboardResponse> {
  await simulateRequest("read");

  if (getMockMode() === "empty") {
    return {
      facility_name: dashboardData.facility_name,
      total_assets: 0,
      active_work_orders: 0,
      completed_work_orders: 0,
      pending_work_orders: 0,
      critical_alerts: 0,
      work_order_summary: [],
      recent_activities: [],
      daily_work_orders: [],
    };
  }

  // Copies, so the UI can never change the mock "server" data by accident.
  return {
    ...dashboardData,
    work_order_summary: dashboardData.work_order_summary.map((item) => ({ ...item })),
    recent_activities: dashboardData.recent_activities.map((item) => ({ ...item })),
    daily_work_orders: dailyWorkOrders.map((item) => ({ ...item })),
  };
}
