import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getStaff } from "@/lib/admin/auth";
import { canOpen } from "@/lib/admin/roles";

export async function GET(request: Request) {
  const staff = await getStaff();
  if (!staff || !canOpen(staff.role, "leads")) {
    return new Response("Unauthorized", { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path");
  if (!path) return new Response("Missing path", { status: 400 });

  const safePath = path.replace(/\.\./g, "").replace(/^\/+/, "");
  const fullPath = join(process.cwd(), "storage", "submissions", safePath);

  try {
    const file = await readFile(fullPath);
    return new Response(file, {
      headers: {
        "Content-Disposition": "inline",
        "Cache-Control": "private, max-age=600",
      },
    });
  } catch {
    return new Response("File not found", { status: 404 });
  }
}
