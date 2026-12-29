import { NextRequest, NextResponse } from "next/server";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limit";
import { subscribeNewsletterAsync } from "@/lib/repo";
import { newsletterSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`newsletter:ip:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many subscription requests. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const raw = await req.json();
    const parsed = newsletterSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const res = await subscribeNewsletterAsync(parsed.data.email);
    return NextResponse.json({
      ok: true,
      alreadySubscribed: res.alreadySubscribed,
      message: res.alreadySubscribed
        ? "You are already on the XYZ Studio private dispatch list."
        : "Welcome to XYZ Studio. Early drop access unlocked — use XYZ10 for 10% off.",
    });
  } catch {
    return NextResponse.json(
      { error: "Could not subscribe right now." },
      { status: 500 }
    );
  }
}
