import type { WorkOrder } from "./types";

// Mock data exactly as supplied in the assessment document.
export const workOrders: WorkOrder[] = [
  { id: 1, wo_number: "WO-1001", asset_name: "AHU-01", priority: "High", status: "Pending" },
  { id: 2, wo_number: "WO-1002", asset_name: "Chiller-01", priority: "Critical", status: "Approved" },
  { id: 3, wo_number: "WO-1003", asset_name: "Pump-01", priority: "Medium", status: "Pending" },
  { id: 4, wo_number: "WO-1004", asset_name: "Cooling Tower", priority: "Low", status: "Completed" },
];
