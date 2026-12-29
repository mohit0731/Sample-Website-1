import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test, { after, before } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const APP_PORT = 3106;
const BASE_URL = `http://localhost:${APP_PORT}`;
const TEST_DB_PATH = path.join(ROOT, "data", `test-e2e-${Date.now()}.db`);
const AUTH_SECRET = "e2e_auth_secret_min_32_characters_xyz_menswear_2026";
const ADMIN_EMAIL = "e2e-admin@xyzstudio.in";
const ADMIN_PASS = "E2EAdminSecure!2026";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";

let nextServer;
let browser;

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
  throw new Error("Timed out waiting for E2E Next.js server.");
}

before(async () => {
  if (!fs.existsSync(EDGE_PATH)) {
    throw new Error(`Microsoft Edge executable not found at ${EDGE_PATH}`);
  }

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
      NEXT_PUBLIC_SITE_URL: BASE_URL,
    },
    stdio: "pipe",
  });

  await waitForServerReady(BASE_URL);
  browser = await chromium.launch({
    executablePath: EDGE_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });
});

after(async () => {
  if (browser) await browser.close();
  if (nextServer) nextServer.kill("SIGTERM");
  for (const suffix of ["", "-wal", "-shm"]) {
    const p = `${TEST_DB_PATH}${suffix}`;
    if (fs.existsSync(p)) {
      try {
        fs.unlinkSync(p);
      } catch {
        // ignore cleanup race
      }
    }
  }
});

test("E2E Desktop Customer Journey, Accessibility (axe-core), Order Privacy & Admin Studio", async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  // 1. Homepage & Newsletter & Duplicate Newsletter
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  const title = await page.title();
  assert.match(title, /XYZ/);

  // Axe accessibility audit on Homepage
  const homeAxe = await new AxeBuilder({ page }).disableRules(["color-contrast-enhanced"]).analyze();
  const homeViolations = homeAxe.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  assert.equal(homeViolations.length, 0, `Homepage serious/critical a11y violations: ${JSON.stringify(homeViolations)}`);

  // Newsletter submit + duplicate submit
  await page.fill("#newsletter-email", "e2e.subscriber@example.in");
  await page.click('button:has-text("Subscribe")');
  await page.waitForSelector('text=/Welcome to XYZ Studio/i');

  await page.fill("#newsletter-email", "e2e.subscriber@example.in");
  await page.click('button:has-text("Subscribe")');
  await page.waitForSelector('text=/already on the XYZ Studio/i');

  // 2. Shop filters, pagination, Quick View & Escape key dismissal
  await page.goto(`${BASE_URL}/shop`, { waitUntil: "networkidle" });
  await page.selectOption("#shop-sort-select", "price-asc");
  await page.waitForTimeout(300);

  // Open Quick View modal and test Escape key closes it
  const firstEye = page.locator('button[aria-label^="Quick view"]').first();
  await firstEye.click({ force: true });
  await page.waitForSelector('[role="dialog"]');
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector('[role="dialog"]'));

  // 3. Product detail, JSON-LD check, Add to Bag, Cart Drawer, Coupon & COD Checkout
  await page.goto(`${BASE_URL}/product/atelier-boxy-heavyweight-tee-obsidian`, {
    waitUntil: "networkidle",
  });
  const jsonLdText = await page.locator('script[type="application/ld+json"]').textContent();
  const jsonLd = JSON.parse(jsonLdText || "{}");
  assert.equal(jsonLd["@type"], "Product");
  assert.equal(jsonLd.offers?.priceCurrency, "INR");

  await page.click('button:has-text("Add to Bag")');
  await page.waitForSelector('[role="dialog"][aria-label="Shopping bag"]');
  await page.fill("#drawer-coupon", "XYZ10");
  await page.click('form button:has-text("Apply")');
  await page.waitForSelector('text=/XYZ10/i');

  await page.click('a:has-text("Proceed to Checkout")');
  await page.waitForURL(`${BASE_URL}/checkout`);

  // Fill COD Checkout
  await page.fill("#chk-name", "Aarav Deshmukh");
  await page.fill("#chk-email", "aarav.e2e@example.in");
  await page.fill("#chk-phone", "+91 98200 77889");
  await page.fill("#chk-address", "19 Carmichael Road");
  await page.fill("#chk-city", "Mumbai");
  await page.fill("#chk-pin", "400026");
  await page.click('label:has-text("Cash on Delivery")');
  await page.click('button[type="submit"]');

  await page.waitForURL(/\/order-confirmation\/XYZ-\d{4}-[A-F0-9]{10}/);
  const confirmUrl = page.url();
  const confirmText = await page.textContent("main");
  assert.ok(confirmText?.includes("Thank You, Aarav"));

  // C05: Fresh unauthenticated browser context CANNOT read someone else's order confirmation
  const anonContext = await browser.newContext();
  const anonPage = await anonContext.newPage();
  await anonPage.goto(confirmUrl, { waitUntil: "networkidle" });
  const anonText = await anonPage.textContent("main");
  assert.equal(anonText?.includes("19 Carmichael Road"), false);
  assert.ok(anonText?.includes("Order Access Verification Required"));
  await anonContext.close();

  // 4. Contact form submission & matching address
  await page.goto(`${BASE_URL}/contact`, { waitUntil: "networkidle" });
  const contactBody = await page.textContent("main");
  assert.ok(contactBody?.includes("Rope Walk Lane, Kala Ghoda"));
  await page.fill("#contact-name", "Aarav Deshmukh");
  await page.fill("#contact-email", "aarav.e2e@example.in");
  await page.fill("#contact-message", "Checking delivery timeline for my order.");
  await page.click('button:has-text("Send Inquiry")');
  await page.waitForSelector('text=/Inquiry received/i');

  // 5. Protected Admin Studio: no exposed default password, login, verify order & logout
  await page.goto(`${BASE_URL}/admin`, { waitUntil: "networkidle" });
  const adminLoginHtml = await page.content();
  assert.equal(adminLoginHtml.includes("XYZAdmin#2026"), false);

  await page.fill("#admin-login-email", ADMIN_EMAIL);
  await page.fill("#admin-login-password", ADMIN_PASS);
  await page.click('button:has-text("Enter Admin Studio")');
  await page.waitForSelector('h1:has-text("Admin Studio")');

  await page.click('button:has-text("Orders (")');
  await page.waitForSelector('text="Aarav Deshmukh"');

  await page.click('button:has-text("Sign Out")');
  await page.waitForSelector('#admin-login-email');

  // Verify zero runtime console errors on the journey
  assert.equal(consoleErrors.length, 0, `Console errors observed: ${consoleErrors.join(" | ")}`);
  await context.close();
});

