import { test, expect } from "@playwright/test";
import axe from "axe-core";

test("navigate the sample home and recover from an empty search", async ({
  page,
}) => {
  await page.goto("/");
  await page.addScriptTag({ content: axe.source });
  for (const name of ["Today", "Items", "Service"]) {
    const button = page.getByRole("navigation").getByRole("button", { name });
    await button.click();
    await expect(button).toHaveAttribute("aria-current", "page");
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const issues = await page.evaluate(async () =>
      (
        await (window as unknown as Window & { axe: typeof axe }).axe.run()
      ).violations.map((v) => v.id),
    );
    expect(issues).toEqual([]);
    if (name === "Today") {
      await expect(
        page.getByRole("region", { name: "Household spending" }),
      ).toContainText("77,040.00");
      await page
        .getByRole("link", { name: "Passport for Air conditioner" })
        .click();
      await expect(page.getByText("Air conditioner passport")).toBeVisible();
      await page.locator("#cooling summary").click();
      await expect(page.locator("#cooling details")).toContainText("42,990.00");
      await page.getByRole("link", { name: "Back to top" }).click();
    }
    if (name === "Items") {
      await page.getByRole("searchbox").fill("missing");
      await page.getByText("Clear search").click();
      await expect(page.getByRole("listitem")).toHaveCount(3);
    }
  }
  await expect(page.getByText("Overdue · 12 Dec")).toBeVisible();
});
