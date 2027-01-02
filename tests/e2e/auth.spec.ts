import { recoverSlots, reconcileVault } from "../../src/features/vault/recover";
import { samplePdf } from "../files";
import sharp from "sharp";
import axe from "axe-core";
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

  for (const client of [api(), b.client]) {
    expect(
      (await client.rpc("take_vault_slot", { h: a.home.id, op: "write" })).error
        ?.code,
    ).toBe("42501");
  }
  expect((await a.client.from("vault_usage").select()).error?.code).toBe(
    "42501",
  );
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
  const assetId = item.data.id;
  const schedule = {
    target: assetId,
    action: "add",
    label: "Clean filter",
    due: "2025-03-10",
    task: null,
  };
  expect((await api().rpc("schedule_task", schedule)).error?.code).toBe(
    "42501",
  );
  expect((await b.client.rpc("schedule_task", schedule)).error?.code).toBe(
    "42501",
  );
  const scheduled = await a.client.rpc("schedule_task", schedule);
  expect(scheduled.error).toBeNull();
  const work = {
    target: assetId,
    task: scheduled.data,
    request_key: crypto.randomUUID(),
    label: "Clean filter",
    work_kind: "maintenance",
    currency_code: "INR",
    performed: "2025-03-10",
    next_due: "2025-09-10",
    amount: 85000,
  };
  expect((await b.client.rpc("record_service", work)).error?.code).toBe(
    "42501",
  );
  const record = (changes: Record<string, unknown> = {}) =>
    a.client.rpc("record_service", { ...work, ...changes });
  expect((await record({ amount: -1 })).error?.code).toBe("23514");
  expect(
    (await record({ performed: "2999-01-01", next_due: null })).error?.code,
  ).toBe("23514");
  expect((await record({ currency_code: "USD" })).error?.code).toBe("23514");
  expect((await record({ receipt: crypto.randomUUID() })).error?.code).toBe(
    "23514",
  );
  const completed = await Promise.all([record(), record()]);
  expect(completed.map((r) => r.error)).toEqual([null, null]);
  expect(completed[0].data).toBe(completed[1].data);
  expect((await record({ amount: 90000 })).error?.code).toBe("23514");
  expect((await record({ request_key: crypto.randomUUID() })).error?.code).toBe(
    "23514",
  );
  expect(
    (await a.client.from("tasks").select("state").order("due_on")).data,
  ).toEqual([{ state: "done" }, { state: "open" }]);
  expect((await a.client.from("services").select("cost_minor")).data).toEqual([
    { cost_minor: 85000 },
  ]);
  expect(
    (
      await a.client
        .from("homes")
        .update({ currency: "USD" })
        .eq("id", a.home.id)
    ).error?.code,
  ).toBe("42501");
  for (const table of ["tasks", "services"]) {
    expect((await api().from(table).select()).error?.code).toBe("42501");
    expect((await b.client.from(table).select()).data).toEqual([]);
    expect(
      (await a.client.from(table).insert({ asset_id: assetId })).error?.code,
    ).toBe("42501");
    expect(
      (
        await b.client
          .from(table)
          .update({ title: "Other" })
          .eq("asset_id", assetId)
      ).error?.code,
    ).toBe("42501");
  }
  const policy = {
    asset_id: assetId,
    home_id: a.home.id,
    kind: "standard",
    provider: "Example Care",
    ends_on: "2030-01-01",
  };
  const own = () => a.client.from("warranties");
  const foreign = () => b.client.from("warranties");
  expect((await api().from("warranties").select()).error?.code).toBe("42501");
  expect((await foreign().insert(policy)).error?.code).toBe("42501");
  expect(
    (await foreign().insert({ ...policy, home_id: b.home.id })).error?.code,
  ).toBe("42501");
  expect(
    (await own().insert({ ...policy, starts_on: "2030-01-02" })).error?.code,
  ).toBe("23514");
  expect((await own().insert({ ...policy, ends_on: null })).error?.code).toBe(
    "23502",
  );
  expect((await own().insert(policy)).error).toBeNull();
  expect((await own().insert(policy)).error?.code).toBe("23505");
  expect(
    (await own().insert({ ...policy, kind: "extended" })).error,
  ).toBeNull();
  expect((await foreign().select().eq("asset_id", assetId)).data).toEqual([]);
  expect(
    (
      await foreign()
        .update({ provider: "Changed" })
        .eq("asset_id", assetId)
        .select()
    ).data,
  ).toEqual([]);
  expect(
    (await foreign().delete().eq("asset_id", assetId).select()).data,
  ).toEqual([]);
  expect(
    (await own().update({ home_id: b.home.id }).eq("asset_id", assetId)).error
      ?.code,
  ).toBe("42501");
  expect((await own().select("provider").eq("asset_id", assetId)).data).toEqual(
    [{ provider: policy.provider }, { provider: policy.provider }],
  );

  const edit = (changes: Record<string, unknown>) =>
    a.client.from("assets").update(changes).eq("id", assetId).select().single();
  expect((await edit({ purchased_on: "2999-01-01" })).error?.code).toBe(
    "23514",
  );
  expect(
    (await edit({ price_minor: -1, price_currency: "INR" })).error?.code,
  ).toBe("23514");
  expect(
    (await edit({ price_minor: 100, price_currency: "USD" })).error?.code,
  ).toBe("23514");
  expect(
    (await edit({ serial: "AC-001", price_minor: 0, price_currency: "INR" }))
      .error,
  ).toBeNull();
  expect(
    (
      await b.client
        .from("assets")
        .update({ serial: "Changed", name: "Changed", notes: "Changed" })
        .eq("id", assetId)
        .select()
    ).data,
  ).toEqual([]);
  expect(
    (await b.client.from("assets").select().eq("serial", "AC-001")).data,
  ).toEqual([]);
  const cleared = await edit({ price_minor: null, price_currency: null });
  expect(cleared.data.serial).toBe("AC-001");
  a.home.currency_locked = true;
  expect(
    (
      await a.client
        .from("homes")
        .update({ currency: "USD" })
        .eq("id", a.home.id)
    ).error?.code,
  ).toBe("42501");
  const args = { target: assetId, expected_version: 0, destination: "repair" };
  expect((await api().rpc("transition_asset", args)).error?.code).toBe("42501");
  expect((await b.client.rpc("transition_asset", args)).error?.code).toBe(
    "42501",
  );
  expect((await edit({ status: "repair" })).error?.code).toBe("42501");
  expect(
    (await a.client.from("lifecycle").insert({ asset_id: assetId })).error
      ?.code,
  ).toBe("42501");
  const transition = (params: Record<string, unknown>) =>
    a.client.rpc("transition_asset", { ...args, ...params });
  expect((await transition({ destination: "active" })).error?.code).toBe(
    "23514",
  );
  expect(
    (
      await transition({
        destination: "archived",
        archive_date: "2999-01-01",
        archive_reason: "lost",
      })
    ).error?.code,
  ).toBe("23514");
  const concurrent = await Promise.all([transition({}), transition({})]);
  expect(concurrent.filter((r) => !r.error)).toHaveLength(1);
  expect(concurrent.find((r) => r.error)?.error?.code).toBe("40001");
  expect(
    (
      await transition({
        expected_version: 1,
        destination: "archived",
        archive_date: "2000-01-01",
        archive_reason: "lost",
      })
    ).error?.code,
  ).toBe("23514");
  expect(
    (await b.client.from("lifecycle").select().eq("asset_id", assetId)).data,
  ).toEqual([]);
  expect((await api().from("lifecycle").select()).error?.code).toBe("42501");
  expect(
    (await a.client.from("lifecycle").delete().eq("asset_id", assetId)).error
      ?.code,
  ).toBe("42501");
  expect(
    (
      await a.client
        .from("lifecycle")
        .select("next_status")
        .eq("asset_id", assetId)
    ).data,
  ).toEqual([{ next_status: "repair" }]);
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
  if (url !== "http://127.0.0.1:54321" || !process.env.SUPABASE_SECRET_KEY)
    throw Error("Local fixtures only");
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false },
  });
  const scope = { actor: a.home.owner_id, h: a.home.id, a: null };
  expect(
    (await a.client.rpc("begin_purge", { ...scope, expected: null })).error
      ?.code,
  ).toBe("42501");
  expect(
    (await admin.rpc("begin_purge", { ...scope, expected: null })).error,
  ).toBeNull();
  expect(
    (await a.client.from("rooms").delete().eq("home_id", scope.h).select())
      .data,
  ).toEqual([]);
  expect((await own().delete().eq("home_id", scope.h).select()).data).toEqual(
    [],
  );
  expect(
    (await a.client.from("assets").insert({ name: "Late", home_id: scope.h }))
      .error?.code,
  ).toBe("42501");
  expect((await admin.rpc("finish_purge", scope)).error).toBeNull();
  expect((await admin.auth.admin.deleteUser(scope.actor)).error).toBeNull();
  expect((await b.client.from("homes").select()).data).toEqual([b.home]);
});