test("E2E Tablet (768x1024) & Mobile (390x844) Responsiveness & Zero Horizontal Overflow", async () => {
  for (const vp of [
    { name: "tablet", width: 768, height: 1024 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    for (const route of ["/", "/shop", "/product/atelier-boxy-heavyweight-tee-obsidian", "/about", "/contact"]) {
      await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
      // Bring each image into view so lazy-loaded Next images fetch cleanly before auditing
      await page.evaluate(async () => {
        for (const img of Array.from(document.querySelectorAll("img"))) {
          img.scrollIntoView({ behavior: "instant", block: "center" });
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForFunction(
        () =>
          Array.from(document.querySelectorAll("img")).every(
            (img) => img.complete && img.naturalWidth > 0
          ),
        null,
        { timeout: 10000 }
      );
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        brokenImages: Array.from(document.querySelectorAll("img")).filter(
          (img) => !img.complete || img.naturalWidth === 0
        ).length,
      }));
      assert.ok(
        metrics.scrollWidth <= metrics.clientWidth,
        `Horizontal overflow on ${vp.name} ${route}: ${metrics.scrollWidth} > ${metrics.clientWidth}`
      );
      assert.equal(metrics.brokenImages, 0, `Broken images on ${vp.name} ${route}`);
    }

    // Mobile drawer opens & closes with Escape
    if (vp.name === "mobile") {
      await page.goto(BASE_URL, { waitUntil: "networkidle" });
      await page.click('button[aria-label="Open navigation menu"]');
      await page.waitForSelector('[role="dialog"][aria-label="Mobile Navigation"]');
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector('[role="dialog"][aria-label="Mobile Navigation"]'));
    }

    await context.close();
  }
});
