import { NextRequest, NextResponse } from "next/server";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limit";
import { createContactMessageAsync } from "@/lib/repo";
import { contactSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`contact:ip:${ip}`, 6, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many contact requests. Please wait before sending another." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const raw = await req.json();
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please complete all required fields.",
        },
        { status: 400 }
      );
    }

    const saved = await createContactMessageAsync(parsed.data);
    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to submit message." },
      { status: 500 }
    );
  }
}
