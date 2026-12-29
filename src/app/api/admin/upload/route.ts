import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { isSupabaseMode } from "@/lib/supabase";
import { saveUploadedMediaPg } from "@/lib/supabase-repo";
import { resolveWritableUploadDir } from "@/lib/uploads";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function detectImageSignature(bytes: Buffer): "jpeg" | "png" | "webp" | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: RIFF....WEBP
  if (
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file is required." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const rawBytes = Buffer.from(await file.arrayBuffer());
    const sig = detectImageSignature(rawBytes);
    if (!sig) {
      return NextResponse.json(
        {
          error:
            "Unsupported or invalid image binary signature. Only valid JPEG, PNG, and WebP images are accepted.",
        },
        { status: 400 }
      );
    }

    // Decode and re-encode via sharp to strip EXIF metadata & neutralize embedded payloads
    const sanitizedWebp = await sharp(rawBytes, { failOn: "error" })
      .rotate()
      .resize({ width: 1600, height: 2200, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();

    const filename = `${crypto.randomUUID()}.webp`;

    if (isSupabaseMode()) {
      const saved = await saveUploadedMediaPg({
        filename,
        contentType: "image/webp",
        buffer: sanitizedWebp,
      });
      if (saved) {
        return NextResponse.json(
          { url: `/api/uploads/${filename}` },
          { status: 201 }
        );
      }
    }

    const uploadDir = resolveWritableUploadDir();
    const resolvedPath = path.resolve(uploadDir, filename);
    if (!resolvedPath.startsWith(path.resolve(uploadDir) + path.sep)) {
      return NextResponse.json({ error: "Invalid destination." }, { status: 400 });
    }

    fs.writeFileSync(resolvedPath, sanitizedWebp);

    return NextResponse.json(
      { url: `/api/uploads/${filename}` },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Image validation or encoding failed." },
      { status: 400 }
    );
  }
}
