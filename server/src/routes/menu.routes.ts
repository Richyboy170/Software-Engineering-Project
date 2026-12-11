import { Router, Request, Response } from "express";
import type { QuickOrderPersistence } from "../persistence/contracts.js";
import { asyncHandler } from "../http/async-handler.js";
import { z } from "zod";
import { requireAuth, requireRole, AuthenticatedRequest } from "../middleware/auth.middleware.js";

const MenuItemSchema = z.object({
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(5000),
  category: z.string().trim().min(1).max(50),
  price: z.number().positive().max(100000).refine((value) => Math.abs(Math.round(value * 100) - value * 100) < 1e-9, "max 2 decimals"),
  stock: z.number().int().min(0),
});

const MenuUpdateSchema = z
  .object({
    price: z
      .number()
      .positive()
      .max(100000)
      .refine((value) => Math.abs(Math.round(value * 100) - value * 100) < 1e-9, "max 2 decimals")
      .optional(),
    stock: z.number().int().min(0).optional(),
    name: z.string().trim().min(1).max(120).optional(),
    description: z.string().trim().max(5000).optional(),
    category: z.string().trim().min(1).max(50).optional(),
  })
  .refine((body) => Object.values(body).some((value) => value !== undefined), "at least one field required");

export function createMenuRouter(persistence: QuickOrderPersistence) {
  const router = Router();

  router.post(
    "/",
    requireAuth(persistence),
    requireRole("STAFF"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const parsed = MenuItemSchema.safeParse(req.body ?? {});
      if (!parsed.success) {
        res.status(400).json({ success: false, error: { code: "INVALID_MENU_ITEM", message: "Provide name, description, category, positive price (max 2 decimals), and non-negative integer stock." } });
        return;
      }
      const item = await persistence.createMenuItem(parsed.data);
      res.status(201).json({ success: true, data: item });
    })
  );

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
            message: "Provide at least one valid menu field.",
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

  router.delete(
    "/:id",
    requireAuth(persistence),
    requireRole("STAFF"),
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      const result = await persistence.deleteMenuItem(req.params.id);
      if (result === "not-found") {
        res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Menu item not found." } });
        return;
      }
      if (result === "in-use") {
        res.status(409).json({ success: false, error: { code: "ITEM_IN_USE", message: "Menu items referenced by an order cannot be deleted." } });
        return;
      }
      res.status(204).end();
    })
  );

  return router;
}
