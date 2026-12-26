import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { branches, orderRequests } from "@/db/schema";

const itemSchema = z.object({
  productId: z.string().max(64),
  nameEn: z.string().max(200),
  nameAr: z.string().max(200),
  slug: z.string().max(120),
  image: z.string().max(500),
  size: z.string().max(20),
  colorEn: z.string().max(60),
  colorAr: z.string().max(60),
  quantity: z.number().int().min(1).max(99),
  price: z.number().min(0).max(1_000_000_000),
  currency: z.string().max(8),
});

const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?[0-9\s-]{7,18}$/),
  branchId: z.string().uuid(),
  notes: z.string().max(1000).optional().default(""),
  language: z.enum(["en", "ar"]).default("en"),
  subtotal: z.number().min(0).max(100_000_000_000),
  currency: z.string().max(8).default("SYP"),
  items: z.array(itemSchema).min(1).max(50),
});

// Small in-memory rate limiter (per server instance).
const hits = new Map<string, { count: number; reset: number }>();
function rateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
    if (rateLimited(ip)) {
      return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 });
    }

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return NextResponse.json({ ok: false, error: "Invalid content type" }, { status: 415 });
    }

    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid order data" }, { status: 400 });
    }
    const data = parsed.data;

    const db = await getDb();
    const branchRows = await db.select().from(branches).where(eq(branches.id, data.branchId)).limit(1);
    const branch = branchRows[0];
    if (!branch || !branch.isActive) {
      return NextResponse.json({ ok: false, error: "Unknown branch" }, { status: 400 });
    }

    const id = crypto.randomUUID();
    await db.insert(orderRequests).values({
      id,
      customerName: data.customerName,
      phone: data.phone,
      branchId: branch.id,
      branchName: branch.nameEn,
      items: data.items,
      subtotal: String(data.subtotal),
      currency: data.currency,
      notes: data.notes,
      language: data.language,
      status: "new",
    });

    return NextResponse.json({ ok: true, id });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}
