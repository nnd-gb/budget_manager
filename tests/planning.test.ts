import { expect, it } from "vitest";
import { example } from "../src/models/demo";
import { blank, type Entry } from "../src/models/book";
import { plansFor, summary } from "../src/services/finance";
import { expenseReport, resetPlans, reviseAmount } from "../src/services/planning";
import { now, shift } from "../src/utils/date";

const next = shift(now, 1),
  third = shift(now, 3);
it("programme une promotion et un loyer en gardant les prévisions antérieures", () => {
  const d = example();
  const salary = d.plans.find((p) => p.cat === "Salaire")!;
  const rent = d.plans.find((p) => p.cat === "Logement")!;
  const updated = reviseAmount(reviseAmount(d, salary.id, third, 320000), rent.id, next, 95000);
  expect(summary(updated, now)).toEqual(summary(d, now));
  expect(summary(updated, shift(now, 2)).incomePlan).toBe(285000);
  expect(summary(updated, third).incomePlan).toBe(320000);
  expect(summary(updated, shift(now, 12)).incomePlan).toBe(320000);
  expect(summary(updated, next).expensePlan - summary(d, next).expensePlan).toBe(6000);
  expect(updated.tx).toEqual(d.tx);
  expect(salary.until).toBeUndefined();
});
it("conserve une exception ponctuelle et la fin de la série", () => {
  const d = example(),
    p = d.plans[0];
  p.until = third;
  d.plans.push({ ...p, id: "exception", m: shift(now, 2), rec: false, value: 10000 });
  const updated = reviseAmount(d, p.id, next, 300000);
  expect([next, shift(now, 2), third, shift(now, 4)].map((m) => summary(updated, m).incomePlan)).toEqual([
    300000, 10000, 300000, 0,
  ]);
  expect(() => reviseAmount(d, p.id, shift(now, 2), 10000)).toThrow(/autre prévision/);
  expect(() => reviseAmount(updated, p.id, third, 10000)).toThrow();
});
it("corrige la première mensualité sans la dupliquer et protège le passé", () => {
  const d = example(),
    p = d.plans[0];
  p.m = now;
  expect(reviseAmount(d, p.id, now, 299900).plans).toHaveLength(d.plans.length);
  expect(() => reviseAmount(d, p.id, shift(now, -1), 299900)).toThrow();
  expect(() => resetPlans(d, shift(now, -1))).toThrow();
  expect(() => resetPlans(d, "")).toThrow();
});
it("réinitialise à partir du mois choisi sans toucher aux comptes ni au journal", () => {
  const d = example();
  const updated = resetPlans(reviseAmount(d, d.plans[0].id, third, 320000), next);
  expect(plansFor(updated, now).map((p) => p.value)).toEqual(plansFor(d, now).map((p) => p.value));
  for (const m of [next, third, shift(now, 20)]) expect(plansFor(updated, m)).toEqual([]);
  expect({ ...updated, plans: [] }).toEqual({ ...d, plans: [] });
});

const m = "2024-02";
function data() {
  const book = blank();
  book.start = m + "-01";
  book.plans = [
    { id: "food", m, kind: 0, cat: "Alimentation", day: 0, value: 29000, rec: true },
    { id: "rent", m, kind: 0, cat: "Loyer", day: 5, value: 80000, rec: true },
    { id: "bill", m, kind: 0, cat: "Téléphone", day: 31, value: 1999, rec: true },
  ];
  const tx: Entry = {
    id: "t",
    m,
    account: "a",
    to: "",
    date: m + "-02",
    kind: 0,
    name: "Courses",
    cat: "Alimentation",
    value: 5000,
    wait: false,
    debt: "",
    goal: "",
  };
  book.tx = [
    tx,
    { ...tx, id: "pending", wait: true, value: 6000 },
    { ...tx, id: "refund", kind: 5, value: 500 },
    { ...tx, id: "purchase", kind: 0, cat: "Santé", date: m + "-07", value: 600 },
    { ...tx, id: "transfer", kind: 2, to: "b" },
  ];
  return book;
}
it("répartit les montants nets et inclut les imprévus sans compter virements ni attentes", () => {
  const book = data(),
    report = expenseReport(book, m, m + "-09");
  expect(report.categories).toContainEqual({ cat: "Alimentation", budget: 29000, spent: 4500 });
  expect(report.categories).toContainEqual({ cat: "Santé", budget: 0, spent: 600 });
  expect(report.total.spent).toBe(summary(book, m).e);
  expect(report.total.budget).toBe(summary(book, m).expensePlan);
  expect(plansFor(book, m)[0].remaining).toBe(18500);
});
it("suit le calendrier réel, les échéances et le rythme des enveloppes sans date", () => {
  const report = expenseReport(data(), m, m + "-05");
  expect(report.timeline[4].budget).toBe(4000);
  expect(report.toDate).toEqual({ day: 5, budget: 85000, spent: 4500 });
  expect(report.timeline[28].budget).toBe(108000);
  expect(report.total).toEqual({ day: 29, budget: 110999, spent: 5100 });
});
it("limite le tracé aux jours écoulés et rattache les dates hors mois aux bornes", () => {
  const d = data();
  d.tx[0].date = "2024-01-31";
  d.tx[3].date = "2024-03-01";
  expect(expenseReport(d, m, "2024-01-01").elapsed).toBe(0);
  const r = expenseReport(d, m, "2024-03-15");
  expect(r.elapsed).toBe(29);
  expect(r.timeline[0].spent).toBe(5000);
  expect(r.timeline[28].spent).toBe(4500);
  expect(r.total.spent).toBe(5100);
});
