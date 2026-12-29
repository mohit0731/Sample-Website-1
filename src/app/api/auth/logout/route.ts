import { NextResponse } from "next/server";
import {
  getClearSessionCookieConfig,
  getRawSessionToken,
  revokeSessionByTokenAsync,
} from "@/lib/auth";

export async function POST() {
  const token = await getRawSessionToken();
  await revokeSessionByTokenAsync(token);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(getClearSessionCookieConfig());
  return res;
}
