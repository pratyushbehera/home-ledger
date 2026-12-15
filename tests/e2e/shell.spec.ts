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
    if (name === "Items") {
      await page.getByRole("searchbox").fill("missing");
      await page.getByText("Clear search").click();
      await expect(page.getByRole("listitem")).toHaveCount(3);
    }
  }
  await expect(page.getByText("Overdue · 12 Dec")).toBeVisible();
});
