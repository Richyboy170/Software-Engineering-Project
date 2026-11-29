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
