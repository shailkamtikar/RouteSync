/* Takes the README screenshots with a headless browser.
 *
 * Needs the API (8010) and website (3000) running, the Maharashtra network seeded and the fleet
 * simulator moving the buses. Use the wrapper that finds the ids:
 *   apps/api/.venv/Scripts/python scripts/capture_screenshots.py
 */
const path = require("path");
const fs = require("fs");
const root = path.resolve(__dirname, "..");
const web = path.join(root, "apps", "web");
const { chromium } = require(path.join(web, "node_modules", "@playwright", "test"));
const dotenv = require(path.join(web, "node_modules", "dotenv"));
dotenv.config({ path: path.join(root, "apps", "api", ".env"), quiet: true });

const ids = JSON.parse(fs.readFileSync(process.argv[2], "utf-8"));
const out = path.join(root, "docs", "screenshots");
fs.mkdirSync(out, { recursive: true });
const base = "http://localhost:3000";

async function signIn(page) {
  await page.goto(`${base}/login`);
  await page.getByLabel("Email").fill("owner1@routesync.test");
  await page.getByLabel("Password", { exact: true }).fill(process.env.SEED_USER_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/dashboard/, { timeout: 90000 });
}

async function shot(page, name, url, wait = 6000, action) {
  if (url) await page.goto(url);
  await page.waitForTimeout(wait);
  if (action) await action();
  await page.screenshot({ path: path.join(out, `${name}.png`) });
  console.log("saved", name);
}

(async () => {
  const browser = await chromium.launch();

  const signedOut = await browser.newContext({ viewport: { width: 1360, height: 820 } });
  const guest = await signedOut.newPage();
  await shot(guest, "01-landing", `${base}/`, 2500);
  await shot(guest, "02-login", `${base}/login`, 1500);

  const desktop = await browser.newContext({ viewport: { width: 1360, height: 860 }, deviceScaleFactor: 1 });
  const page = await desktop.newPage();
  await signIn(page);
  await shot(page, "03-overview", `${base}/dashboard`, 9000);
  await shot(page, "04-services", `${base}/dashboard/services`, 4000);
  await shot(page, "05-service-routes", `${base}/dashboard/services/${ids.service}`, 7000);
  await shot(page, "06-journeys", `${base}/dashboard/journeys`, 4000);
  await shot(page, "07-journey-plan", `${base}/dashboard/journeys/${ids.ready}`, 6000, async () => {
    await page.evaluate(() => window.scrollTo(0, 430));
    await page.waitForTimeout(800);
  });
  await shot(page, "08-bookings", `${base}/dashboard/journeys/${ids.ready}`, 4000, async () => {
    await page.getByRole("tab", { name: /Bookings/ }).click();
    await page.waitForTimeout(2500);
  });
  await shot(page, "09-monitor", `${base}/dashboard/journeys/${ids.in_progress}/monitor`, 8000);
  await shot(page, "10-buses", `${base}/dashboard/buses`, 4000);
  await shot(page, "11-new-service", `${base}/dashboard/services`, 3000, async () => {
    await page.getByRole("button", { name: "New service" }).click();
    const dialog = page.getByRole("dialog");
    for (const [label, query, pick] of [
      ["Origin", "Pun", "Pune"],
      ["Destination", "Nand", "Nanded"],
    ]) {
      const box = dialog.getByRole("combobox", { name: label, exact: true });
      await box.click();
      await box.fill(query);
      await dialog.getByRole("option", { name: new RegExp(`^${pick}`) }).first().click();
    }
    await page.waitForTimeout(600);
  });

  await page.goto(`${base}/dashboard`);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await shot(page, "12-overview-dark", null, 9000);
  await page.getByRole("button", { name: "Switch to light theme" }).click();

  const publicDesktop = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const pub = await publicDesktop.newPage();
  await shot(pub, "13-passenger-desktop", `${base}/track/${ids.token}`, 9000);

  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobile = await phone.newPage();
  await shot(mobile, "14-passenger-mobile", `${base}/track/${ids.token}`, 9000);
  await shot(mobile, "15-passenger-mobile-stops", null, 500, async () => {
    await mobile.evaluate(() => window.scrollTo(0, 520));
    await mobile.waitForTimeout(600);
  });

  await browser.close();
})();
