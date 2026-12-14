// Practice API: GET /json/users/3, PUT or PATCH to pretend-update, DELETE to pretend-delete. Nothing is saved.
import { RESOURCES } from "@/lib/dummyData";
import { body, json, notFound, one, options } from "@/lib/dummyApi";

type Ctx = { params: Promise<{ resource: string; id: string }> };
const find = (resource: string, id: string) => RESOURCES[resource]?.find((r) => String(r.id) === id);

export async function GET(_req: Request, { params }: Ctx) {
  const { resource, id } = await params;
  return one(resource, id);
}

async function update(req: Request, { params }: Ctx, replace: boolean) {
  const { resource, id } = await params;
  const row = find(resource, id); if (!row) return notFound(`${resource} ${id}`);
  const b = await body(req); if (!b) return json({ error: "Send a JSON body with the header Content-Type: application/json." }, 400);
  return json({ ...(replace ? {} : row), ...b, id: row.id, note: "Practice only: this looks updated, but nothing is saved." });
}
export const PUT = (req: Request, ctx: Ctx) => update(req, ctx, true);
export const PATCH = (req: Request, ctx: Ctx) => update(req, ctx, false);

export async function DELETE(_req: Request, { params }: Ctx) {
  const { resource, id } = await params;
  if (!find(resource, id)) return notFound(`${resource} ${id}`);
  return json({ id: Number(id), deleted: true, note: "Practice only: nothing is deleted." });
}

export const OPTIONS = options;
