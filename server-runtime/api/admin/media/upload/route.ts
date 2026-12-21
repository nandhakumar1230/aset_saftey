import { NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { getStaff } from "@/lib/admin/auth";
import { canOpen } from "@/lib/admin/roles";

export async function POST(request: Request) {
  const staff = await getStaff();
  if (!staff || !canOpen(staff.role, "media")) {
    return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const path = String(formData.get("path") ?? "").trim();
    const bucket = String(formData.get("bucket") ?? "media");

    if (!file || !path) {
      return NextResponse.json({ error: { message: "File and path are required" } }, { status: 400 });
    }

    // Protect against directory traversal
    const safePath = path.replace(/\.\./g, "").replace(/^\/+/, "");
    const baseDir =
      bucket === "media"
        ? join(process.cwd(), "public", "files")
        : join(process.cwd(), "storage", "submissions");

    const fullPath = join(baseDir, safePath);
    await mkdir(dirname(fullPath), { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(fullPath, buffer);

    return NextResponse.json({ data: { path: safePath }, error: null });
  } catch (err) {
    console.error("[media] upload error:", err);
    return NextResponse.json(
      { error: { message: err instanceof Error ? err.message : "Upload failed" } },
      { status: 500 },
    );
  }
}
