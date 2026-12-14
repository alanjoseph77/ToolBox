// Shared logic for the practice API at /json/<resource>[/<id>]. Read-only: POST, PUT, PATCH and DELETE answer as if they
// worked (like jsonplaceholder) but nothing is saved, so the data is the same for everyone.
import { NextResponse } from "next/server";
import { RESOURCES } from "./dummyData";

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Max-Age": "86400",
};
export const json = (data: unknown, status = 200, cache = false) =>
  NextResponse.json(data, { status, headers: { ...CORS, ...(cache ? { "Cache-Control": "public, max-age=300, s-maxage=3600" } : { "Cache-Control": "no-store" }) } });
export const notFound = (what: string) => json({ error: `${what} not found. Try /json/users, /json/posts, /json/todos, /json/products or /json/claims.` }, 404);
export const options = () => new NextResponse(null, { status: 204, headers: CORS });

/** GET list with optional ?q= (search), ?_limit=, ?_page= and exact filters like ?userId=1&completed=true. */
export function list(resource: string, url: URL) {
  const rows = RESOURCES[resource]; if (!rows) return notFound(`"${resource}"`);
  let out = rows;
  for (const [k, v] of url.searchParams) {
    if (k.startsWith("_") || k === "q") continue;
    out = out.filter((r) => k in r && String(r[k]) === v);
  }
  const q = url.searchParams.get("q")?.toLowerCase().trim();
  if (q) out = out.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  const limit = Math.max(0, parseInt(url.searchParams.get("_limit") ?? "", 10) || 0), page = Math.max(1, parseInt(url.searchParams.get("_page") ?? "", 10) || 1);
  if (limit) out = out.slice((page - 1) * limit, page * limit);
  return json(out, 200, true);
}

export function one(resource: string, id: string) {
  const rows = RESOURCES[resource]; if (!rows) return notFound(`"${resource}"`);
  const row = rows.find((r) => String(r.id) === id);
  return row ? json(row, 200, true) : notFound(`${resource.replace(/s$/, "")} ${id}`);
}

export async function body(req: Request): Promise<Record<string, unknown> | null> {
  const b = await req.json().catch(() => null);
  return b && typeof b === "object" && !Array.isArray(b) ? b : null;
}
