import { NextRequest, NextResponse } from "next/server";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limit";
import { verifyEmailWithTokenAsync } from "@/lib/repo";
import { verifyEmailSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`verify-email:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many verification attempts." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const raw = await req.json();
    const parsed = verifyEmailSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid verification token." },
        { status: 400 }
      );
    }

    const ok = await verifyEmailWithTokenAsync(parsed.data.token);
    if (!ok) {
      return NextResponse.json(
        { error: "Verification token is invalid or expired." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, message: "Email verified." });
  } catch {
    return NextResponse.json(
      { error: "Email verification failed." },
      { status: 500 }
    );
  }
}
