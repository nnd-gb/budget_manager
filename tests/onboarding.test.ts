import { expect, it } from "vitest";
import { blank } from "../src/models/book";
import { exercise } from "../src/models/exercise";
import { initializeAccount } from "../src/services/setup";
import { summary, plansFor, progress, balance } from "../src/services/finance";
import { validate } from "../src/services/validate";
import { today, now } from "../src/utils/date";

it("distingue le solde de départ, le budget prévu, le paiement en attente et le débit", () => {
  const stages = [1, 2, 3, 4, 5].map((i) => validate(exercise(i, 50000, 2000)));
  expect(stages.map((b) => summary(b, now).balance)).toEqual([50000, 50000, 50000, 48000, 38000]);
  expect(plansFor(stages[2], now)[0]).toMatchObject({ value: 8000, used: 0, pending: 2000 });
  expect(plansFor(stages[3], now)[0]).toMatchObject({ used: 2000, pending: 0, remaining: 6000 });
  const b = stages[4];
  expect(b.accounts.map((a) => balance(b, a, today))).toEqual([38000, 10000]);
  expect(progress(b, b.goals[0], today)).toBe(10000);
  expect(summary(b, now)).toMatchObject({ s: 10000, e: 2000, available: 38000 });
});
it("recrée l’exercice sans reprendre les modifications d’un autre essai", () => {
  const first = exercise(4, 10000, 300);
  first.tx[0].value = 1000;
  expect(summary(exercise(4, 10000, 300), now).balance).toBe(9700);
});
it("impose un choix de report explicite", () => {
  const d = blank();
  expect(() => initializeAccount(d, { begin: today, currency: "EUR" })).toThrow();
  expect(() => initializeAccount(d, { begin: "9999-12-31", currency: "EUR", exclude: true })).toThrow();
  expect(d).toEqual(blank());
});
it("initialise la devise et la date sur un budget vierge uniquement", () => {
  const d = blank();
  initializeAccount(d, { begin: "2020-01-01", currency: "CHF", exclude: false });
  expect(d.currency).toBe("CHF");
  d.accounts.push({ id: "a", name: "Courant", start: 0, bank: "", color: 1 });
  initializeAccount(d, { begin: today, currency: "EUR", exclude: true });
  expect(d).toMatchObject({ start: "2020-01-01", currency: "CHF" });
});
