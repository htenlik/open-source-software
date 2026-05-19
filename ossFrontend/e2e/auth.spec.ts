import { expect, test } from "@playwright/test";

test("logged out users see the authentication screen", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();
  await expect(page.getByRole("button", { name: /log in/i })).toBeVisible();
});

test("register, logout, and login flow works", async ({ page }) => {
  const unique = Date.now();
  const email = `e2e-${unique}@example.com`;
  const password = "secret123";
  const name = `E2E User ${unique}`;

  await page.goto("/");
  await page.getByRole("tab", { name: "Register" }).click();
  await page.getByLabel("Full Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm Password").fill(password);
  await page.getByRole("button", { name: /create account/i }).click();

  await expect(page.getByText("Evaluate Projects")).toBeVisible();
  await expect(page.getByRole("button", { name: new RegExp(name) })).toBeVisible();

  await page.getByRole("button", { name: new RegExp(name) }).click();
  await page.getByRole("menuitem", { name: /logout/i }).click();
  await expect(page.getByRole("heading", { name: "Welcome" })).toBeVisible();

  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /log in/i }).click();

  await expect(page.getByText("Evaluate Projects")).toBeVisible();
});

test("custom visual model is saved to the backend and survives reload", async ({ page }) => {
  const unique = Date.now();
  const email = `model-${unique}@example.com`;
  const password = "secret123";
  const name = `Model Demo User ${unique}`;
  const modelName = `Instructor Demo Model ${unique}`;

  await page.goto("/");
  await page.getByRole("tab", { name: "Register" }).click();
  await page.getByLabel("Full Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm Password").fill(password);
  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page.getByText("Evaluate Projects")).toBeVisible();

  await page.getByRole("button", { name: /create model/i }).click();
  await page.getByLabel("Model Name *").fill(modelName);
  await page.getByLabel("Description *").fill("Persistent quality model created during E2E.");
  await page.getByRole("button", { name: /add custom/i }).click();
  await page.getByPlaceholder("e.g., Maintainability").fill("Maintainability");
  await page.getByRole("button", { name: /^add$/i }).click();
  await page.getByPlaceholder("e.g., Analyzability").fill("Analyzability");
  await page.getByRole("button", { name: /save model/i }).click();

  await expect(page.getByText(modelName)).toBeVisible();
  await expect(page.getByText("Maintainability")).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: /my models/i }).click();
  await expect(page.getByText(modelName)).toBeVisible();
  await expect(page.getByText("Maintainability")).toBeVisible();
});
