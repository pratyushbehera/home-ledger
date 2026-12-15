import { test, expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { existsSync } from "node:fs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const mail = "http://127.0.0.1:54324/api/v1";
const email = () => crypto.randomUUID() + "@example.test";
test.skip(
  !process.env.TEST_LOCAL_AUTH,
  "Run npm run test:auth with local Supabase",
);

function api() {
  if (url !== "http://127.0.0.1:54321" || !key)
    throw Error("Only use local Supabase");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function code(address: string) {
  let token = "";
  await expect
    .poll(
      async () => {
        const { messages } = await (await fetch(mail + "/messages")).json();
        const found = messages.find((m: { To: { Address: string }[] }) =>
          m.To.some((t) => t.Address === address),
        );
        if (!found) return false;
        const { HTML } = await (
          await fetch(mail + "/message/" + found.ID)
        ).json();
        token = HTML.match(/<strong>(\d{6})<\/strong>/)?.[1] ?? "";
        return Boolean(token);
      },
      { timeout: 12000 },
    )
    .toBe(true);
  return token;
}

async function owner(name: string) {
  const client = api();
  const address = email();
  expect(
    (await client.auth.signInWithOtp({ email: address })).error,
  ).toBeNull();
  const { error } = await client.auth.verifyOtp({
    email: address,
    token: await code(address),
    type: "email",
  });
  expect(error).toBeNull();
  const result = await client.from("homes").insert({ name }).select().single();
  expect(result.error).toBeNull();
  return { client, home: result.data };
}

test("anonymous and foreign users cannot read, change or claim a household", async () => {
  const a = await owner("First");
  const b = await owner("Second");
  expect(a.home.owner_id).not.toEqual(b.home.owner_id);
  expect((await api().from("homes").select()).error?.code).toBe("42501");
  expect((await api().from("homes").insert({ name: "No" })).error?.code).toBe(
    "42501",
  );
  for (const [self, other] of [
    [a, b],
    [b, a],
  ]) {
    const homes = () => self.client.from("homes");
    expect((await homes().select()).data).toEqual([self.home]);
    expect((await homes().select().eq("id", other.home.id)).data).toEqual([]);
    expect(
      (
        await homes()
          .update({ name: "Changed" })
          .eq("id", other.home.id)
          .select()
      ).data,
    ).toEqual([]);
    expect(
      (
        await homes()
          .update({ owner_id: other.home.owner_id })
          .eq("id", self.home.id)
      ).error?.code,
    ).toBe("42501");
    expect(
      (await homes().insert({ name: "Fake", owner_id: other.home.owner_id }))
        .error?.code,
    ).toBe("42501");
    expect((await homes().delete().eq("id", other.home.id)).error?.code).toBe(
      "42501",
    );
    expect((await homes().insert({ name: "Duplicate" })).error?.code).toBe(
      "23505",
    );
    expect((await other.client.from("homes").select()).data).toEqual([
      other.home,
    ]);
  }
  expect(
    (
      await a.client
        .from("homes")
        .update({ name: "Renamed" })
        .eq("id", a.home.id)
        .select("name")
    ).data,
  ).toEqual([{ name: "Renamed" }]);
});

test("verify email, create one home, reload and sign out", async ({ page }) => {
  api();
  const address = email();
  await page.goto("/home");
  await page.getByLabel("Email address").fill(address);
  await page.getByText("Send code").click();
  const token = await code(address);
  const field = page.getByLabel("Six-digit code");
  await field.fill(token === "000000" ? "111111" : "000000");
  await page.getByText("Verify code").click();
  await expect(page.getByRole("status")).toContainText("Invalid");
  await field.fill(token);
  await page.getByText("Verify code").click();
  await page.getByLabel("Household name").fill("Jasmine House");
  await page.getByText("Create home").click();
  await expect(page.getByRole("heading")).toHaveText("Jasmine House");
  await page.reload();
  await expect(page.getByText("INR · en-IN · Asia/Kolkata")).toBeVisible();
  await page.getByText("Sign out").click();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByText("Jasmine House")).toHaveCount(0);
  await page.goto("/setup");
  await expect(page.getByLabel("Email address")).toBeVisible();
  await page.goto("/home");
  await expect(page.getByLabel("Email address")).toBeVisible();
});
