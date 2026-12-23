import { expect, test } from "./fixtures";
import { seedLibrary } from "./seed";

/** The library's titles, in order. Retries until they match (the list loads after the page). */
const expectTitles = (page: import("@playwright/test").Page, titles: string[]) =>
  expect(page.getByTestId("library-entry").getByRole("heading")).toHaveText(titles);

test("the library lists everything, newest first, with clear details", async ({
  page,
  context,
  baseURL,
}) => {
  await seedLibrary(context.request, baseURL!);
  await page.goto("/");
  // In the header on wider screens; inside the Account menu on phones.
  const headerLink = page.getByRole("navigation").getByRole("link", { name: "My library" });
  if (!(await headerLink.isVisible())) await page.getByRole("button", { name: "Account" }).click();
  await page
    .getByRole("link", { name: "My library", exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("My library");
  await expect(page.getByText("5 items")).toBeVisible();
  await expectTitles(page, [
    "The Café Under the Hill",
    "Ahab's Second Chance",
    "The Odyssey",
    "Mia and the Bell",
    "Alice's Adventures in Wonderland",
  ]);

  const cafe = page.getByRole("article", { name: "The Café Under the Hill" });
  await expect(cafe).toContainText("Adventure");
  await expect(cafe).toContainText("Alice in Wonderland");
  await expect(cafe).toContainText("2 pages so far · Updated Today");
  const odyssey = page.getByRole("article", { name: "The Odyssey" });
  await expect(odyssey).toContainText("As written");
  await expect(odyssey).toContainText("25% read · Updated 2 days ago");
  await expect(page.getByRole("article", { name: "Mia and the Bell" })).toContainText(
    "Finished · 1 page",
  );
});

test("search, filters and sort narrow the list and stay in the URL", async ({
  page,
  context,
  baseURL,
}) => {
  await seedLibrary(context.request, baseURL!);
  await page.goto("/library");
  await expect(page.getByText("5 items")).toBeVisible();

  await page.getByLabel("Search").fill("cafe");
  await expect(page.getByText("1 of 5 items")).toBeVisible();
  await expectTitles(page, ["The Café Under the Hill"]);
  await expect(page).toHaveURL(/q=cafe/);
  await page.getByLabel("Search").fill("");

  await page.getByText("Adventures", { exact: true }).click();
  await expectTitles(page, ["The Café Under the Hill", "Ahab's Second Chance"]);
  await page.getByLabel("Book", { exact: true }).selectOption("moby-dick");
  await expectTitles(page, ["Ahab's Second Chance"]);
  await expect(page).toHaveURL(/book=moby-dick/);
  await expect(page).toHaveURL(/mode=adventure/);

  // Filters survive a reload.
  await page.reload();
  await expectTitles(page, ["Ahab's Second Chance"]);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("5 items")).toBeVisible();

  await page.getByLabel("Sort by").selectOption("title");
  await expect(page.getByTestId("library-entry").getByRole("heading").first()).toHaveText(
    "Ahab's Second Chance",
  );
  await page.getByLabel("Sort by").selectOption("book");
  await expectTitles(page, [
    "The Café Under the Hill",
    "Alice's Adventures in Wonderland",
    "Ahab's Second Chance",
    "The Odyssey",
    "Mia and the Bell",
  ]);

  await page.getByLabel("Search").fill("dracula");
  await expect(page.getByText("Nothing matches.")).toBeVisible();
});

test("rename, delete and resume from the library", async ({ page, context, baseURL }) => {
  await seedLibrary(context.request, baseURL!);
  await page.goto("/library");
  /** Opens a card's ⋯ menu and picks an item. */
  const fromMenu = async (title: string, item: string) => {
    const card = page.getByRole("article", { name: title });
    await card.getByRole("button", { name: `More options for ${title}` }).click();
    await card.getByRole("button", { name: item, exact: true }).click();
  };

  // The ⋯ menu: books read as written can only be removed; Escape closes it.
  const aliceMenu = page.getByRole("button", {
    name: "More options for Alice's Adventures in Wonderland",
  });
  await aliceMenu.click();
  await expect(aliceMenu).toHaveAttribute("aria-expanded", "true");
  const aliceCard = page.getByRole("article", { name: "Alice's Adventures in Wonderland" });
  await expect(aliceCard.getByRole("button", { name: "Remove", exact: true })).toBeVisible();
  await expect(aliceCard.getByRole("button", { name: "Rename", exact: true })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(aliceCard.getByRole("button", { name: "Remove", exact: true })).toHaveCount(0);
  await expect(aliceMenu).toBeFocused();

  await fromMenu("Mia and the Bell", "Rename");
  await page.getByLabel("New title").fill("The Bell at Midnight");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("article", { name: "The Bell at Midnight" })).toBeVisible();

  // Deleting asks first; "Keep it" changes nothing.
  await fromMenu("Ahab's Second Chance", "Delete");
  await page.getByRole("button", { name: "Keep it" }).click();
  await expect(page.getByRole("article", { name: "Ahab's Second Chance" })).toBeVisible();
  await fromMenu("Ahab's Second Chance", "Delete");
  await expect(page.getByRole("button", { name: "Delete", exact: true })).toBeFocused();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByRole("article", { name: "Ahab's Second Chance" })).toHaveCount(0);

  // Books read as written can be removed too (their place is forgotten).
  await fromMenu("Alice's Adventures in Wonderland", "Remove");
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.getByText("3 items")).toBeVisible();

  // The changes are saved to the account.
  await page.reload();
  await expect(page.getByText("3 items")).toBeVisible();
  await expect(page.getByRole("article", { name: "The Bell at Midnight" })).toBeVisible();

  await page.getByRole("link", { name: "Resume The Café Under the Hill" }).click();
  await expect(page).toHaveURL(/\/story\/11111111-aaaa-4aaa-8aaa-000000000001$/);
  await expect(page.getByText("It went on.")).toBeVisible();
});

test("an empty library points the reader to books and Create Your Own", async ({ page }) => {
  await page.goto("/library");
  await expect(page.getByText("Nothing here yet")).toBeVisible();
  await expect(page.getByRole("link", { name: "Pick a book" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Create a story" })).toBeVisible();
});

test("the home page offers the most recent item to jump back into", async ({
  page,
  context,
  baseURL,
}) => {
  await seedLibrary(context.request, baseURL!);
  await page.goto("/");
  const card = page.getByRole("region", { name: "Continue reading" });
  // Only the single most recent item, across books and stories.
  await expect(card).toContainText("The Café Under the Hill");
  await expect(card).toContainText("2 pages so far · Updated Today");
  await expect(card).not.toContainText("Ahab's Second Chance");
  // The whole card is one link back in (everything else is in My library): clicking anywhere
  // on it, even the title, resumes the story.
  await expect(card.getByRole("link")).toHaveCount(1);
  await expect(card.getByRole("link")).toHaveAccessibleName(
    "Jump back in to The Café Under the Hill",
  );
  await card.getByText("The Café Under the Hill").click();
  await expect(page).toHaveURL(/\/story\/11111111-aaaa-4aaa-8aaa-000000000001$/);
});
