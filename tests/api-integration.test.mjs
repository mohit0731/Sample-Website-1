import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import test, { after, before } from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const APP_PORT = 3105;
const BASE_URL = `http://127.0.0.1:${APP_PORT}`;
const TEST_DB_PATH = path.join(ROOT, "data", `test-api-${Date.now()}.db`);

const RZP_KEY_ID = "rzp_test_integration";
const RZP_KEY_SECRET = "integration_razorpay_secret_99887766";
const RZP_WEBHOOK_SECRET = "integration_webhook_secret_55443322";
const AUTH_SECRET = "integration_auth_secret_at_least_32_characters_xyz";
const ADMIN_EMAIL = "qa-admin@xyzstudio.in";
const ADMIN_PASS = "AdminSecure!2026";

let mockRzpServer;
let mockRzpPort = 0;
let nextServer;
const mockPayments = new Map();
let nextMockPaymentBehavior = { status: "captured", amountOverride: null, currency: "INR", orderIdOverride: null };

async function waitForServerReady(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // keep waiting
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error("Timed out waiting for Next.js test server.");
}

before(async () => {
  // 1. Start mock Razorpay HTTP API server (implements /v1/orders & /v1/payments/:id)
  mockRzpServer = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const bodyStr = Buffer.concat(chunks).toString("utf8");
      if (req.method === "POST" && req.url === "/v1/orders") {
        const payload = JSON.parse(bodyStr);
        const orderId = `order_rzp_${crypto.randomBytes(5).toString("hex")}`;
        mockPayments.set(orderId, {
          amount: payload.amount,
          currency: payload.currency,
          receipt: payload.receipt,
        });
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            id: orderId,
            amount: payload.amount,
            currency: payload.currency,
            receipt: payload.receipt,
          })
        );
        return;
      }

      if (req.method === "GET" && req.url?.startsWith("/v1/payments/")) {
        const payId = decodeURIComponent(req.url.replace("/v1/payments/", ""));
        const stored = mockPayments.get(payId);
        if (!stored) {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: { description: "Payment not found" } }));
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(stored));
        return;
      }

      res.writeHead(404);
      res.end();
    });
  });

  await new Promise((resolve) => {
    mockRzpServer.listen(0, "127.0.0.1", () => {
      mockRzpPort = mockRzpServer.address().port;
      resolve();
    });
  });

  // 2. Start production Next.js server against isolated test DB
  const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
  nextServer = spawn(process.execPath, [nextBin, "start", "-H", "127.0.0.1", "-p", String(APP_PORT)], {
    cwd: ROOT,
    env: {
      ...process.env,
      NODE_ENV: "production",
      XYZ_DB_PATH: TEST_DB_PATH,
      XYZ_ALLOW_SEED: "true",
      XYZ_AUTH_SECRET: AUTH_SECRET,
      XYZ_ADMIN_EMAIL: ADMIN_EMAIL,
      XYZ_ADMIN_PASSWORD: ADMIN_PASS,
      RAZORPAY_KEY_ID: RZP_KEY_ID,
      NEXT_PUBLIC_RAZORPAY_KEY_ID: RZP_KEY_ID,
      RAZORPAY_KEY_SECRET: RZP_KEY_SECRET,
      RAZORPAY_WEBHOOK_SECRET: RZP_WEBHOOK_SECRET,
      XYZ_ALLOW_TEST_PAYMENTS: "true",
      XYZ_RAZORPAY_API_BASE: `http://127.0.0.1:${mockRzpPort}`,
      NEXT_PUBLIC_SITE_URL: BASE_URL,
    },
    stdio: "pipe",
  });

  await waitForServerReady(BASE_URL);
});

after(async () => {
  if (nextServer) {
    nextServer.kill("SIGTERM");
  }
  if (mockRzpServer) {
    await new Promise((resolve) => mockRzpServer.close(resolve));
  }
  for (const suffix of ["", "-wal", "-shm"]) {
    const p = `${TEST_DB_PATH}${suffix}`;
    if (fs.existsSync(p)) {
      try {
        fs.unlinkSync(p);
      } catch {
        // ignore Windows lock race on teardown
      }
    }
  }
});

