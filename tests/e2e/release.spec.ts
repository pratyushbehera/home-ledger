import { test, expect, type Page } from "@playwright/test";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";
import axe from "axe-core";
import { samplePdf } from "../files";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
test.skip(!process.env.TEST_LOCAL_AUTH, "Local Supabase only");
test.use({ reducedMotion: "reduce" });
async function fixture(page: Page, count: number) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    secret = process.env.SUPABASE_SECRET_KEY,
    key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url !== "http://127.0.0.1:54321" || !key || !secret)
    throw Error("Local fixtures only");
  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => page.context().cookies("http://127.0.0.1:3100"),
      setAll: async (rows) =>
        page.context().addCookies(
          rows.map(({ name, value }) => ({
            name,
            value,
            url: "http://127.0.0.1:3100",
            httpOnly: true,
          })),
        ),
    },
  });
  const { data: link, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: crypto.randomUUID() + "@example.test",
  });
  if (error) throw error;
  expect(
    (
      await db.auth.verifyOtp({
        type: "email",
        token_hash: link.properties.hashed_token,
      })
    ).error,
  ).toBeNull();
  const home = await db
    .from("homes")
    .insert({ name: "Test apartment" })
    .select()
    .single();
  if (home.error) throw home.error;
  const home_id = home.data.id;
  const assets = await db
    .from("assets")
    .insert(
      Array.from({ length: count }, (_, i) => ({
        name: i < 2 ? "Bedroom AC" : "Appliance " + i,
        serial: i === 0 ? "TARGET-" + "A".repeat(110) : "DEMO-" + i,
        home_id,
        price_minor: 10000,
        price_currency: "INR",
      })),
    )
    .select("id,serial");
  if (assets.error) throw assets.error;
  const target = assets.data.find((a) => a.serial.startsWith("TARGET-"));
  return { path: "/items/" + target!.id, admin, assets: assets.data, home_id };
}
async function audit(page: Page) {
  await page.addScriptTag({ content: axe.source });
  const issues = await page.evaluate(async () =>
    (await (window as unknown as { axe: typeof axe }).axe.run()).violations.map(
      (v) => [v.id, v.nodes[0].target],
    ),
  );
  expect.soft(issues, page.url().split("?")[0]).toEqual([]);
  expect
    .soft(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    .toBe(true);
}
test("keyboard, reduced motion, reflow and correct invoice among 20 similar assets", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.goto("/login");
  await audit(page);
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Email address")).toBeFocused();
  const { path } = await fixture(page, 20);
  const endpoint = path + "/documents";
  const headers = {
    "x-vault": "1",
    origin: "http://127.0.0.1:3100",
    "x-kind": "Invoice",
    "content-type": "application/pdf",
    "x-request-id": crypto.randomUUID(),
  };
  const limit =
    (process.env.VERCEL === "1" &&
    process.env.VERCEL_SUPPORT_LARGE_REQUEST_BODY !== "1"
      ? 4
      : 5) *
    1024 *
    1024;
  const pdf = samplePdf();
  const proof = samplePdf(false, limit - pdf.length);
  expect(
    (
      await page.request.post(endpoint, {
        headers,
        data: Buffer.alloc(limit + 1),
      })
    ).status(),
  ).toBe(413);
  expect(
    (await page.request.post(endpoint, { headers, data: proof })).status(),
  ).toBe(201);
  for (const view of ["more", "tasks", "documents", "today"]) {
    const result = await page.goto("/home?view=" + view);
    expect(result?.headers()["referrer-policy"]).toBe("no-referrer");
    expect(result?.headers()["x-frame-options"]).toBe("DENY");
    expect(result?.headers()["cache-control"]).toContain("no-store");
    if (view === "more") expect(await result?.text()).not.toContain("TARGET-");

    await page.getByRole("navigation").waitFor();
    await audit(page);
  }
  const start = Date.now();
  await page.getByRole("link", { name: "Find item" }).press("Enter");
  const search = page.getByRole("searchbox");
  await expect(search).toBeFocused();
  await search.fill("Bedroom AC");
  await expect(page.locator(".asset")).toHaveCount(2);
  await expect(page.getByText("2 results", { exact: true })).toBeVisible();
  await search.fill("TARGET-");
  await expect(page.getByText("1 result", { exact: true })).toBeVisible();
  await expect(page.locator(".asset")).toHaveCount(1);
  await page.getByText("Open passport").press("Enter");
  await expect(
    page.getByRole("heading", { name: "Bedroom AC", exact: true }),
  ).toBeVisible();
  await expect(page.locator("code")).toContainText("TARGET-");
  await expect(page.locator("#formats")).toContainText(
    "Up to " + limit / 1048576 + " MiB",
  );
  const href = await page.getByText("Download PDF").getAttribute("href");
  expect(href).toContain(endpoint);
  const download = await page.request.get(href!);
  expect((await download.body()).equals(proof)).toBe(true);
  console.log("Automated retrieval ms", Date.now() - start);
  await audit(page);
  await page.addStyleTag({ content: "html{font-size:200%}" });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("mobile performance with 100 assets and 1001 services", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "CDP mobile profile runs once");
  test.setTimeout(150000);
  await page.setViewportSize({ width: 360, height: 780 });
  const { admin, home_id, path, assets } = await fixture(page, 100);
  const results = await admin.from("services").insert(
    Array.from({ length: 1001 }, (_, i) => ({
      home_id,
      asset_id: assets[i % 100].id,
      title: "Cleaning",
      kind: "maintenance",
      performed_on: "2025-01-01",
      cost_minor: 100,
      request_id: crypto.randomUUID(),
      request_hash: "sample",
    })),
  );
  expect(results.error).toBeNull();
  const session = await page.context().newCDPSession(page);
  await session.send("Network.enable");
  await session.send("Network.setCacheDisabled", { cacheDisabled: true });
  await session.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 80,
    downloadThroughput: 500000,
    uploadThroughput: 200000,
  });
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0 };
    Object.assign(window, { metrics });
    for (const type of ["largest-contentful-paint", "layout-shift"])
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (type === "largest-contentful-paint") metrics.lcp = e.startTime;
          else {
            const shift = e as PerformanceEntry & {
              hadRecentInput: boolean;
              value: number;
            };
            if (!shift.hadRecentInput) metrics.cls += shift.value;
          }
        }
      }).observe({ type, buffered: true });
  });
  for (const route of ["/home", path]) {
    const samples: { lcp: number; cls: number }[] = [];
    for (let i = 0; i < 3; i++) {
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("main")).toContainText(
        route === "/home" ? "11,001.00" : "TARGET-",
      );
      samples.push(
        await page.evaluate(
          () =>
            (window as unknown as { metrics: { lcp: number; cls: number } })
              .metrics,
        ),
      );
    }
    console.log(route === "/home" ? "Today" : "Passport", samples);
    const median = (field: "lcp" | "cls") =>
      samples.map((s) => s[field]).sort((a, b) => a - b)[1];
    expect(median("lcp")).toBeGreaterThan(0);
    expect(median("lcp")).toBeLessThanOrEqual(2500);
    expect(median("cls")).toBeLessThanOrEqual(0.1);
  }
});