test("manage inventory, repair, archive, restore and protect passport routes", async ({
  page,
}) => {
  api();
  const address = email();
  test.setTimeout(90000);
  await page.goto("/home");
  await page.getByLabel("Email address").fill(address);
  await page.getByText("Send code").click();
  const token = await code(address);
  const field = page.getByLabel("Sign-in code");
  for (const length of [5, 6, 7, 8, 9]) {
    await field.fill("0".repeat(length));
    expect(
      await field.evaluate((input: HTMLInputElement) => input.validity.valid),
    ).toBe(length === 6 || length === 8);
  }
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
  const go = async (name: string) => {
    await page
      .getByRole("navigation")
      .getByRole("link", { name, exact: true })
      .click();
  };
  await expect(page.getByRole("button", { name: "Sign out" })).toBeInViewport();
  await go("More");
  await expect(page.getByText("INR · en-IN · Asia/Kolkata")).toBeVisible();

  const foreign = await owner("Other home");
  const privateItem = await foreign.client
    .from("assets")
    .insert({
      home_id: foreign.home.id,
      name: "Other fan",
      serial: "PRIVATE-SERIAL",
    })
    .select("id")
    .single();
  if (privateItem.error) throw privateItem.error;
  await page.goto("/items/" + privateItem.data.id);
  await expect(page.getByText("Item unavailable")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("PRIVATE-SERIAL");
  await page.goto("/home");
  await go("More");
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
  await go("Home");
  await page.getByRole("link", { name: "Quick add" }).click();
  await expect(page.getByLabel("Item name")).toBeFocused();
  await page.getByLabel("Item name").fill("Fan");
  await page.getByText("Save item").click();
  await page.getByText("Fan · Unassigned").click();
  await page.getByLabel("Move to").selectOption({ label: "Office" });
  await page.getByText("Move item").click();
  await expect(page.getByText("Fan · Office")).toBeVisible();
  await go("More");
  await page.getByLabel("Time zone").selectOption("UTC");
  await page.getByText("Save preferences").click();
  await expect(page.getByText("INR · en-IN · UTC")).toBeVisible();
  await page.reload();
  await expect(page.getByText("INR · en-IN · UTC")).toBeVisible();
  await page.getByText("Office · 1").click();
  page.once("dialog", (d) => d.accept());
  await page.getByText("Remove room").click();
  await expect(page.getByText("Office · 1")).toHaveCount(0);
  await go("Assets");
  await expect(page.getByText("Fan · Unassigned")).toBeVisible();
  await page.reload();
  await page.getByLabel("Search items or rooms").fill("unassigned");
  await expect(page.getByText("Fan · Unassigned")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByText("Clear filters").click();
  const asset = page.locator(".asset").first();
  await asset.locator("summary").first().click();
  await asset.getByText("Edit item").click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.addScriptTag({ content: axe.source });
  const issues = await page.evaluate(async () =>
    (
      await (window as unknown as Window & { axe: typeof axe }).axe.run()
    ).violations.map((v) => v.id),
  );
  expect(issues).toEqual([]);
  await asset.getByLabel("Brand").fill("Nimbus");
  await asset.getByLabel("Category").fill("Cooling");
  await asset.getByLabel("Model").fill("Quiet");
  await asset.getByLabel("Serial number").fill("Q-123");
  await asset.getByLabel("Condition").fill("New");
  await asset.getByLabel("Retailer").fill("Example");
  await asset.getByLabel("Notes").fill("Spare remote");
  const amount = asset.getByLabel("Purchase price");
  await amount.fill("-1");
  await asset.getByText("Save changes").click();
  await expect(asset.getByRole("alert")).toContainText("non-negative");
  await amount.fill("1299.05");
  await asset.getByLabel("Purchase date").fill("2999-01-01");
  await asset.getByText("Save changes").click();
  await expect(asset.getByRole("alert")).toContainText("future");
  await asset.getByLabel("Purchase date").fill("2025-03-12");
  await asset.getByText("Save changes").click();
  await expect(page.getByText("Changes saved.")).toBeVisible();
  await page.reload();
  await page.getByText("Add an item", { exact: true }).click();
  await page.getByRole("textbox", { name: "Item name" }).fill("Fan 2");
  await page.getByRole("button", { name: "Save item" }).click();
  await expect(asset).toContainText("Fan 2");
  await page.getByLabel("Sort by").selectOption("name");
  await expect(asset).toContainText("Q-123");
  await page.getByLabel("Search items or rooms").fill("q-123");
  await page.getByLabel("Category filter").selectOption("Cooling");
  await page.getByLabel("Filter by room").selectOption("none");
  await expect(page.locator(".asset")).toHaveCount(1);
  await asset.locator("summary").first().click();
  await expect(
    asset.getByText("Spare remote", { exact: true }).first(),
  ).toBeVisible();
  await expect(asset).toContainText("1,299.05");
  await page.getByRole("button", { name: "List", exact: true }).click();
  await expect(page.locator(".asset-list")).toBeVisible();
  await go("More");
  await expect(
    page.getByText("Currency locked", { exact: false }),
  ).toBeVisible();
  await go("Assets");
  await page.getByText("Clear filters").click();
  await expect(page.locator(".asset")).toHaveCount(2);
  await page
    .locator(".asset")
    .filter({ hasText: "Q-123" })
    .getByText("Open passport")
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fan");
  const passport = page.url();
  await expect(page.locator("code")).toHaveText("Q-123");
  await page.getByText("Copy serial").click();
  await expect(
    page.getByText(/Copied\.|Select the serial number/),
  ).toBeVisible();
  const standard = page.locator("#standard");
  const extended = page.locator("#extended");
  const today = new Date().toISOString().slice(0, 10);
  await expect(standard.getByText("Unknown")).toBeVisible();
  await standard.getByText("Add standard warranty").click();
  await standard.getByLabel("Provider").fill("Example Care");
  await standard.getByLabel("Support phone or email").fill("care@example.test");
  await standard.getByLabel("Policy number").fill("TEST-01");
  await standard.getByLabel("Start date").fill("2099-01-01");
  await standard.getByLabel("End date").fill(today);
  await standard.getByText("Save standard warranty").click();
  await expect(standard.getByRole("status")).toContainText("on or after");
  await standard.getByLabel("Start date").fill(today);
  await standard.getByText("Save standard warranty").click();
  await expect(standard.getByText("Ends today", { exact: true })).toBeVisible();
  await extended.getByText("Add extended warranty").click();
  await extended.getByLabel("End date").fill("2001-01-01");
  await extended.getByText("Save extended warranty").click();
  await expect(extended.getByText("Expired")).toBeVisible();
  await page.reload();
  await expect(standard).toContainText("care@example.test");
  await expect(standard).toContainText("TEST-01");
  await extended.getByText("Edit extended warranty").click();
  await extended.getByLabel("End date").fill("2099-12-31");
  await extended.getByLabel("Start date").fill("2099-01-01");
  await extended.getByText("Save extended warranty").click();
  await expect(extended.getByText("Upcoming")).toBeVisible();
  await expect(standard.getByText("Ends today", { exact: true })).toBeVisible();
  const schedule = page.locator("#schedule");
  const service = page.getByRole("region", { name: "Service history" });
  const totals = page.getByRole("region", { name: "Total cost of ownership" });
  const upcoming = page.getByRole("region", { name: "Maintenance reminders" });
  await schedule.getByText("Schedule maintenance").click();
  await schedule.getByLabel("Task name").fill("Clean motor");
  await schedule.getByRole("textbox", { name: "Task name" }).press("Tab");
  await schedule.locator("input[name=due]").first().fill("2025-04-01");
  await schedule.getByText("Add task").click();
  const task = schedule.locator("article");
  await expect(task).toContainText("Overdue");
  await task.getByText("Reschedule").click();
  await task.getByLabel("Due date").fill(today);
  await task.getByText("Save date").click();
  await expect(task).toContainText("Due today");
  await task.getByText("Complete task").click();
  await task.getByLabel("Cost (INR)").fill("850");
  await task.getByLabel("Service provider").fill("Example Repairs");
  const tomorrow = new Date(Date.parse(today) + 86400000)
    .toISOString()
    .slice(0, 10);
  await task.getByLabel("Next service date").fill(tomorrow);
  await task.getByText("Save visit").click();
  await expect(task).toContainText("Due tomorrow");
  await expect(service).toContainText("Example Repairs");
  await expect(totals).toContainText("2,149.05");
  await service.getByText("Log service or repair").click();
  const standalone = service.locator("details[open]").first();
  await standalone.getByLabel("Work performed").fill("Replace bearing");
  await standalone.getByLabel("Cost (INR)").fill("300");
  await standalone.getByText("Save visit").click();
  await expect(totals).toContainText("2,449.05");
  const repair = service
    .locator("article")
    .filter({ hasText: "Replace bearing" });
  await repair.getByText("Edit visit").click();
  await repair.getByLabel("Cost (INR)").fill("200");
  await repair.getByText("Save changes").click();
  await expect(totals).toContainText("2,349.05");
  await expect(service.locator("article")).toHaveCount(2);
  await page.getByText("Mark under repair").click();
  await expect(page.getByText("Repair started")).toBeVisible();
  await page.getByText("Return to active").click();
  await expect(page.getByText("Repair completed")).toBeVisible();
  await page.getByText("Archive item").click();
  await page.getByLabel("Archive reason").selectOption("donated");
  await page.getByText("Confirm archive").click();
  await expect(page.getByText("Archived · donated")).toBeVisible();
  await page.getByText("Back to inventory").click();
  await expect(page.locator(".asset")).toHaveCount(1);
  await expect(page.locator(".asset")).toContainText("Fan 2");
  await go("Home");
  const spending = page.getByRole("region", { name: "Household spending" });
  await expect(spending).toContainText("Unknown");
  await expect(spending).not.toContainText("2,349.05");
  await expect(upcoming).toHaveCount(0);
  await expect(page.getByText("Expiring warranties")).toHaveCount(0);
  await go("Assets");
  await page.getByRole("button", { name: "Archived (1)" }).click();
  await asset.locator("summary").first().click();
  await asset.getByText("Open passport").click();
  await expect(page).toHaveURL(passport);
  await page.getByText("Restore item").click();
  await expect(page.getByText("Restored")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("listitem")).toHaveCount(6);
  await expect(page.getByText("Archived · donated")).toBeVisible();
  await expect(page.getByText("Active", { exact: true })).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.addScriptTag({ content: axe.source });
  expect(
    await page.evaluate(async () =>
      (
        await (window as unknown as Window & { axe: typeof axe }).axe.run()
      ).violations.map((v) => v.id),
    ),
  ).toEqual([]);
  await page.getByText("Back to inventory").click();
  await expect(page.locator(".asset")).toHaveCount(2);
  await go("Home");
  await expect(spending).toContainText("2,349.05");
  await expect(spending).toContainText("Missing purchase prices (1)");
  await spending.getByText("Compare items").click();
  await expect(spending.getByRole("link").first()).toContainText("2,349.05");
  const rail = page.getByRole("navigation");
  await expect(rail).toBeInViewport();
  const dimensions = await rail.boundingBox();
  expect(dimensions && dimensions.width > dimensions.height).toBe(
    (page.viewportSize()?.width ?? 0) < 768,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(
    page
      .getByRole("region", { name: "Recent activity" })
      .getByRole("link")
      .first(),
  ).toContainText("Restored · Fan");
  await page.getByRole("link", { name: "Find item" }).click();
  await expect(page.getByRole("searchbox")).toBeFocused();
  await go("Tasks");
  await page.getByLabel("Filter by date").fill("2020-01-01");
  await page.getByText("Show date").click();
  await expect(page.getByText("All clear")).toBeVisible();
  await page.getByText("All dates").click();
  await expect(upcoming).toContainText("Due tomorrow");
  await upcoming.getByRole("link").click();
  await expect(totals).toContainText("2,349.05");
  await task.getByText("Cancel task").click();
  await task.getByText("Confirm cancellation").click();
  await expect(schedule.getByText("No open tasks.")).toBeVisible();
  await page.getByText("Back to inventory").click();
  await go("Home");
  await expect(upcoming).toHaveCount(0);
  const reminders = page.getByRole("region", { name: "Warranty reminders" });
  await expect(reminders.getByRole("link")).toHaveCount(1);
  await reminders.getByText(/Standard warranty · Ends today/).click();
  await expect(page).toHaveURL(passport + "#standard");
  await standard.getByText("Edit standard warranty").click();
  page.once("dialog", (d) => d.accept());
  await standard.getByText("Remove standard warranty").click();
  await expect(standard.getByText("Unknown")).toBeVisible();
  await expect(extended.getByText("Upcoming")).toBeVisible();
  await page.getByText("Back to inventory").click();
  await expect(page.locator(".asset")).toHaveCount(2);
  await go("Home");
  await expect(reminders).toHaveCount(0);
  await page.getByText("Sign out").click();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByText("Jasmine House")).toHaveCount(0);
  await page.goto(passport);
  await expect(page.getByLabel("Email address")).toBeVisible();
  await page.goto("/setup");
  await expect(page.getByLabel("Email address")).toBeVisible();
  await page.goto("/home");
  await expect(page.getByLabel("Email address")).toBeVisible();
});

test("private vault validates, previews, retries, isolates and deletes files", async ({
  page,
  browser,
}) => {
  test.setTimeout(90000);
  api();
  async function login(tab: import("@playwright/test").Page) {
    const address = email();
    await tab.goto("/login");
    await tab.getByLabel("Email address").fill(address);
    await tab.getByText("Send code").click();
    await tab.getByLabel("Sign-in code").fill(await code(address));
    await tab.getByText("Verify code").click();
    await tab.getByLabel("Household name").fill("Test vault");
    await tab.getByText("Create home").click();
    await tab.getByRole("link", { name: "Quick add" }).click();
    await tab.getByLabel("Item name").fill("Fridge");
    await tab.getByRole("button", { name: "Save item" }).click();
    await tab.getByText("Open passport").click();
    await expect(tab.getByText("Upload file")).toBeVisible();
  }
  await login(page);
  const endpoint = page.url() + "/documents";
  const origin = new URL(endpoint).origin;
  const headers = {
    "x-vault": "1",
    origin,
    "x-kind": "Invoice",
    "content-type": "application/pdf",
    "x-request-id": crypto.randomUUID(),
  };
  const pdf = samplePdf();
  const upload = (data: Buffer, requestId = crypto.randomUUID()) =>
    page.request.post(endpoint, {
      headers: { ...headers, "x-request-id": requestId },
      data,
    });
  expect((await upload(samplePdf(true))).status()).toBe(415);
  const vault = page.locator("#vault");
  const file = vault.getByLabel("Choose file");
  const png = await sharp({
    create: { width: 24, height: 20, channels: 3, background: "green" },
  })
    .png()
    .toBuffer();
  await file.setInputFiles({
    name: "example.png",
    mimeType: "image/png",
    buffer: png,
  });
  // Lose the first acknowledgement after the server has saved the object.
  // Let WebKit transmit the original File. Interception via route.fetch can drop its body.
  await page.evaluate((url) => {
    const original = window.fetch;
    window.fetch = async (input, init) => {
      const response = await original(input, init);
      if (
        response.url === url &&
        init?.method === "POST" &&
        response.status === 201
      ) {
        window.fetch = original;
        throw new TypeError("Simulated lost acknowledgement");
      }
      return response;
    };
  }, endpoint);
  const saved = page.waitForResponse(
    (response) =>
      response.url() === endpoint && response.request().method() === "POST",
  );
  await vault.getByText("Upload file").click();
  expect((await saved).status()).toBe(201);
  await expect(
    vault.getByText("Connection lost. Retry the same action."),
  ).toBeVisible();
  await vault.getByText("Upload file").click();
  await expect(vault.getByText("File saved.")).toBeVisible();
  await vault.getByText("Preview", { exact: true }).click();
  await expect
    .poll(() =>
      vault.locator("img").evaluate((el: HTMLImageElement) => el.naturalWidth),
    )
    .toBe(24);
  await vault.getByLabel("Document type").selectOption("Warranty");
  await file.setInputFiles({
    name: "example.pdf",
    mimeType: "application/pdf",
    buffer: pdf,
  });
  const sending = page.waitForRequest(
    (r) => r.url() === endpoint && r.method() === "POST",
  );
  await vault.getByText("Upload file").click();
  const sent = await sending;
  const link = vault.getByText("Download PDF");
  await expect(link).toBeVisible();
  const replay = await page.request.post(endpoint, {
    headers: {
      ...headers,
      "x-kind": "Warranty",
      "x-request-id": sent.headers()["x-request-id"],
    },
    data: pdf,
  });
  expect(replay.status()).toBe(200);
  await page.reload();
  await expect(vault.locator("article")).toHaveCount(2);
  const path = await link.getAttribute("href");
  if (!path) throw Error("Missing download");
  // Only the local test process inspects object presence. All access checks below use unprivileged clients.
  if (url !== "http://127.0.0.1:54321" || !process.env.SUPABASE_SECRET_KEY)
    throw Error("Local storage fixture required");
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false },
  });
  const fileId = new URL(path, origin).searchParams.get("file");
  const { data: record, error } = await admin
    .from("documents")
    .select("home_id,asset_id,id")
    .eq("id", fileId)
    .single();
  if (error) throw error;
  const folder = record.home_id + "/" + record.asset_id;
  const object = folder + "/" + fileId;
  const bucket = admin.storage.from("vault");
  expect((await bucket.download(object)).error).toBeNull();
  const stranger = await owner("Other vault");
  expect(
    (await stranger.client.from("documents").select("id").eq("id", fileId))
      .data,
  ).toEqual([]);
  for (const client of [api(), stranger.client]) {
    const raw = client.storage.from("vault");
    expect((await raw.download(object)).data).toBeNull();
    expect((await raw.list(folder)).data ?? []).toEqual([]);
    expect(
      (
        await raw.upload(folder + "/" + crypto.randomUUID(), pdf, {
          contentType: "application/pdf",
        })
      ).error,
    ).toBeTruthy();
    expect(
      (await client.from("documents").insert({ asset_id: record.asset_id }))
        .error?.code,
    ).toBe("42501");
  }
  const service = page.getByRole("region", { name: "Service history" });
  await service.getByText("Log service or repair").click();
  await service.getByLabel("Work performed").fill("Check seal");
  await service.getByRole("combobox", { name: "Receipt" }).selectOption(fileId);
  await service.getByText("Save visit").click();
  await expect(service.getByText("Download receipt")).toBeVisible();
  expect(
    (
      await page.request.delete(path, {
        headers: { ...headers, origin: "https://other.example.test" },
      })
    ).status(),
  ).toBe(404);
  const response = await page.request.get(path);
  expect(response.headers()["content-disposition"]).toContain("attachment");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(await response.body()).toEqual(pdf);
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  const reads = () =>
    admin
      .from("vault_usage")
      .update({ used: 119, started_at: new Date().toISOString() })
      .eq("home_id", record.home_id)
      .eq("operation", "read")
      .select()
      .single();
  expect((await reads()).error).toBeNull();
  const pair = await Promise.all([
    page.request.get(path),
    page.request.get(path),
  ]);
  expect(pair.map((r) => r.status()).sort()).toEqual([200, 429]);
  expect(pair.find((r) => r.status() === 429)?.headers()["retry-after"]).toBe(
    "60",
  );
  expect(
    (
      await admin
        .from("vault_usage")
        .update({ started_at: "2020-01-01T00:00:00Z" })
        .eq("home_id", record.home_id)
        .eq("operation", "read")
    ).error,
  ).toBeNull();
  expect((await page.request.get(path)).status()).toBe(200);

  const second = await browser.newPage();
  try {
    expect((await second.request.get(path)).status()).toBe(404);
    await login(second);
    expect((await second.request.get(path)).status()).toBe(404);
    expect((await second.request.delete(path, { headers })).status()).toBe(404);
    expect(
      (await second.request.post(endpoint, { headers, data: pdf })).status(),
    ).toBe(404);
  } finally {
    await second.close();
  }
  const account = await admin
    .from("homes")
    .select("owner_id")
    .eq("id", record.home_id)
    .single();
  if (account.error) throw account.error;
  const scope = {
    actor: account.data.owner_id,
    h: record.home_id,
    a: record.asset_id,
  };
  for (const client of [api(), stranger.client]) {
    expect(
      (await client.rpc("begin_purge", { ...scope, expected: 1 })).error?.code,
    ).toBe("42501");
    expect((await client.rpc("finish_purge", scope)).error?.code).toBe("42501");
  }
  expect(
    (await admin.rpc("begin_purge", { ...scope, expected: 0 })).error?.code,
  ).toBe("42501");
  const attempts = await Promise.all(
    Array.from({ length: 4 }, () => upload(pdf)),
  );
  expect(attempts.map((r) => r.status()).sort()).toEqual([201, 201, 201, 409]);
  await page.reload();
  await expect(vault.locator("article")).toHaveCount(5);
  page.once("dialog", (d) => d.accept());
  await vault
    .locator("article")
    .filter({ hasText: "Warranty" })
    .getByText("Delete")
    .click();
  await expect(vault.locator("article")).toHaveCount(4);
  expect((await page.request.get(path)).status()).toBe(404);
  for (const href of await vault
    .locator("a")
    .evaluateAll((nodes) => nodes.map((a) => (a as HTMLAnchorElement).href))) {
    expect((await page.request.delete(href, { headers })).ok()).toBeTruthy();
  }
  await page.reload();
  await expect(vault.locator("article")).toHaveCount(0);
  await expect(service.getByText("Download receipt")).toHaveCount(0);
  await expect(service).toContainText("Check seal");
  expect((await bucket.list(folder)).data).toEqual([]);
  expect(
    (await admin.from("documents").select("id").eq("asset_id", record.asset_id))
      .data,
  ).toEqual([]);

  expect((await upload(pdf)).status()).toBe(201);
  await page.getByText("Archive item").click();
  await page.getByLabel("Archive reason").selectOption("donated");
  await page.getByText("Confirm archive").click();
  await page.getByText("Delete item permanently").click();
  const confirm = page.getByLabel("Type DELETE ITEM to confirm");
  await confirm.fill("wrong");
  await page.getByRole("button", { name: "Permanently delete item" }).click();
  await expect(
    page.getByText("Enter the confirmation exactly as shown."),
  ).toBeVisible();
  expect(
    (
      await admin.rpc("begin_purge", {
        ...scope,
        actor: stranger.home.owner_id,
        expected: 1,
      })
    ).error?.code,
  ).toBe("42501");
  expect(
    (await admin.rpc("begin_purge", { ...scope, expected: 0 })).error?.code,
  ).toBe("42501");
  const pending = await admin
    .rpc("reserve_document", {
      h: scope.h,
      a: scope.a,
      r: crypto.randomUUID(),
      k: "Invoice",
      m: "application/pdf",
      b: pdf.length,
      d: "0".repeat(64),
    })
    .single<{ id: string }>();
  if (pending.error) throw pending.error;
  const stale = folder + "/" + pending.data.id;
  expect(
    (await bucket.upload(stale, pdf, { contentType: "application/pdf" })).error,
  ).toBeNull();
  expect(
    (await admin.rpc("begin_purge", { ...scope, expected: 1 })).error?.code,
  ).toBe("P0001");
  expect((await recoverSlots(admin, scope.h, scope.a)).claimed).toBe(0);
  expect(
    (
      await admin
        .from("documents")
        .update({ changed_at: "2020-01-01T00:00:00Z" })
        .eq("id", pending.data.id)
    ).error,
  ).toBeNull();
  expect((await reconcileVault(admin, false, 10, scope.a)).claimed).toBe(0);
  expect((await bucket.list(folder)).data).toHaveLength(2);
  const runs = await Promise.all([
    reconcileVault(admin, true, 10, scope.a),
    reconcileVault(admin, true, 10, scope.a),
  ]);
  expect(runs[0].failed + runs[1].failed).toBe(0);
  expect(runs[0].claimed + runs[1].claimed).toBe(1);
  expect((await bucket.list(folder)).data).toHaveLength(1);
  // Simulate a lost response after claiming the item but before deleting the object.
  expect(
    (await admin.rpc("begin_purge", { ...scope, expected: 1 })).error,
  ).toBeNull();
  expect((await admin.rpc("finish_purge", scope)).error?.code).toBe("42501");
  expect((await upload(pdf)).ok()).toBe(false);
  await confirm.fill("DELETE ITEM");
  await page.getByRole("button", { name: "Permanently delete item" }).click();
  await expect(page.getByText("Item permanently deleted.")).toBeVisible();
  expect((await bucket.list(folder)).data).toEqual([]);
  for (const table of ["assets", "documents", "services", "lifecycle"]) {
    expect(
      (await admin.from(table).select("id").eq("home_id", scope.h)).data,
    ).toEqual([]);
  }
  await page.getByRole("navigation").getByText("Add", { exact: true }).click();
  await page.getByLabel("Item name").fill("Spare appliance");
  await page.getByRole("button", { name: "Save item" }).click();
  await page.getByText("Open passport").click();
  await expect(page.getByText("Upload file")).toBeVisible();
  const secondFolder = scope.h + "/" + page.url().split("/").pop();
  expect(
    (
      await page.request.post(page.url() + "/documents", {
        headers: { ...headers, "x-request-id": crypto.randomUUID() },
        data: pdf,
      })
    ).status(),
  ).toBe(201);
  expect((await bucket.list(secondFolder)).data).toHaveLength(1);
  await page.getByRole("navigation").getByText("More").click();
  await page.getByText("Delete account permanently").click();
  await page
    .getByLabel("Type DELETE ACCOUNT to confirm")
    .fill("DELETE ACCOUNT");
  await page
    .getByRole("button", { name: "Permanently delete account" })
    .click();
  await expect(
    page.getByText("Account and household permanently deleted."),
  ).toBeVisible();
  expect((await bucket.list(secondFolder)).data).toEqual([]);
  expect(
    (await admin.auth.admin.getUserById(scope.actor)).data.user,
  ).toBeNull();
  expect(
    (await admin.from("homes").select("id").eq("id", scope.h)).data,
  ).toEqual([]);
  expect((await stranger.client.from("homes").select("id")).data).toEqual([
    { id: stranger.home.id },
  ]);
});
