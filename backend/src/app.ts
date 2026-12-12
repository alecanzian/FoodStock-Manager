import express, { Request, Response } from "express";
import cors from "cors";
import { requireUser } from "./auth";

export function createApp(frontendUrl: string) {
  const app = express();
  app.use(cors({ origin: frontendUrl }));
  app.use(express.json());

  // Wraps async handlers so thrown errors become 500 responses.
  const handle =
    (fn: (req: Request, res: Response) => Promise<unknown>) =>
    (req: Request, res: Response) =>
      fn(req, res).catch((err) => {
        res.status(500).json({ status: "error", message: String(err?.message ?? err) });
      });

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get(
    "/items",
    requireUser,
    handle(async (req, res) => {
      const { data, error } = await req.supabase!
        .from("products")
        .select("id, name, quantity, barcode")
        .order("id");
      if (error) throw error;
      res.json(data);
    })
  );

  app.post(
    "/items",
    requireUser,
    handle(async (req, res) => {
      const barcode = typeof req.body?.barcode === "string" ? req.body.barcode.trim() : "";
      const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
      const quantity = req.body?.quantity === undefined ? 0 : Number(req.body.quantity);

      if (!barcode) return res.status(400).json({ status: "error", message: "barcode is required" });
      if (!name) return res.status(400).json({ status: "error", message: "name is required" });
      if (!Number.isInteger(quantity) || quantity < 0) {
        return res.status(400).json({ status: "error", message: "quantity must be an integer >= 0" });
      }

      const { data, error } = await req.supabase!
        .from("products")
        .insert({ name, quantity, barcode, UID: req.userId })
        .select("id, name, quantity, barcode")
        .single();

      if (error?.code === "23505") {
        return res.status(409).json({ status: "error", message: "a product with that barcode already exists" });
      }
      if (error) throw error;
      res.status(201).json(data);
    })
  );

  app.post(
    "/items/adjust",
    requireUser,
    handle(async (req, res) => {
      const barcode = typeof req.body?.item === "string" ? req.body.item.trim() : "";
      const delta = Number(req.body?.amount);

      if (!barcode) return res.status(400).json({ status: "error", message: "item (barcode) is required" });
      if (!Number.isInteger(delta) || delta === 0) {
        return res.status(400).json({ status: "error", message: "amount must be a non-zero integer" });
      }

      const result = await adjustStock(req.supabase!, barcode, delta);
      res.status(result.code).json(result.body);
    })
  );

  app.post(
    "/items/:barcode/add",
    requireUser,
    handle(async (req, res) => {
      const result = await adjustStock(req.supabase!, req.params.barcode, 1);
      res.status(result.code).json(result.body);
    })
  );

  app.post(
    "/items/:barcode/subtract",
    requireUser,
    handle(async (req, res) => {
      const result = await adjustStock(req.supabase!, req.params.barcode, -1);
      res.status(result.code).json(result.body);
    })
  );

  return app;
}

type StockResult = { code: number; body: unknown };

async function adjustStock(supabase: NonNullable<Express.Request["supabase"]>, barcode: string, delta: number): Promise<StockResult> {
  const { data: current, error: readErr } = await supabase
    .from("products")
    .select("quantity")
    .eq("barcode", barcode)
    .maybeSingle();
  if (readErr) throw readErr;

  if (!current) {
    return { code: 404, body: { status: "error", message: "no product with that barcode" } };
  }
  if (current.quantity + delta < 0) {
    return { code: 409, body: { status: "error", message: "not enough stock to remove that amount" } };
  }

  const { data, error } = await supabase
    .from("products")
    .update({ quantity: current.quantity + delta })
    .eq("barcode", barcode)
    .select("id, name, quantity, barcode")
    .single();
  if (error) throw error;
  return { code: 200, body: data };
}

const frontendUrl = process.env.FRONTEND_URL;
if (!frontendUrl) {
  throw new Error("FRONTEND_URL is not set");
}

const app = createApp(frontendUrl);

export default app;