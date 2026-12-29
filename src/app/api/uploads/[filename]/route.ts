import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isSupabaseMode } from "@/lib/supabase";
import { getUploadedMediaPg } from "@/lib/supabase-repo";
import { getUploadLookupDirs } from "@/lib/uploads";

const CONTENT_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

const SAFE_FILENAME_RE = /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!SAFE_FILENAME_RE.test(filename)) {
    return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
  }

  const safeName = path.basename(filename);

  if (isSupabaseMode()) {
    const media = await getUploadedMediaPg(safeName);
    if (media) {
      return new NextResponse(new Uint8Array(media.buffer), {
        status: 200,
        headers: {
          "Content-Type": media.contentType,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  }

  for (const dir of getUploadLookupDirs()) {
    const fullPath = path.resolve(dir, safeName);
    if (fullPath.startsWith(dir + path.sep) && fs.existsSync(fullPath)) {
      const ext = path.extname(safeName).toLowerCase();
      const contentType = CONTENT_TYPES[ext] || "application/octet-stream";
      const fileBuffer = fs.readFileSync(fullPath);
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  }

  return NextResponse.json({ error: "File not found." }, { status: 404 });
}
