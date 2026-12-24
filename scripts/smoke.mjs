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
async function checkFonts() {
  const fonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(document.fonts)
      .filter((font) => font.status === "loaded")
      .map((font) => font.family.replaceAll('"', ""));
  });
  assert.ok(fonts.includes("Satoshi") && fonts.includes("Clash Display"), fonts.join(", "));
}
const click = (s) => page.locator(s).first().click();
const field = (name) => page.locator("dialog").getByLabel(name, { exact: false }).first();
const save = async () => {
  await click("dialog form .primary");
  await page.locator("dialog").waitFor({ state: "hidden" });
};
try {
  await page.goto(base);
  await page.waitForSelector(".amount");
  await checkFonts();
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
      "guide",
      "initialisation",
    ]) {
      await page.goto(base + "#/" + path);
      await page.waitForSelector(
        ["guide", "initialisation"].includes(path)
          ? ".planner"
          : path === "epargne"
            ? ".voyage"
            : path
              ? ".pagehead"
              : ".amount",
      );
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
      if ([390, 1440].includes(width) && ["", "epargne", "budget", "guide"].includes(path)) {
        await sharp(await page.screenshot())
          .resize(Math.min(width, 800))
          .png()
          .toFile("node_modules/" + width + path + ".png");
      }
    }
    console.log("12 routes", width);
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
  await field("Dépense ou catégorie").selectOption(
    await page.locator("dialog option").filter({ hasText: "Musique —" }).first().getAttribute("value"),
  );
  await field("Montant").fill("13,57");
  await click("dialog details summary");
  await field("Libellé").fill("Test musique");
  await save();
  await page.reload();
  await page.waitForSelector("text=Test musique");
  const beforeTransfer = await page.locator(".hero .amount").innerText();
  assert.equal(await page.getByText("Livret A", { exact: false }).count(), 0);
  await click(".hero .outline");
  await field("Montant").fill("23,95");
  await click("dialog details summary");
  await field("Libellé").fill("Transfert test");
  await field("Affecter aussi").selectOption({ index: 1 });
  await save();
  assert.equal(await page.getByText("Transfert test").count(), 0);
  assert.notEqual(await page.locator(".hero .amount").innerText(), beforeTransfer);
  await page.goto(base + "#/transactions");
  await page.getByText("Transfert test", { exact: false }).first().click();
  await field("Montant").fill("25");
  await save();
  await page.getByText("Transfert test", { exact: false }).first().click();
  page.once("dialog", (dialog) => dialog.accept());
  await click("dialog .danger");
  await page.locator("dialog").waitFor({ state: "hidden" });
  assert.equal(await page.getByText("Transfert test").count(), 0);
  await page.goto(base + "#/");
  const demoAmount = await page.locator(".hero .amount").innerText();
  assert.equal(demoAmount, beforeTransfer);
  await click(".welcome .learn");
  const forward = () => click(".planner .primary");
  await page.locator(".practice-name input").fill("Test fictif");
  const addDemoAccount = async () => {
    await click(".add-account button");
    await forward();
  };
  await addDemoAccount();
  await addDemoAccount();
  assert.equal(await page.locator(".planner .account").count(), 2);
  assert.equal(await page.locator(".add-account").count(), 0);
  await click(".account .modify");
  await page.locator(".sample-account input").first().fill("Courant fictif");
  await forward();
  await page.waitForSelector("text=Courant fictif");
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator(".account .remove").last().click();
  assert.equal(await page.locator(".planner .account").count(), 1);
  await addDemoAccount();
  await forward();
  assert.ok(
    (await page.locator(".planner .choice option").allTextContents()).includes("Salaire · Test fictif"),
  );
  for (const title of [
    "revenus fixes",
    "revenus variables",
    "dépenses fixes",
    "dépenses variables",
    "épargne",
  ]) {
    assert.ok((await page.locator(".planner h2").innerText()).includes(title));
    if (title === "revenus variables") {
      const none = page.getByLabel("Aucune pour le moment");
      await none.check();
      assert.equal(await page.locator(".planner fieldset").count(), 0);
      assert.match(await page.locator(".planner .net").innerText(), /700/);
      await none.uncheck();
      assert.equal(await page.locator(".line-amount").inputValue(), "150");
      await none.check();
    }
    await forward();
  }
  if (await page.locator(".bridge").count()) {
    assert.equal(await page.locator(".bridge").count(), 4);
    await forward();
  }
  assert.equal(await page.locator(".review").count(), 4);
  await click(".no-income-review");
  assert.equal(await page.locator(".planner .no-income input").isChecked(), true);
  await page.locator(".planner .no-income input").uncheck();
  for (let n = 0; n < 4; n++) await forward();
  if (await page.locator(".bridge").count()) await forward();
  assert.equal(await page.locator(".review").count(), 5);
  assert.ok(await page.locator(".finish-preparation .start-personal").isVisible());
  await forward();
  await page.waitForSelector(".practice");
  const advance = () => click(".practice form .primary");
  await advance();
  await advance();
  await advance();
  assert.match(await page.locator(".bank-total").innerText(), /500/);
  await click(".practice input[type=checkbox]");
  assert.match(await page.locator(".bank-total").innerText(), /480/);
  await advance();
  assert.match(await page.locator(".bank-total").innerText(), /380/);
  assert.match(await page.locator(".sample").innerText(), /380/);
  await click(".tabs button:last-child");
  await page.getByRole("searchbox").fill("salaire");
  await page.getByText("Mon salaire arrive le 28.", { exact: false }).first().click();
  await page.getByRole("searchbox").fill("epargne");
  assert.ok((await page.locator(".answers details").count()) > 0);
  await click(".tabs button:nth-child(2)");
  await page.waitForSelector("text=Fais le point sur ton mois");
  await click(".practice .start-personal");
  await page.waitForSelector("dialog .setup");
  assert.equal(new URL(page.url()).hash, "#/");
  assert.equal(await page.locator(".guide").count(), 0);
  await click("dialog .setup .primary");
  assert.equal(await page.locator("dialog .setup input:invalid").count(), 2);

  await field("Nom d’utilisateur").fill("Annulé");
  await field("Nom du compte").fill("Essai annulé");
  await field("Solde initial").fill("-50");
  await click("dialog .setup .primary");
  await page.getByRole("button", { name: "Retour", exact: true }).click();
  assert.equal(await field("Solde initial").inputValue(), "-50");
  await page.getByRole("button", { name: "Annuler", exact: true }).click();
  await page.reload();
  await page.waitForSelector(".welcome");
  assert.equal(await page.getByText("Essai annulé").count(), 0);
  await click("footer button:first-of-type");
  await page.waitForSelector(".welcome .personal");
  assert.equal(await page.locator(".hero .amount").innerText(), demoAmount);
  await click(".welcome .learn");
  await click(".tabs button:last-child");
  await click(".guide .foot .outline");
  assert.equal(await field("Nom d’utilisateur").inputValue(), "");
  await field("Nom d’utilisateur").fill("  Anaïs  ");
  await field("Nom du compte").fill("Courant test");
  await field("Solde initial").fill("420");
  await click("dialog .setup .primary");
  await click("dialog .setup .primary");
  await page.locator("dialog input[type=radio]").first().check();
  await save();
  await page.waitForSelector(".welcome .setup-now");
  assert.equal(new URL(page.url()).hash, "#/");
  assert.equal(await page.locator(".manual,.planner").count(), 0);
  assert.equal(await page.locator(".greeting").innerText(), "Bonjour Anaïs !");
  assert.match(await page.locator(".hero .amount").innerText(), /420/);
  await click(".welcome .revisit");
  await page.waitForSelector(".welcome .personal");
  assert.equal(await page.locator(".hero .amount").innerText(), demoAmount);
  await click(".welcome .learn");
  await click(".skip-guide");
  await page.waitForSelector(".welcome .setup-now");
  assert.match(await page.locator(".hero .amount").innerText(), /420/);
  assert.equal(await page.locator("dialog[open]").count(), 0);
  await click(".welcome .setup-now");
  await page.waitForSelector(".init .planner");
  assert.match(await page.locator(".planner .holder").innerText(), /Anaïs/);
  assert.equal(await page.locator(".space-name").innerText(), "Anaïs");
  await page.setViewportSize({ width: 375, height: 720 });
  await click(".planner .add-account button");
  assert.equal(await page.locator("dialog").getByLabel("Nom d’utilisateur").count(), 0);
  await field("Nom").fill("Provisoire");
  await field("Solde initial").fill("0");
  await click("dialog .setup .primary");
  await page.locator("dialog input[type=radio]").last().check();
  await save();
  await page.locator(".account").filter({ hasText: "Provisoire" }).locator(".modify").click();
  await field("Nom").fill("À retirer");
  await save();
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator(".account").filter({ hasText: "À retirer" }).locator(".remove").click();
  await page.waitForFunction(() => document.querySelectorAll(".planner .account").length === 1);
  await page.goto(base + "#/comptes");
  await click(".pagehead .primary");
  await field("Nom").fill("Réserve");
  await field("Solde initial").fill("0");
  await click("dialog .setup .primary");
  await page.locator("dialog input[type=radio]").last().check();
  await save();
  await page.waitForSelector("text=Hors solde disponible");
  await page.locator("article").filter({ hasText: "Réserve" }).getByLabel("Modifier le compte").click();
  await field("Solde initial").fill("80");
  await save();
  assert.match(
    await page.locator("article").filter({ hasText: "Réserve" }).locator("strong").innerText(),
    /80/,
  );
  assert.match(await page.locator(".summary strong").innerText(), /420/);
  await page.goto(base + "#/epargne");
  assert.match(await page.locator(".voyage .amount").innerText(), /^0,/);
  await page.goto(base + "#/comptes");
  await page.locator("article").filter({ hasText: "Réserve" }).getByLabel("Modifier le compte").click();
  await field("Garder ce solde de côté").uncheck();
  await save();
  assert.match(await page.locator(".summary strong").innerText(), /500/);
  await page.goto(base + "#/epargne");
  await click(".voyage .primary");
  await field("Nom").fill("Voyage test");
  await field("Déjà épargné").fill("25");
  await field("Objectif (").fill("300");
  await field("Compte d’épargne lié").selectOption({ label: "Réserve" });
  await save();
  assert.match(await page.locator(".voyage .amount").innerText(), /^25,/);
  await page.goto(base + "#/");
  await page.reload();
  await page.waitForSelector(".hero .amount");
  assert.equal(await page.getByText("Réserve").count(), 0);
  assert.match(
    await page
      .locator(".panel")
      .filter({ hasText: "Évolution du solde" })
      .locator(".row small")
      .last()
      .innerText(),
    /420/,
  );
  await page.waitForSelector(".amount");
  assert.match(await page.locator(".hero .amount").innerText(), /420/);
  await click(".welcome .later");
  assert.equal(await page.locator(".welcome").count(), 0);
  assert.match(await page.locator(".hero .amount").innerText(), /420/);
  await page.goto(base + "#/budget");
  await page.getByText("Initialiser mon budget", { exact: true }).click();
  await forward();
  const line = async (name, value, custom = false) => {
    await click(".add-line");
    const row = page.locator(".planner fieldset").last();
    await row.locator(".choice").selectOption({ label: custom ? "Autre" : name });
    if (custom) await row.locator(".custom-name").fill(name);
    await row.locator(".line-amount").fill(value);
    return row;
  };
  await line("Salaire principal", "1900", true);
  await line("Pension", "250");
  await click(".add-line");
  assert.equal(await page.locator(".summary-row").count(), 2);
  await page.locator(".remove-line").last().click();
  await forward();
  await click(".add-line");
  await page.locator(".planner .no-income input").check();
  await forward();
  await line("Netflix", "15");
  await forward();
  await line("Amazon", "12");
  const other = await line("Concerts", "50", true);
  await other.locator(".category").selectOption({ label: "Autre · Créer une catégorie" });
  await other.locator(".custom-category").fill("Culture locale");
  await line("Courses", "350");
  await forward();
  await forward();
  const midMonth = (await page.locator(".bridge").count()) > 0;
  if (midMonth) {
    await page.locator(".bridge input").last().fill("60");
    assert.match(await page.locator(".planner .tip b").innerText(), /360/);
    await forward();
  }
  assert.equal(await page.locator(".planner .review").count(), 6);
  await forward();
  await page.waitForURL("**/#/budget");
  if (midMonth) {
    await page.waitForSelector("text=Courses");
    assert.equal(await page.getByText("Salaire principal", { exact: true }).count(), 0);
    await click(".next-month");
  }
  await page.waitForSelector("text=Salaire principal");
  await page.waitForSelector("text=Culture locale");
  assert.equal(await page.locator(".line").filter({ hasText: "Revenu variable" }).count(), 0);
  await click(".add-variable");
  assert.equal(await field("Revenu fixe").isChecked(), false);
  assert.equal(await field("Répéter tous les mois").isChecked(), false);
  await field("Source de revenus").selectOption({ label: "Autre · Nom personnalisé" });
  await field("Nom de la source").fill("Missions photo");
  await field("Montant").fill("125");
  await save();
  await page.reload();
  if (midMonth) await click(".next-month");
  const income = page.locator(".line").filter({ hasText: "Missions photo" });
  await income.waitFor();
  assert.match(await income.innerText(), /Revenu variable/);
  await income.getByText("Modifier").click();
  await field("Montant").fill("145");
  await save();
  assert.match(await income.innerText(), /145/);
  await page.waitForSelector("text=Amazon");
  await page.locator(".line").filter({ hasText: "Netflix" }).getByText("Enregistrer le solde").click();
  assert.equal(await field("Libellé").inputValue(), "Netflix");
  assert.match(await field("Dépense ou catégorie").locator("option:checked").innerText(), /Netflix/);
  await click('dialog [aria-label="Fermer"]');

  if (midMonth) await page.getByText("Revenir au mois en cours").click();
  await page.goto(base + "#/");
  await page.waitForSelector(".amount");
  assert.match(await page.locator(".hero .amount").innerText(), /420/);
  console.log("Tutoriel, recherche, initialisation obligatoire et modification vérifiés");
  await page.reload();
  await page.waitForSelector("text=Courant test");
  assert.equal(await page.locator(".greeting").innerText(), "Bonjour Anaïs !");
  await page.goto(base + "#/parametres");
  const username = page.getByLabel("Nom d’utilisateur");
  await username.fill("Nora");
  await page.getByText("Enregistrer les préférences").click();
  await page.waitForFunction(() => document.querySelector(".space-name")?.textContent === "Nora");
  await page.goto(base + "#/");
  await page.reload();
  await page.waitForSelector("text=Bonjour Nora");
  await page.goto(base + "#/comptes");
  await page.waitForSelector("text=Titulaire · Nora");
  await page.goto(base + "#/");
  assert.equal(await page.getByText("Test musique").count(), 0);
  await page.setViewportSize({ width: 1440, height: 860 });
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
  await checkFonts();
  await page.waitForFunction(() => document.querySelector(".voyage img")?.naturalWidth > 0);
  await page.goto(base + "#/guide");
  await page.waitForSelector(".planner");
  await click(".tabs button:last-child");
  await page.waitForSelector(".answers details");
  console.log("Persistance, séparation, verrouillage et mode hors connexion vérifiés");
  await page.context().setOffline(false);
  const skip = await browser.newPage({ viewport: { width: 320, height: 740 } });
  skip.setDefaultTimeout(5000);
  await skip.goto(base);
  await skip.locator(".welcome .personal").click();
  await skip.getByLabel("Nom du compte").fill("Compte rapide");
  await skip.getByLabel("Solde initial").fill("725");
  await skip.locator("dialog .primary").click();
  await skip.locator("dialog input[type=radio]").first().check();
  await skip.locator("dialog .primary").click();
  await skip.waitForSelector(".setup-now");
  assert.equal(await skip.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
  assert.match(await skip.locator(".hero .amount").innerText(), /725/);
  await skip.locator(".later").click();
  await skip.locator("footer button:first-of-type").click();
  await skip.locator(".welcome .learn").click();
  await skip.locator(".add-account button").click();
  for (let i = 0; i < 9 && !(await skip.locator(".finish-preparation").count()); i++)
    await skip.locator(".planner .primary").click();
  await skip.locator(".finish-preparation .start-personal").click();
  await skip.waitForSelector("text=Compte rapide");
  assert.equal(await skip.locator(".practice").count(), 0);
  assert.match(await skip.locator(".hero .amount").innerText(), /725/);
  assert.equal(await skip.locator(".setup-now,dialog[open]").count(), 0);
  await skip.close();
  console.log("Sortie du guide, choix du premier budget et retour de la démo vérifiés");
  const planPage = await browser.newPage({ viewport: { width: 375, height: 790 } });
  planPage.setDefaultTimeout(5000);
  planPage.on("pageerror", (e) => errors.push(e.message));
  await planPage.goto(base + "#/transactions");
  const food = planPage.locator(".quick button").filter({ hasText: "Alimentation" });
  await food.click();
  const dialog = planPage.locator("dialog");
  const confirmPlan = async () => {
    await dialog.locator(".primary").click();
    await dialog.waitFor({ state: "hidden" });
  };
  const dateField = dialog.locator("input[type=month]");
  const current = await dateField.inputValue();
  const offset = (n) => {
    const [y, m] = current.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
  };
  await dialog.getByLabel("Montant").fill("50");
  assert.match(await dialog.locator(".preview").innerText(), /58,45/);
  await dialog.getByLabel("Montant").fill("120");
  assert.match(await dialog.locator(".preview").innerText(), /Dépassement.*11,55/);
  await dateField.fill(offset(1));
  assert.match(await dialog.locator(".preview").innerText(), /240,00/);
  assert.equal(await dialog.getByLabel("En attente").isChecked(), true);
  await confirmPlan();
  await planPage.locator(".ledger .item").first().click();
  assert.match(await dialog.locator(".preview").innerText(), /240,00/);
  await dialog.getByLabel("Montant").fill("50");
  await confirmPlan();
  assert.match(await food.innerText(), /310,00/);
  await planPage.goto(base + "#/analyses");
  await planPage.waitForSelector(".spending");
  assert.match(await planPage.locator(".distribution").last().innerText(), /0,00/);
  await planPage.getByLabel("Jour du mois").fill("5");
  assert.match(await planPage.locator(".reading").innerText(), /5 /);
  await planPage.goto(base + "#/budget");
  const salaryRow = planPage.locator(".line").filter({ hasText: "Salaire" });
  await salaryRow.getByText("Changer le montant").click();
  await dialog.getByLabel("Nouveau montant").fill("3200");
  await dateField.fill(offset(3));
  await confirmPlan();
  assert.match(await salaryRow.innerText(), /3\s?200/);
  await planPage.getByLabel("Mois précédent").click();
  assert.match(await salaryRow.innerText(), /2\s?850/);
  assert.match(await salaryRow.locator(".scheduled-change").innerText(), /3\s?200/);
  await planPage.getByText("Réinitialiser le budget", { exact: true }).click();
  planPage.once("dialog", (d) => d.dismiss());
  await dialog.locator(".primary").click();
  assert.equal(await dialog.isVisible(), true);
  planPage.once("dialog", (d) => d.accept());
  await confirmPlan();
  assert.equal(await salaryRow.count(), 0);
  await planPage.getByLabel("Mois suivant").click();
  assert.equal(await salaryRow.count(), 0);
  await planPage.reload();
  await salaryRow.waitFor();
  assert.match(await salaryRow.innerText(), /2\s?850/);
  await planPage.close();
  console.log("Prévisions, saisie, graphiques et réinitialisation datée vérifiés");
  const media = await browser.newPage({ viewport: { width: 375, height: 812 } });
  media.setDefaultTimeout(7500);
  const requests = [];
  media.on("request", (r) => {
    if (r.url().endsWith(".mp4")) requests.push(r.url());
  });
  await media.goto(base);
  await media.locator(".welcome .videos-link").click();
  await media.waitForFunction(
    () =>
      document.querySelectorAll(".gallery img").length === 4 &&
      [...document.querySelectorAll(".gallery img")].every((i) => i.naturalWidth > 0),
  );
  assert.equal(requests.length, 0);
  assert.equal(await media.evaluate(() => document.documentElement.scrollWidth), 375);
  await media.locator(".episode").first().click();
  await media.waitForFunction(() => document.querySelector("video")?.readyState >= 1);
  await media.locator("video").evaluate((v) => (v.textTracks[0].mode = "hidden"));
  await media.waitForFunction(() => document.querySelector("video").textTracks[0].cues?.length === 9);
  await media.locator(".screen aside button").nth(2).click();
  await media.waitForFunction(() => document.querySelector("video").currentTime >= 18.7);
  assert.equal(await media.evaluate(() => document.documentElement.scrollWidth), 375);
  await media.locator(".video-head button").first().click();
  await media.getByText("Reprendre à", { exact: false }).first().waitFor();
  await media.locator(".episode").first().click();
  await media.waitForFunction(() => document.querySelector("video")?.currentTime >= 18.7);
  await media.getByRole("searchbox").fill("loyre");
  await media.locator(".clips button").first().click();
  await media.waitForFunction(
    () =>
      document.querySelector("video")?.dataset.id === "03-transactions" &&
      document.querySelector("video").currentTime >= 12.5,
  );
  assert.match(await media.locator(".screen [aria-current]").innerText(), /Le loyer/);
  const range = await media.request.get(base + "tutoriels/03-transactions.mp4", {
    headers: { Range: "bytes=0-2047" },
  });
  assert.equal(range.status(), 206);
  assert.equal((await range.body()).length, 2048);
  assert.doesNotMatch(await (await media.request.get(base + "sw.js")).text(), /tutoriels\//);
  await media.close();
  console.log("Guide vidéo, recherche, sous-titres, chapitres et reprise vérifiés");
  {
    const p = await browser.newPage({ viewport: { width: 375, height: 780 } });
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => errors.push(e.message));
    const click = (s) => p.locator(s).first().click();
    const input = p.locator(".gabi input");
    const modal = p.locator("dialog");

    await p.goto(base + "#/analyses");
    await click(".gabi-launch");
    await input.fill("25 € de courses sur Revolut");
    assert.match(await p.locator(".gabi form b").innerText(), /83,45/);

    await click(".send");

    assert.equal(await modal.getByLabel("Montant").first().inputValue(), "25");
    assert.equal(await modal.locator(".account-date select").inputValue(), "c");
    await click("dialog .primary");
    await modal.waitFor({ state: "hidden" });
    await click(".gabi-launch");
    await input.fill("Rappelle-moi de payer les courses aujourd’hui");
    await input.press("Enter");
    assert.equal(await modal.getByLabel("Nom", { exact: true }).inputValue(), "payer les courses");
    await click("dialog .primary");
    await modal.waitFor({ state: "hidden" });
    await p.reload();
    await click(".gabi-launch");
    await p.locator(".agenda button").filter({ hasText: "payer les courses" }).waitFor();
    await p.setViewportSize({ width: 320, height: 590 });
    assert.equal(await p.locator(".gabi").evaluate((el) => el.scrollWidth === el.clientWidth), true);
    await p.setViewportSize({ width: 1280, height: 800 });

    await p.locator(".agenda button").filter({ hasText: "payer les courses" }).click();
    await modal.getByLabel("Rappel terminé").check();
    await click("dialog .primary");
    await modal.waitFor({ state: "hidden" });
    await click(".gabi-launch");
    assert.equal(await p.locator(".agenda button").filter({ hasText: "payer les courses" }).count(), 0);
    assert.equal(new URL(p.url()).hash, "#/analyses");
    await p.keyboard.press("Escape");
    await p.locator("#gabi").waitFor({ state: "hidden" });
    await p.goto(base + "#/parametres");
    const enabled = p.getByLabel("Afficher le raccourci de saisie");
    await enabled.uncheck();
    await p.reload();
    await enabled.waitFor();
    assert.equal(await p.locator(".gabi-launch").count(), 0);
    await enabled.check();
    await p.locator(".gabi-launch").waitFor();
    await p.close();
    console.log("Assistant Gabi, saisie rapide et rappels vérifiés");
  }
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
