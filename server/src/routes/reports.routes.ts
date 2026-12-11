import { Router, Response } from "express";
import { z } from "zod";
import type { QuickOrderPersistence } from "../persistence/contracts.js";
import { asyncHandler } from "../http/async-handler.js";
import { requireAuth, requireRole, AuthenticatedRequest } from "../middleware/auth.middleware.js";

const DateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
});

export function createReportsRouter(persistence: QuickOrderPersistence) {
  const router = Router();
  router.get(
    "/sales",
    requireAuth(persistence),
    requireRole("STAFF"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const from = DateSchema.safeParse(req.query.from);
      const to = DateSchema.safeParse(req.query.to);
      const startMs = from.success ? Date.parse(`${from.data}T00:00:00Z`) : NaN;
      const endMs = to.success ? Date.parse(`${to.data}T00:00:00Z`) : NaN;
      if (!from.success || !to.success || endMs < startMs || endMs - startMs > 30 * 24 * 60 * 60 * 1000) {
        res.status(400).json({ success: false, error: { code: "INVALID_RANGE", message: "Provide valid from/to dates covering at most 31 calendar days." } });
        return;
      }
      const report = await persistence.getSalesReport(from.data, to.data);
      res.status(200).json({ success: true, data: report });
    })
  );
  return router;
}
