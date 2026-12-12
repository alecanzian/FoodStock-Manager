import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { Request, Response, NextFunction } from "express";

declare global {
  namespace Express {
    interface Request {
      supabase?: SupabaseClient;
      userId?: string;
    }
  }
}


export async function requireUser(req: Request, res: Response, next: NextFunction) {
  try {

//    console.log("env check", {
//  hasUrl: Boolean(process.env.SUPABASE_URL),
//  urlLength: process.env.SUPABASE_URL?.length ?? 0,
//  hasAnonKey: Boolean(process.env.SUPABASE_PUBLISHABLE_KEY),
//  vercelEnv: process.env.VERCEL_ENV,
//});

    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";

    if (!token) {
      return res.status(401).json({ status: "error", message: "missing token" });
    }

    const anon = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await anon.auth.getUser(token);
    if (error || !data.user) {
      return res.status(401).json({ status: "error", message: "invalid or expired token" });
    }

    req.supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    req.userId = data.user.id;
  } catch (err) {
    console.error("requireUser failed:", err);
    return res.status(500).json({
      status: "error",
      message: String((err as Error)?.message ?? err),
    });
  }

  next();
}