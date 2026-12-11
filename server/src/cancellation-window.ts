// Lab 7 CR-01 — BR-05 v1.1: a customer may cancel a PENDING order only while
// less than 5 minutes have passed since it was placed. Elapsed time is measured
// on the server from the stored Order.createdAt; client time is never used.
export const CANCEL_WINDOW_MS = 5 * 60 * 1000;

export const CANCEL_WINDOW_EXPIRED = {
  code: "CANCEL_WINDOW_EXPIRED",
  message: "Orders can only be cancelled within 5 minutes of placement.",
  statusHttp: 400,
} as const;

export function isCancelWindowExpired(createdAt: Date, now: Date = new Date()): boolean {
  return now.getTime() - createdAt.getTime() >= CANCEL_WINDOW_MS;
}

export function validateCancellation(
  order: { customerId: string; status: string; createdAt: Date } | undefined,
  customerId: string,
  now: Date = new Date()
): { success: true } | { success: false; code: string; message: string; statusHttp: number } {
  if (!order) return { success: false, code: "NOT_FOUND", message: "Order not found.", statusHttp: 404 };
  if (order.customerId !== customerId) return { success: false, code: "FORBIDDEN", message: "Access denied.", statusHttp: 403 };
  if (order.status !== "PENDING") return {
    success: false, code: "INVALID_TRANSITION",
    message: `Order in '${order.status}' status cannot be cancelled. Only PENDING orders can be cancelled.`, statusHttp: 400,
  };
  if (isCancelWindowExpired(order.createdAt, now)) return { success: false, ...CANCEL_WINDOW_EXPIRED };
  return { success: true };
}
