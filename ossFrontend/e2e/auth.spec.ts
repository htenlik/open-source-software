import { expect, test } from "@playwright/test";

async function registerUser(
  page: import("@playwright/test").Page,
  {
    name,
    email,
    password,
    role,
  }: { name: string; email: string; password: string; role?: "User" | "Expert" | "Admin" }
) {
  await page.goto("/");
  await page.getByRole("tab", { name: "Register" }).click();
  await page.getByLabel("Full Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByLabel("Confirm Password").fill(password);

  if (role && role !== "User") {
    await page.getByRole("combobox").click();
    const optionName = role === "Expert" ? "Expert User" : "Administrator";
    await page.getByRole("option", { name: optionName, exact: true }).click();
  }

  await page.getByRole("button", { name: /create account/i }).click();
  await expect(page.getByRole("button", { name: new RegExp(name) })).toBeVisible();
}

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

  await registerUser(page, { name, email, password });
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

  await registerUser(page, { name, email, password });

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

test("custom visual model can be edited and deleted from My Models", async ({ page }) => {
  const unique = Date.now();
  const email = `edit-${unique}@example.com`;
  const password = "secret123";
  const name = `Edit Demo User ${unique}`;
  const modelName = `Editable Model ${unique}`;
  const updatedModelName = `Edited Model ${unique}`;

  await registerUser(page, { name, email, password });

  await page.getByRole("button", { name: /create model/i }).click();
  await page.getByLabel("Model Name *").fill(modelName);
  await page.getByLabel("Description *").fill("Model that will be edited and deleted.");
  await page.getByRole("button", { name: /add custom/i }).click();
  await page.getByPlaceholder("e.g., Maintainability").fill("Security");
  await page.getByRole("button", { name: /^add$/i }).click();
  await page.getByPlaceholder("e.g., Analyzability").fill("Vulnerability Management");
  await page.getByRole("button", { name: /save model/i }).click();

  await page.getByRole("button", { name: /my models/i }).click();
  const modelCard = page.locator("div,article,section").filter({ hasText: modelName }).first();
  await expect(modelCard).toBeVisible();

  await modelCard.getByRole("button", { name: /^edit$/i }).click();
  await page.getByLabel("Model Name *").fill(updatedModelName);
  await page.getByLabel("Description *").fill("Model updated during Playwright coverage.");
  await page.getByRole("button", { name: /save model/i }).click();

  await expect(page.getByText(updatedModelName)).toBeVisible();
  await expect(page.getByText("Model updated successfully!")).toBeVisible();

  const updatedCard = page.locator("div,article,section").filter({ hasText: updatedModelName }).first();
  await updatedCard.getByRole("button", { name: /^delete$/i }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: /^delete$/i }).click();

  await expect(page.getByText("Model deleted successfully!")).toBeVisible();
  await expect(page.getByText(updatedModelName)).toHaveCount(0);
});

test("expert users can parse DSL, preview it, and save the model", async ({ page }) => {
  const unique = Date.now();
  const email = `dsl-${unique}@example.com`;
  const password = "secret123";
  const name = `DSL Demo User ${unique}`;
  const modelName = `DslDemo${unique}`;
  const dsl = `model ${modelName} {
  version: "1.0"
  description: "DSL model for Playwright"

  characteristic Maintainability (weight: 1.0) {
    description: "Quality characteristic from DSL"
    measure Testability (weight: 0.8)
  }
}`;

  await registerUser(page, { name, email, password, role: "Expert" });

  await page.getByRole("button", { name: /create model/i }).click();
  await page.getByRole("tab", { name: /dsl editor/i }).click();
  await page.getByPlaceholder("Enter DSL code...").fill(dsl);
  await page.getByRole("button", { name: /parse & preview/i }).click();

  await expect(page.getByText("DSL parsed successfully!")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Model Preview" })).toBeVisible();
  await expect(page.getByRole("heading", { name: modelName })).toBeVisible();

  await page.getByRole("button", { name: /save model/i }).click();
  await expect(page.getByText("Model created successfully!")).toBeVisible();
  await expect(page.getByRole("heading", { name: "My Models" })).toBeVisible();
  await expect(page.getByText(modelName)).toBeVisible();
});
