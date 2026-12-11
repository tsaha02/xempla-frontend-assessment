import { getMockMode, simulateRequest } from "../mockServer";
import { workOrders } from "./mockData";
import type { WorkOrder } from "./types";

/**
 * Mock API. In a real app these would be fetch() calls to the backend.
 * Keeping the same async signature means the UI code would not change
 * when the real API is plugged in.
 */

// Acts as the "database" for this mock server.
let serverWorkOrders: WorkOrder[] = workOrders.map((order) => ({ ...order }));

export async function fetchWorkOrders(): Promise<WorkOrder[]> {
  await simulateRequest("read");

  if (getMockMode() === "empty") return [];

  // Return copies so the UI can never change the "server" data by accident.
  return serverWorkOrders.map((order) => ({ ...order }));
}

export async function approveWorkOrder(id: number): Promise<WorkOrder> {
  await simulateRequest("write");

  const order = serverWorkOrders.find((item) => item.id === id);
  if (!order) {
    throw new Error(`Work order ${id} was not found.`);
  }
  // The server checks the rule too. The UI hiding the button is not enough,
  // because another user may have approved it already.
  if (order.status !== "Pending") {
    throw new Error(`${order.wo_number} is already ${order.status} and cannot be approved.`);
  }

  const updated: WorkOrder = { ...order, status: "Approved" };
  serverWorkOrders = serverWorkOrders.map((item) => (item.id === id ? updated : item));

  // Like a real API, respond with the updated record.
  return { ...updated };
}
