// Practice API: GET /json/users (list), POST /json/users (pretend create), POST /json/login (pretend sign-in).
import { RESOURCES } from "@/lib/dummyData";
import { body, json, list, notFound, options } from "@/lib/dummyApi";

type Ctx = { params: Promise<{ resource: string }> };

export async function GET(req: Request, { params }: Ctx) {
  const { resource } = await params;
  return list(resource, new URL(req.url));
}

export async function POST(req: Request, { params }: Ctx) {
  const { resource } = await params;
  const b = await body(req);
  if (resource === "login") {
    const email = typeof b?.email === "string" ? b.email.trim() : "", password = typeof b?.password === "string" ? b.password : "";
    if (!email.includes("@") || password.length < 6) return json({ error: "Enter a valid email and a password of 6 or more characters." }, 401);
    return json({ token: "demo-" + Buffer.from(email).toString("base64url"), user: { id: 1, name: "Anu Thomas", email }, note: "Practice login: any valid email and 6+ character password works. Nothing is checked or saved." });
  }
  if (!RESOURCES[resource]) return notFound(`"${resource}"`);
  if (!b) return json({ error: "Send a JSON body, for example {\"title\":\"Hello\"}, with the header Content-Type: application/json." }, 400);
  return json({ ...b, id: RESOURCES[resource].length + 1, note: "Practice only: this looks created, but nothing is saved." }, 201);
}

export const OPTIONS = options;
