import { NextRequest, NextResponse } from "next/server";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limit";
import { createPasswordResetTokenAsync } from "@/lib/repo";
import { forgotPasswordSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`forgot:ip:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many password reset requests. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const raw = await req.json();
    const parsed = forgotPasswordSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    await createPasswordResetTokenAsync(parsed.data.email);

    // Never leak whether the account exists or expose reset tokens in HTTP responses
    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email address, password recovery instructions have been dispatched.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process password recovery request." },
      { status: 500 }
    );
  }
}
