import "fake-indexeddb/auto";
import { it, expect, beforeEach } from "vitest";
import { blank, type Entry, type Book } from "../src/models/book";
import { example } from "../src/models/demo";
import {
  balance,
  totalAt,
  summary,
  plansFor,
  progress,
  schedule,
  cents,
  project,
  stats,
} from "../src/services/finance";
import { validate } from "../src/services/validate";
import { legacy, unpack, pack, csv } from "../src/services/backup";
import { derive, openBox, seal } from "../src/services/crypto";
import { read, write } from "../src/database/repository";
import { last, shift, uid } from "../src/utils/date";
const m = "2024-01",
  date = m + "-28";
let d: Book;
beforeEach(() => {
  d = blank();
  d.start = m + "-01";
  d.accounts = [
    { id: "a", name: "A", start: 100000, color: 0, bank: "" },
    { id: "b", name: "B", start: 20000, color: 1, bank: "", exclude: true },
  ];
  d.goals = [{ id: "g", name: "Voyage", target: 40000, start: 0, date: "2024-10-28" }];
  d.debts = [{ id: "p", name: "Prêt", target: 30000, start: 0, date: "2025-01-28", rate: 5 }];
});
function add(kind: number, fields: Partial<Entry> = {}) {
  const row = {
    id: uid(),
    kind,
    value: 10000,
    date,
    m,
    name: "Exemple",
    cat: "Test",
    account: "a",
    to: [2, 3, 6].includes(kind) ? "b" : "",
    wait: false,
    debt: kind === 4 ? "p" : "",
    goal: [3, 6].includes(kind) ? "g" : "",
    ...fields,
  };
  d.tx.push(row);
  return row;
}
// Contrôle de conservation de l’argent entre les soldes individuels, réserves comprises.
const total = () => validate(d).accounts.reduce((n, a) => n + balance(d, a, date), 0);
it("exclut la réserve du solde disponible et conserve son détail", () => {
  expect(totalAt(d, date)).toBe(100000);
  expect(balance(d, d.accounts[1], date)).toBe(20000);
  d.accounts[1].exclude = false;
  expect(totalAt(d, date)).toBe(120000);
  d.goals[0].account = "b";
  expect(summary(d, m)).toMatchObject({ balance: 100000, available: 100000, carry: 100000 });
  d.accounts[0].exclude = true;
  expect(summary(d, m)).toMatchObject({ balance: 0, available: 0, carry: 0 });
});
it("ne compte pas les versements ou achats internes à une réserve dans le disponible", () => {
  add(1, { account: "b" });
  add(0, { account: "b", value: 2500 });
  expect(balance(d, d.accounts[1], date)).toBe(27500);
  expect(summary(d, m)).toMatchObject({ balance: 100000, available: 100000, forecast: 100000 });
  expect(summary(d, "2024-02").carry).toBe(100000);
});
it("suit le virement simple vers la réserve puis le retour sans créer de dépense", () => {
  add(2);
  expect(summary(d, m)).toMatchObject({ balance: 90000, available: 90000, e: 0 });
  add(2, { account: "b", to: "a", value: 4000 });
  add(2, { wait: true });
  expect(summary(d, m)).toMatchObject({ balance: 94000, available: 94000, e: 0 });
  expect(summary(d, "2024-02").carry).toBe(94000);
});
it("compte une seule fois un versement et un retrait associés à un objectif", () => {
  d.goals[0].account = "b";
  add(3);
  add(6, { account: "b", to: "a", value: 4000 });
  expect(summary(d, m)).toMatchObject({ balance: 94000, available: 94000, s: 6000 });
  expect(progress(d, d.goals[0], date)).toBe(6000);
  expect(balance(d, d.accounts[1], date)).toBe(26000);
});
it("laisse les virements entre comptes disponibles neutres", () => {
  d.accounts[1].exclude = false;
  add(2);
  expect(summary(d, m)).toMatchObject({ balance: 120000, available: 120000, e: 0 });
});
it("crée les comptes", () => expect(total()).toBe(120000));
it("modifie le solde de départ", () => {
  d.accounts[1].start = -500;
  expect(total()).toBe(99500);
});
it("dépense", () => {
  add(0);
  expect(total()).toBe(110000);
  expect(summary(d, m).e).toBe(10000);
});
it("revenu", () => {
  add(1);
  expect(total()).toBe(130000);
});
it("transfert interne", () => {
  add(2);
  expect(total()).toBe(120000);
  expect(d.accounts.map((a) => balance(d, a, date))).toEqual([90000, 30000]);
  expect(stats(d.tx).left).toBe(0);
});
it("refuse la même destination", () => {
  add(2, { to: "a" });
  expect(total).toThrow();
});
it("affecte un transfert une seule fois", () => {
  add(2, { goal: "g" });
  expect(total()).toBe(120000);
  expect(progress(d, d.goals[0], date)).toBe(10000);
  expect(summary(d, m).e).toBe(0);
});
it("retrait", () => {
  add(3);
  add(6, { account: "b", to: "a", value: 4000 });
  expect(total()).toBe(120000);
  expect(summary(d, m).s).toBe(6000);
});
it("refuse un retrait excessif", () => {
  add(6);
  expect(total).toThrow();
});
it("distingue intérêts et capital", () => {
  add(4, { interest: 1000 });
  expect(total()).toBe(110000);
  expect(project(d, d.debts[0], date)).toMatchObject({ left: 21000, interest: 1050 });
});
it("remboursement reçu", () => {
  add(5);
  expect(summary(d, m).e).toBe(-10000);
  expect(total()).toBe(130000);
});
it("exclut les attentes", () => {
  add(0, { wait: true });
  expect(total()).toBe(120000);
  expect(summary(d, m).e).toBe(0);
});
it("valide une attente", () => {
  const t = add(0, { wait: true });
  t.wait = false;
  expect(total()).toBe(110000);
});
it("recalcule après modification et suppression", () => {
  add(1).value = 4000;
  expect(total()).toBe(124000);
  d.tx.pop();
  expect(total()).toBe(120000);
});
it("paie anticipée sans doublon", () => {
  add(1, { m: "2024-02" });
  expect(total()).toBe(130000);
  expect(summary(d, m).i).toBe(0);
  expect(summary(d, "2024-02").available).toBe(110000);
});
it("changement d’année", () => {
  expect(shift("2024-12", 1)).toBe("2025-01");
  expect(last("2024-02")).toBe(29);
});
it("reste avant et après épargne", () => {
  add(1, { value: 150000 });
  add(0, { value: 60000 });
  add(3);
  expect(summary(d, m)).toMatchObject({ living: 90000, left: 80000, available: 180000 });
});
it("report des comptes inclus", () => {
  add(0);
  expect(summary(d, "2024-02").carry).toBe(90000);
});
it("ouverture future sans réécriture du passé", () => {
  d.accounts[0].begin = "2024-05-01";
  expect(total()).toBe(20000);
});
it("récurrence, mois court, exception et reprise", () => {
  const p = { id: "a1", kind: 0, m, cat: "Test", day: 31, rec: true, value: 9000 };
  d.plans.push(p, { ...p, id: "a2", rec: false, m: "2024-02", value: 5000 });
  expect(schedule(d, "2024-02")[0]).toMatchObject({ day: 29, value: 5000 });
  expect(plansFor(d, "2024-03")[0].value).toBe(9000);
  expect(total()).toBe(120000);
});
it("paiement partiel et attente", () => {
  d.plans.push({ id: "a1", kind: 0, m, cat: "Test", day: 5, rec: true, value: 70000 });
  add(0, { value: 50000 });
  add(0, { wait: true });
  expect(plansFor(d, m)[0].remaining).toBe(10000);
  expect(summary(d, m).due).toBe(20000);
});
it("migration v1 localStorage", () => {
  add(2);
  const old = JSON.stringify(d);
  const storage = { getItem: () => old };
  expect(legacy("own", storage)?.tx).toEqual(legacy("own", storage)?.tx);
  expect(unpack({ version: 1, db: d }).accounts[0].id).toBe("a");
  expect(storage.getItem()).toBe(old);
});
it("export CSV neutralise les formules", () => {
  add(1, { name: "=SUM(A1)" });
  expect(csv(d)).toContain("'=SUM(A1)");
});
it("restaure la sauvegarde", () => {
  add(0);
  expect(unpack(JSON.parse(JSON.stringify(pack(d))))).toEqual(d);
});
it("refuse une relation invalide et une version inconnue", () => {
  add(2, { to: "z" });
  expect(() => unpack(pack(d))).toThrow();
  expect(() => unpack({ version: 45 })).toThrow();
});
it("chiffrement, nouveau vecteur, refus du mauvais secret", async () => {
  const pwd = "secret de test";
  const key = await derive(pwd),
    a = await seal(pack(d), key),
    b = await seal(pack(d), key);
  expect(a.iv).not.toBe(b.iv);
  expect(unpack((await openBox(a, pwd)).value)).toEqual(d);
  await expect(openBox(a, "autre mot de passe")).rejects.toThrow();
});
it("écriture atomique et conflit inter-onglets", async () => {
  const id = uid();
  expect(await write(id, d, 0)).toBe(1);
  await expect(write(id, d, 0)).rejects.toThrow();
  expect((await read(id))?.data).toEqual(d);
});
it("démo valide", () => expect(validate(example()).tx.length).toBeGreaterThan(80));
it("centimes exacts et franc entier", () => {
  expect(cents("9,99")).toBe(999);
  expect(() => cents("1.01", true, 1)).toThrow();
});

it("ne duplique pas le réalisé des plans globaux et ciblés", () => {
  const p = { id: "global", kind: 3, cat: "Épargne", value: 40000, rec: true, day: 5, m };
  d.plans.push(p, { ...p, id: "target", goal: "g", value: 15000 });
  add(3);
  expect(summary(validate(d), m).savingPlan).toBe(40000);
  expect(plansFor(d, m).map((p) => p.used)).toEqual([0, 10000]);
});
it("refuse une ouverture postérieure à une transaction", () => {
  add(0);
  d.accounts[0].begin = "2024-02-01";
  expect(total).toThrow();
});
it("refuse la suppression du bénéficiaire du transfert", () => {
  add(2);
  d.accounts.pop();
  expect(total).toThrow();
});
it("conserve les données protégées après un échec", async () => {
  const id = uid(),
    pwd = "mot de passe du test";
  await write(id, d, 0, await derive(pwd));
  expect(await read(id)).toBeNull();
  await expect(read(id, "mot de passe faux")).rejects.toThrow();
  expect((await read(id, pwd))?.data).toEqual(d);
});