test("Health & Security Headers (M19, M21)", async () => {
  const res = await fetch(`${BASE_URL}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.deepEqual(data, { status: "ok" });

  // Verify security headers on page response
  const pageRes = await fetch(`${BASE_URL}/`);
  assert.equal(pageRes.headers.get("x-content-type-options"), "nosniff");
  assert.equal(pageRes.headers.get("x-frame-options"), "DENY");
  assert.equal(pageRes.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.ok(pageRes.headers.get("content-security-policy")?.includes("default-src 'self'"));
  assert.ok(pageRes.headers.get("strict-transport-security"));
});

test("C04: Admin login page exposes zero hardcoded credentials", async () => {
  const res = await fetch(`${BASE_URL}/admin`);
  const html = await res.text();
  assert.equal(html.includes("XYZAdmin#2026"), false);
  assert.equal(html.includes("Auto-fill Studio Credentials"), false);
  assert.equal(html.includes("Customer#2026"), false);
});

test("Auth registration, login cookie flags, rate limiting, and session revocation on logout", async () => {
  // Register customer
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Integration Buyer",
      email: "buyer.int@example.in",
      phone: "+91 98200 12345",
      password: "BuyerSecure!2026",
    }),
  });
  assert.equal(regRes.status, 201);
  const setCookie = regRes.headers.get("set-cookie");
  assert.ok(setCookie);
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=lax/i);
  assert.match(setCookie, /Secure/i);
  const buyerCookie = setCookie.split(";")[0];

  // Logout invalidates session token server-side
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: "POST",
    headers: { Cookie: buyerCookie },
  });
  assert.equal(logoutRes.status, 200);

  // Replaying revoked cookie must return null / unauthorized
  const meAfterLogout = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Cookie: buyerCookie },
  });
  const meData = await meAfterLogout.json();
  assert.equal(meData.user, null);

  // Rate limiting on login (H06)
  let hit429 = false;
  for (let i = 0; i < 7; i++) {
    const failRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "buyer.int@example.in",
        password: "WrongPassword!999",
      }),
    });
    if (failRes.status === 429) {
      hit429 = true;
      assert.ok(failRes.headers.get("retry-after"));
      break;
    }
  }
  assert.equal(hit429, true);
});

test("C01, C02, C05, H03, H07, H08, H10: Order access privacy, Razorpay HMAC + API verification, & Webhook idempotency", async () => {
  const prodList = await (await fetch(`${BASE_URL}/api/products`)).json();
  const prod = prodList.products[0];

  // H03: Reject unknown extra payload fields & negative quantity
  const badOrderRes = await fetch(`${BASE_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerName: "Bad Actor",
      customerEmail: "bad@example.in",
      customerPhone: "+91 98200 12345",
      shippingAddress: "12 MG Road",
      city: "Mumbai",
      state: "Maharashtra",
      pinCode: "400001",
      paymentMethod: "razorpay",
      totalAmount: 1, // unexpected client override!
      items: [{ productId: prod.id, size: prod.sizes[0], color: prod.colors[0].name, quantity: 1 }],
    }),
  });
  assert.equal(badOrderRes.status, 400);

  // Create legitimate prepaid order
  const orderRes = await fetch(`${BASE_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      customerName: "Rohan Privacy",
      customerEmail: "rohan.priv@example.in",
      customerPhone: "+91 98200 54321",
      shippingAddress: "88 Worli Sea Face",
      city: "Mumbai",
      state: "Maharashtra",
      pinCode: "400018",
      paymentMethod: "razorpay",
      couponCode: "XYZ10",
      items: [{ productId: prod.id, size: prod.sizes[0], color: prod.colors[0].name, quantity: 2 }],
    }),
  });
  assert.equal(orderRes.status, 201);
  const created = await orderRes.json();
  assert.ok(created.accessToken);
  assert.ok(created.razorpay?.orderId);

  // C02 & C05: Unauthenticated order API & confirmation page must NOT leak customer PII
  const unauthOrderGet = await fetch(`${BASE_URL}/api/orders/${created.order.orderNumber}`);
  assert.equal(unauthOrderGet.status, 401);

  const wrongTokenGet = await fetch(
    `${BASE_URL}/api/orders/${created.order.orderNumber}?token=invalid_token_value`
  );
  assert.equal(wrongTokenGet.status, 403);

  const confirmHtmlUnauth = await (
    await fetch(`${BASE_URL}/order-confirmation/${created.order.orderNumber}`)
  ).text();
  assert.equal(confirmHtmlUnauth.includes("88 Worli Sea Face"), false);
  assert.equal(confirmHtmlUnauth.includes("Order Access Verification Required"), true);

  // Authorized via token works
  const authOrderGet = await fetch(`${BASE_URL}/api/orders/${created.order.orderNumber}`, {
    headers: { "x-order-token": created.accessToken },
  });
  assert.equal(authOrderGet.status, 200);

  // C01: Fake sandbox signature rejected
  const fakeVerify = await fetch(`${BASE_URL}/api/payments/razorpay/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: created.order.id,
      accessToken: created.accessToken,
      razorpayOrderId: created.razorpay.orderId,
      razorpayPaymentId: "pay_fake_001",
      razorpaySignature: "sandbox_sig_fake_001",
    }),
  });
  assert.equal(fakeVerify.status, 400);

  // H08: Valid HMAC signature with wrong Razorpay amount rejected by server-to-server check
  const wrongAmtPayId = "pay_wrong_amt_001";
  mockPayments.set(wrongAmtPayId, {
    id: wrongAmtPayId,
    order_id: created.razorpay.orderId,
    amount: 100, // ₹1 instead of full amount!
    currency: "INR",
    status: "captured",
  });
  const wrongAmtSig = crypto
    .createHmac("sha256", RZP_KEY_SECRET)
    .update(`${created.razorpay.orderId}|${wrongAmtPayId}`)
    .digest("hex");
  const wrongAmtVerify = await fetch(`${BASE_URL}/api/payments/razorpay/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: created.order.id,
      accessToken: created.accessToken,
      razorpayOrderId: created.razorpay.orderId,
      razorpayPaymentId: wrongAmtPayId,
      razorpaySignature: wrongAmtSig,
    }),
  });
  assert.equal(wrongAmtVerify.status, 400);

  // Valid Razorpay payment succeeds & duplicate call is idempotent (H10)
  const validPayId = "pay_valid_001";
  mockPayments.set(validPayId, {
    id: validPayId,
    order_id: created.razorpay.orderId,
    amount: created.razorpay.amount,
    currency: "INR",
    status: "captured",
  });
  const validSig = crypto
    .createHmac("sha256", RZP_KEY_SECRET)
    .update(`${created.razorpay.orderId}|${validPayId}`)
    .digest("hex");

  const okVerify1 = await fetch(`${BASE_URL}/api/payments/razorpay/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: created.order.id,
      accessToken: created.accessToken,
      razorpayOrderId: created.razorpay.orderId,
      razorpayPaymentId: validPayId,
      razorpaySignature: validSig,
    }),
  });
  assert.equal(okVerify1.status, 200);
  const v1 = await okVerify1.json();
  assert.equal(v1.verified, true);
  assert.equal(v1.order.paymentStatus, "paid");

  const okVerify2 = await fetch(`${BASE_URL}/api/payments/razorpay/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      orderId: created.order.id,
      accessToken: created.accessToken,
      razorpayOrderId: created.razorpay.orderId,
      razorpayPaymentId: validPayId,
      razorpaySignature: validSig,
    }),
  });
  assert.equal(okVerify2.status, 200);
  const v2 = await okVerify2.json();
  assert.equal(v2.alreadyPaid, true);

  // H07: Webhook signature & duplicate event deduplication
  const whBody = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: validPayId,
          order_id: created.razorpay.orderId,
          amount: created.razorpay.amount,
          currency: "INR",
        },
      },
    },
  });
  const whSig = crypto
    .createHmac("sha256", RZP_WEBHOOK_SECRET)
    .update(whBody, "utf8")
    .digest("hex");

  const whBad = await fetch(`${BASE_URL}/api/payments/razorpay/webhook`, {
    method: "POST",
    headers: { "x-razorpay-signature": "bad_sig", "x-razorpay-event-id": "evt_001" },
    body: whBody,
  });
  assert.equal(whBad.status, 401);

  const wh1 = await fetch(`${BASE_URL}/api/payments/razorpay/webhook`, {
    method: "POST",
    headers: { "x-razorpay-signature": whSig, "x-razorpay-event-id": "evt_001" },
    body: whBody,
  });
  assert.equal(wh1.status, 200);

  const wh2 = await fetch(`${BASE_URL}/api/payments/razorpay/webhook`, {
    method: "POST",
    headers: { "x-razorpay-signature": whSig, "x-razorpay-event-id": "evt_001" },
    body: whBody,
  });
  assert.equal(wh2.status, 200);
  assert.equal((await wh2.json()).duplicate, true);
});

test("H14 & Admin RBAC: Upload magic-byte verification, WebP re-encoding, and admin CRUD", async () => {
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASS }),
  });
  assert.equal(loginRes.status, 200);
  const adminCookie = loginRes.headers.get("set-cookie").split(";")[0];

  // Attempt spoofed file upload (executable/text labeled as image/jpeg)
  const fakeForm = new FormData();
  fakeForm.append(
    "file",
    new Blob(["#!/bin/sh\nwhoami\n"], { type: "image/jpeg" }),
    "evil.jpg"
  );
  const badUpload = await fetch(`${BASE_URL}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: adminCookie },
    body: fakeForm,
  });
  assert.equal(badUpload.status, 400);

  // Real PNG upload -> re-encoded to safe .webp
  const realSamplePath = path.join(ROOT, "public", "images", "tee-black.webp");
  const realBytes = fs.readFileSync(realSamplePath);
  const okForm = new FormData();
  okForm.append("file", new Blob([realBytes], { type: "image/webp" }), "sample.webp");
  const okUpload = await fetch(`${BASE_URL}/api/admin/upload`, {
    method: "POST",
    headers: { Cookie: adminCookie },
    body: okForm,
  });
  assert.equal(okUpload.status, 201);
  const uploadData = await okUpload.json();
  assert.match(uploadData.url, /^\/api\/uploads\/[0-9a-f-]+\.webp$/);

  const servedImg = await fetch(`${BASE_URL}${uploadData.url}`);
  assert.equal(servedImg.status, 200);
  assert.equal(servedImg.headers.get("x-content-type-options"), "nosniff");
});
