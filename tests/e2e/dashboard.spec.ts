import { expect, test } from "./fixtures";

test("dashboard shows the four books and Create Your Own", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pick a book");
  for (const id of ["alice", "odyssey", "wizard-of-oz", "sherlock"]) {
    await expect(page.getByTestId(`book-card-${id}`)).toBeVisible();
  }
  await expect(page.getByTestId("create-card")).toBeVisible();
  // No saved progress yet → no Continue row.
  await expect(page.getByRole("heading", { name: "Continue reading" })).toHaveCount(0);
});

test("the headline and intro each fit on one line on desktop", async ({ page, viewport }) => {
  test.skip(!viewport || viewport.width < 1024, "desktop only: they wrap on smaller screens");
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const heading = page.getByRole("heading", { level: 1 });
  const intro = page.getByText("Read a classic just as the author wrote it");
  for (const text of [heading, intro]) {
    const lines = await text.evaluate((el) =>
      Math.round(el.clientHeight / parseFloat(getComputedStyle(el).lineHeight)),
    );
    expect(lines).toBe(1);
  }
});

test("saved progress appears in Continue reading", async ({ page, context, baseURL }) => {
  // Progress is saved to the account, so seed it through the API.
  const res = await context.request.put(`${baseURL}/api/me/books/odyssey`, {
    data: {
      bookId: "odyssey",
      mode: "canon",
      position: "c001p004",
      fraction: 0.3,
      wordsRead: 500,
      updatedAt: Date.now(),
    },
  });
  expect(res.status()).toBe(204);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Continue reading" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "The Odyssey progress" })).toBeVisible();
});

test("choosing a book offers both reading modes", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("book-card-wizard-of-oz").click();
  await expect(page).toHaveURL(/\/book\/wizard-of-oz$/);
  await expect(page.getByTestId("mode-canon")).toHaveAttribute(
    "href",
    "/read/wizard-of-oz?mode=canon",
  );
  await expect(page.getByTestId("mode-adventure")).toContainText("written by AI");
  await expect(page.getByTestId("mode-canon")).not.toContainText("AI");
  await expect(page.getByTestId("mode-adventure")).toHaveAttribute(
    "href",
    "/read/wizard-of-oz?mode=adventure",
  );
});

test("the footer links to the terms and has no group code option", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByText(/group code/i)).toHaveCount(0);
  await footer.getByRole("link", { name: "Terms and conditions" }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Terms and conditions");
});

test("start a new story: four books, a link to all books, and Create your own", async ({
  page,
}) => {
  await page.goto("/");
  const start = page.getByRole("region", { name: "Start a new story" });
  await expect(start.getByRole("listitem")).toHaveCount(4);
  await expect(page.getByTestId("create-card")).toContainText("Create your own story");
  await expect(page.getByTestId("create-card")).toContainText("AI writes the pages");

  await start.getByRole("link", { name: "View all books" }).click();
  await expect(page).toHaveURL(/\/books$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("All books");
  for (const id of [
    "alice",
    "odyssey",
    "moby-dick",
    "sherlock",
    "treasure-island",
    "wizard-of-oz",
  ]) {
    await expect(page.getByTestId(`book-row-${id}`)).toBeVisible();
  }
  await page.getByTestId("book-row-sherlock").click();
  await expect(page).toHaveURL(/\/book\/sherlock$/);
});

test("the Account menu opens, shows the email, and closes with Escape", async ({
  page,
  account,
}) => {
  await page.goto("/");
  const button = page.getByRole("button", { name: "Account" });
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText(account.email)).toHaveCount(0);

  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(account.email)).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByText(account.email)).toHaveCount(0);
  await expect(button).toBeFocused();

  // A click elsewhere closes it too.
  await button.click();
  // (the left edge: on a phone the open menu covers the middle of the page)
  await page.locator("main").click({ position: { x: 4, y: 4 } });
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
});
