import { chromium } from "playwright-core";
import { preview } from "vite";
import sharp from "sharp";
import assert from "node:assert/strict";
const server = await preview({
  configFile: false,
  base: "/budget_manager/",
  preview: { host: "127.0.0.1", port: 4267, strictPort: true },
});
const browser = await chromium.launch({ channel: process.env.BROWSER || "msedge" });
const base = "http://127.0.0.1:4267/budget_manager/";
const page = await browser.newPage();
page.setDefaultTimeout(4000);
const errors = [];
page.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const click = (s) => page.locator(s).first().click();
const field = (name) => page.locator("dialog").getByLabel(name, { exact: false }).first();
const save = async () => {
  await click("dialog form .primary");
  await page.locator("dialog").waitFor({ state: "hidden" });
};
try {
  await page.goto(base);
  await page.waitForSelector(".amount");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 860 });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.waitForTimeout(100);
    for (const path of [
      "",
      "transactions",
      "comptes",
      "budget",
      "calendrier",
      "epargne",
      "dettes",
      "analyses",
      "couple",
      "parametres",
    ]) {
      await page.goto(base + "#/" + path);
      await page.waitForSelector(path === "epargne" ? ".voyage" : path ? ".pagehead" : ".amount");
      await page.waitForTimeout(45);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (extra > 0)
        errors.push([
          width,
          path,
          extra,
          await page.evaluate(() =>
            [...document.querySelectorAll("*")]
              .filter((el) => el.getBoundingClientRect().right > innerWidth + 1)
              .map((e) => e.className)
              .slice(0, 6),
          ),
        ]);
      if ([390, 1440].includes(width) && ["", "epargne", "budget"].includes(path)) {
        await sharp(await page.screenshot())
          .resize(Math.min(width, 800))
          .png()
          .toFile("node_modules/" + width + path + ".png");
      }
    }
    console.log("10 routes", width);
  }
  await page.goto(base + "#/parametres");
  await page.locator(".tags button").filter({ hasText: "Imprévus" }).click();
  await click('dialog button[title="Musique"]');
  await field("Sous-catégories").fill("Panne, Réparation");
  await save();
  await page.goto(base + "#/calendrier");
  await page.locator(".calendar button").first().click();
  await page.getByText("Ajouter un rappel").click();
  await field("Nom").fill("Rappel test");
  await save();
  await page.waitForSelector("text=Rappel test");
  await page.goto(base + "#/budget");
  await click(".pagehead .primary");
  await field("Catégorie").selectOption({ label: "Musique" });
  await field("Montant").fill("80");
  await save();
  await page.waitForSelector("text=Musique");
  await page.goto(base + "#/epargne");
  await click(".voyage .primary");
  await field("Nom").fill("Placement test");
  await field("Investissement").check();
  await field("Objectif (").fill("2000");
  await save();
  await page.waitForSelector("text=Placement test");
  await page.goto(base + "#/dettes");
  await click(".pagehead .primary");
  await field("Nom").fill("Prêt test");
  await field("Capital initial").fill("2500");
  await save();
  await page.waitForSelector("text=Prêt test");
  await page.goto(base + "#/");
  await click(".hero .primary");
  await field("Montant").fill("13,57");
  await field("Libellé").fill("Test musique");
  await save();
  await page.reload();
  await page.waitForSelector("text=Test musique");
  await click(".hero .outline");
  await field("Montant").fill("23,95");
  await field("Libellé").fill("Transfert test");
  await field("Affecter aussi").selectOption({ index: 1 });
  await save();
  await page.getByText("Transfert test", { exact: false }).first().click();
  await field("Montant").fill("25");
  await save();
  await page.getByText("Transfert test", { exact: false }).first().click();
  page.once("dialog", (dialog) => dialog.accept());
  await click("dialog .danger");
  await page.locator("dialog").waitFor({ state: "hidden" });
  assert.equal(await page.getByText("Transfert test").count(), 0);
  await click("footer button");
  await field("Nom").fill("Courant test");
  await field("Solde initial").fill("420");
  await save();
  await page.reload();
  await page.waitForSelector("text=Courant test");
  assert.equal(await page.getByText("Test musique").count(), 0);
  await page.goto(base + "#/parametres");
  const download = page.waitForEvent("download");
  await page.getByText("Exporter JSON", { exact: true }).click();
  const copy = await download;
  const accept = (dialog) => dialog.accept();
  page.on("dialog", accept);
  await page.locator("input[type=file]").setInputFiles(await copy.path());
  await page.waitForSelector(".amount");
  page.off("dialog", accept);
  await page.goto(base + "#/parametres");
  await page.locator("input[type=password]").first().fill("test-only-123");
  await page.locator("input[type=password]").last().fill("test-only-123");
  await page.getByText("Chiffrer mon espace", { exact: true }).click();
  await page.waitForSelector(".unlock");
  await page.reload();
  await page.locator(".unlock input").fill("test-only-123");
  await click(".unlock .primary");
  await page.waitForSelector(".pagehead");
  await page.context().setOffline(true);
  await page.goto(base + "#/epargne");
  await page.reload();
  await page.locator(".unlock input").fill("test-only-123");
  await click(".unlock .primary");
  await page.waitForSelector(".voyage img");
  await page.waitForFunction(() => document.querySelector(".voyage img")?.naturalWidth > 0);
  console.log("Persistance, séparation, verrouillage et mode hors connexion vérifiés");
  await page.context().setOffline(false);
  const fresh = await browser.newPage();
  const v1 = {
    accounts: [{ id: "one", name: "Ancien solde", bank: "", start: 123456, color: 0 }],
    tx: [],
    goals: [],
    debts: [],
    plans: [],
    currency: "EUR",
    custom: [],
  };
  await fresh.addInitScript((value) => {
    localStorage.setItem("fpMode", "own");
    localStorage.setItem("finpilot_v1_own", value);
  }, JSON.stringify(v1));
  await fresh.goto(base);
  await fresh.waitForSelector("text=Ancien solde", { timeout: 5000 });
  await fresh.reload();
  await fresh.waitForSelector("text=Ancien solde", { timeout: 5000 });
  assert.equal(await fresh.locator("text=Ancien solde").count(), 1);
  assert.equal(await fresh.evaluate(() => localStorage.getItem("finpilot_v1_own")), JSON.stringify(v1));
  await fresh.close();
  console.log("Migration v1 dans un profil vierge vérifiée");
  assert.deepEqual(errors, []);
} catch (e) {
  console.error(
    errors,
    await page
      .locator("body")
      .innerText()
      .then((s) => s.slice(-500)),
  );
  throw e;
} finally {
  await browser.close();
  server.httpServer.close();
}
