import { expect, type Page } from "@playwright/test";

import { dayNumber, londonDate } from "../lib/puzzle";

export const today = () => dayNumber(londonDate(new Date()));

/** Types a name into the box and picks it from the suggestions. */
export async function name(page: Page, id: string) {
  const bare = id.replace(/ \(.*/, "");
  const box = page.getByRole("combobox");
  await box.fill(bare);
  const hint = id.slice(bare.length).replaceAll(/[()]/g, "").trim();
  await page
    .getByRole("option", { name: hint ? `${bare} ${hint}` : bare, exact: true })
    .first()
    .click();
  // The box again, or whatever follows once there's no more to name
  await expect(box.or(page.getByRole("button", { name: /^(Share|Next)$/ })).first()).toBeVisible();
}
