import { test, expect } from "@playwright/test";
test("Protected routes and finance workflow", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = (name, root = page) =>
    root.getByRole("button", { name, exact: true });
  const click = (name) => button(name).first().click();
  const nav = (name) =>
    page.getByRole("link", { name, exact: true }).first().click();
  const field = (name) => page.locator('[name="' + name + '"]');
  const modal = page.getByRole("dialog");
  const save = async (name) => {
    await button(name, modal).click();
    await expect(modal).toBeHidden();
  };
  const text = async (value) =>
    expect(page.locator("main")).toContainText(value);
  async function size(width) {
    await page.setViewportSize({ width, height: 850 });
    await page.waitForTimeout(250);
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  for (const route of [
    "dashboard",
    "transactions",
    "categories",
    "budgets",
    "analytics",
    "reports",
    "profile",
  ]) {
    await page.goto("/" + route);
    await expect(page).toHaveURL(/login$/);
  }
  await size(390);
  await nav("Create account");
  await field("name").fill("Demo User");
  const email = Date.now() + "@example.com";
  await field("email").fill(email);
  await field("password").fill("BrowserTest123");
  await click("Create account");
  await text("No transactions");
  await size(390);
  await size(1366);
  await nav("Categories");
  await click("Add category");
  await field("name").fill("Dining");
  await save("Add category");
  await click("Edit");
  await field("name").fill("Food");
  await save("Save changes");
  await text("Food");
  await nav("Dashboard");
  await click("Add transaction");
  await field("category_id").selectOption({ label: "Food" });
  await field("amount").fill("125.50");
  await field("description").fill("Lunch");
  await save("Add transaction");
  await text("Lunch");
  await click("Add transaction");
  await field("type").selectOption("income");
  await field("newName").fill("Salary");
  await field("amount").fill("1000");
  await save("Add transaction");
  await text("₹874.50");
  await size(390);
  await size(820);
  await size(1366);
  await nav("Transactions");
  await button(
    "Edit",
    page.getByRole("row").filter({ hasText: "Lunch" }),
  ).click();
  await field("amount").fill("150.25");
  await save("Save changes");
  await text("150.25");
  await page.getByPlaceholder("Description").fill("Lunch");
  await expect(page.locator("tbody tr")).toHaveCount(1);
  await size(390);
  await size(1366);
  await nav("Budgets");
  await click("Add budget");
  await field("category_id").selectOption({ label: "Food" });
  await field("limit").fill("100");
  await save("Add budget");
  await text("50.25 overspent");
  await click("Edit");
  await field("limit").fill("200");
  await save("Save changes");
  await text("49.75 left");
  await nav("Analytics");
  await text("150.25");
  await text("849.75");
  await text("1,000.00");
  await expect(page.locator(".recharts-bar-rectangle")).toHaveCount(2);
  await nav("Reports");
  await text("849.75");
  for (const period of ["weekly", "custom"]) {
    await page.getByLabel("Period").selectOption(period);
    await text("Lunch");
  }
  await nav("Categories");
  await click("Delete");
  await button("Delete", modal).click();
  await expect(modal.getByRole("alert")).toContainText("conflict");
  await click("Cancel");
  for (const [route, count] of [
    ["Budgets", 1],
    ["Transactions", 2],
    ["Categories", 2],
  ]) {
    await nav(route);
    for (let i = 0; i < count; i++) {
      await click("Delete");
      await save("Delete");
    }
    await expect(button("Delete")).toHaveCount(0);
  }
  await nav("Profile");
  await field("fullName").fill("New Name");
  await click("Save changes");
  await text("Profile updated");
  await click("Log out");
  await field("email").fill(email);
  await field("password").fill("invalid1");
  await click("Sign in");
  await expect(page.getByRole("alert")).toContainText("Invalid credentials");
  await field("password").fill("BrowserTest123");
  await click("Sign in");
  await text("No transactions");
  await expect(page.locator("header")).toContainText("New Name");
  await page.route("**/api/budgets*", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.abort();
  });
  await nav("Budgets");
  await text("Loading");
  await text("Connection failed");
  await page.unroute("**/api/budgets*");
  await click("Retry");
  await text("No budgets");
  await size(390);
  await click("Toggle menu");
  await nav("Dashboard");
  await text("No transactions");
  await page.route("**/api/reports/summary*", (route) =>
    route.fulfill({
      status: 401,
      json: { error: { message: "Token expired" } },
    }),
  );
  await click("Toggle menu");
  await nav("Reports");
  await expect(page.getByRole("alert")).toContainText("session expired");
  await field("email").fill(email);
  await field("password").fill("BrowserTest123");
  await click("Sign in");
  await text("No transactions");
  await page.reload();
  await expect(page).toHaveURL(/login$/);
  expect(errors).toEqual([]);
});
