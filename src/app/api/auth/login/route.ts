import { NextRequest, NextResponse } from "next/server";
import { createSessionRecordAsync, getSessionCookieConfig } from "@/lib/auth";
import {
  checkRateLimitAsync,
  getClientIp,
  resetRateLimitAsync,
} from "@/lib/rate-limit";
import { authenticateUserAsync } from "@/lib/repo";
import { loginSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const ipBucket = await checkRateLimitAsync(`login:ip:${ip}`, 15, 15 * 60 * 1000);
    if (!ipBucket.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait and try again." },
        {
          status: 429,
          headers: { "Retry-After": String(ipBucket.retryAfterSeconds) },
        }
      );
    }

    const raw = await req.json();
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Valid email and password are required." },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const acctKey = `login:acct:${ip}:${email.toLowerCase()}`;
    const acctBucket = await checkRateLimitAsync(acctKey, 5, 15 * 60 * 1000);
    if (!acctBucket.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts for this account. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(acctBucket.retryAfterSeconds) },
        }
      );
    }

    const user = await authenticateUserAsync(email, password);
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    await resetRateLimitAsync(acctKey);
    const token = await createSessionRecordAsync(user, {
      ipAddress: ip,
      userAgent: req.headers.get("user-agent") || "",
    });
    const res = NextResponse.json({ user });
    res.cookies.set(getSessionCookieConfig(token));
    return res;
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
