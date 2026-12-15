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

  const room = await a.client
    .from("rooms")
    .insert({ home_id: a.home.id, name: "Den" })
    .select()
    .single();
  expect(room.error).toBeNull();
  const id = room.data.id;
  const item = await a.client
    .from("assets")
    .insert({ home_id: a.home.id, name: "AC", room_id: id })
    .select()
    .single();
  expect(item.error).toBeNull();
  for (const table of ["rooms", "assets"]) {
    expect((await api().from(table).select()).error?.code).toBe("42501");
    expect((await b.client.from(table).select()).data).toEqual([]);
    expect(
      (await b.client.from(table).insert({ home_id: a.home.id, name: "Fake" }))
        .error?.code,
    ).toBe("42501");
  }
  expect(
    (
      await b.client
        .from("rooms")
        .update({ name: "Fake" })
        .eq("id", id)
        .select()
    ).data,
  ).toEqual([]);
  expect(
    (await b.client.from("rooms").delete().eq("id", id).select()).data,
  ).toEqual([]);
  expect(
    (
      await b.client
        .from("assets")
        .update({ room_id: null })
        .eq("id", item.data.id)
        .select()
    ).data,
  ).toEqual([]);
  expect(
    (
      await b.client
        .from("assets")
        .insert({ home_id: b.home.id, name: "AC", room_id: id })
    ).error?.code,
  ).toBe("23503");
  expect(
    (await b.client.from("rooms").insert({ home_id: b.home.id, name: "Den" }))
      .error,
  ).toBeNull();
  expect(
    (await a.client.from("rooms").insert({ home_id: a.home.id, name: " " }))
      .error?.code,
  ).toBe("23514");
  expect(
    (
      await a.client
        .from("homes")
        .update({ currency: "USD" })
        .eq("id", a.home.id)
    ).error?.code,
  ).toBe("42501");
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
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Jasmine House",
  );
  await page.reload();
  await expect(page.getByText("INR · en-IN · Asia/Kolkata")).toBeVisible();

  const add = async (name: string) => {
    await page.getByLabel("New room").fill(name);
    await page.getByText("Add room", { exact: true }).click();
  };
  await add("Study");
  await expect(page.getByText("Study · 0")).toBeVisible();
  await add(" study ");
  await expect(page.getByText("That room already exists.")).toBeVisible();
  await page.getByText("Study · 0").click();
  await page.getByLabel("Room name").fill("Office");
  await page.getByText("Rename room").click();
  await expect(page.getByText("Office · 0")).toBeVisible();
  await page.getByText("Add an item").click();
  await page.getByLabel("Item name").fill("Fan");
  await page.getByText("Save item").click();
  await page.getByText("Fan · Unassigned").click();
  await page.getByLabel("Move to").selectOption({ label: "Office" });
  await page.getByText("Move item").click();
  await expect(page.getByText("Fan · Office")).toBeVisible();
  await page.getByLabel("Time zone").selectOption("UTC");
  await page.getByText("Save preferences").click();
  await expect(page.getByText("INR · en-IN · UTC")).toBeVisible();
  await page.reload();
  await expect(page.getByText("INR · en-IN · UTC")).toBeVisible();
  await page.getByText("Office · 1").click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Remove room").click();
  await expect(page.getByText("Fan · Unassigned")).toBeVisible();
  await page.reload();
  await page.getByLabel("Search items or rooms").fill("unassigned");
  await expect(page.getByText("Fan · Unassigned")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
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
