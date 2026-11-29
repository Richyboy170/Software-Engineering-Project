import { Router, Request, Response } from "express";
import type { QuickOrderPersistence } from "../persistence/contracts.js";
import { asyncHandler } from "../http/async-handler.js";
import { z } from "zod";
import { requireAuth, requireRole, AuthenticatedRequest } from "../middleware/auth.middleware.js";

// D2 F-07 (FR-08): staff update price and/or stock of an existing item.
const MenuUpdateSchema = z
  .object({
    price: z
      .number()
      .positive()
      .max(100000)
      .refine((value) => Math.abs(Math.round(value * 100) - value * 100) < 1e-9, "max 2 decimals")
      .optional(),
    stock: z.number().int().min(0).optional(),
  })
  .refine((body) => body.price !== undefined || body.stock !== undefined, "price or stock required");

export function createMenuRouter(persistence: QuickOrderPersistence) {
  const router = Router();

  router.get(
    "/",
    asyncHandler(async (_req: Request, res: Response) => {
      const items = await persistence.getMenuItems();
      res.status(200).json({
        success: true,
        data: items,
      });
    })
  );

  router.get(
    "/:id",
    asyncHandler(async (req: Request, res: Response) => {
      const item = await persistence.getMenuItem(req.params.id);
      if (!item) {
        res.status(404).json({
          success: false,
          error: {
            code: "NOT_FOUND",
            message: "Menu item not found.",
          },
        });
        return;
      }
      res.status(200).json({
        success: true,
        data: item,
      });
    })
  );

  router.patch(
    "/:id",
    requireAuth(persistence),
    requireRole("STAFF"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const parsed = MenuUpdateSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({
          success: false,
          error: {
            code: "INVALID_MENU_UPDATE",
            message: "Provide price (> 0, max 2 decimals) and/or stock (integer >= 0).",
          },
        });
        return;
      }
      const updated = await persistence.updateMenuItem(req.params.id, parsed.data);
      if (!updated) {
        res.status(404).json({
          success: false,
          error: { code: "NOT_FOUND", message: "Menu item not found." },
        });
        return;
      }
      res.status(200).json({ success: true, data: updated });
    })
  );

  return router;
}
