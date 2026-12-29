import { NextRequest, NextResponse } from "next/server";
import { createSessionRecordAsync, getSessionCookieConfig } from "@/lib/auth";
import { checkRateLimitAsync, getClientIp } from "@/lib/rate-limit";
import { registerCustomerAsync } from "@/lib/repo";
import { registerSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = await checkRateLimitAsync(`register:ip:${ip}`, 8, 15 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        }
      );
    }

    const raw = await req.json();
    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check your registration details.",
        },
        { status: 400 }
      );
    }

    const { user } = await registerCustomerAsync({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || "",
      password: parsed.data.password,
    });

    const token = await createSessionRecordAsync(user, {
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || "",
    });
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed." },
      { status: 400 }
    );
  }
}
