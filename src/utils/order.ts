import type { Order } from "../types/order";
import { SLA_THRESHOLD_MS } from "../constants";

/**
 * Determines if an order has breached the SLA threshold.
 * An order breaches SLA when it has been in "New" status for longer than
 * the configured threshold (currently 15 minutes).
 */
export const isSlaBreached = (order: Order, now: number = Date.now()): boolean => {
  if (order.status !== "New") return false;
  const orderTime = new Date(order.orderTime).getTime();
  return now - orderTime > SLA_THRESHOLD_MS;
};
