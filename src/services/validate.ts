import type { Book } from "../models/book";
import { currencies } from "../models/catalog";
import { planKey, saved, capital, sum } from "./finance";
import { today } from "../utils/date";
export function check(ok: unknown, msg = "Données invalides ou incomplètes.") {
  if (!ok) throw Error(msg);
}
const month = (s: string) => /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(s);
const date = (s: string) =>
  typeof s === "string" &&
  s.length === 10 &&
  month(s.slice(0, 7)) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
const text = (s: string) => typeof s === "string" && s.trim().length > 0;
const amount = (n: number) => Number.isSafeInteger(n) && Math.abs(n) <= 1e12;
export function validate(d: Book) {
  check(
    date(d.start) &&
      currencies.includes(d.currency) &&
      text(d.profile) &&
      text(d.partner) &&
      typeof d.couple === "boolean" &&
      Number.isFinite(d.share) &&
      d.share >= 0 &&
      d.share <= 100,
  );
  const ids = new Set();
  for (const list of [d.accounts, d.tx, d.goals, d.debts, d.plans, d.reminders]) {
    check(Array.isArray(list));
    for (const r of list) {
      check(text(r.id) && r.id.length <= 120 && !ids.has(r.id), "Identifiant incorrect ou en double.");
      ids.add(r.id);
    }
  }
  check(
    Array.isArray(d.custom) &&
      d.custom.every(text) &&
      Array.isArray(d.tags) &&
      d.tags.every((t) => text(t.name) && text(t.icon) && Array.isArray(t.subs) && t.subs.every(text)),
  );
  const account = (id: string) => d.accounts.find((a) => a.id === id);
  const goal = (id: string) => d.goals.find((g) => g.id === id);
  const debt = (id: string) => d.debts.find((g) => g.id === id);
  for (const a of [...d.accounts, ...d.goals, ...d.debts]) {
    check(text(a.name) && amount(a.start));
    check(!a.begin || (date(a.begin) && a.begin >= d.start), "La date de départ précède le début du suivi.");
  }
  check(
    new Set(d.custom).size === d.custom.length && new Set(d.tags.map((t) => t.name)).size === d.tags.length,
    "Catégories en double.",
  );
  for (const a of d.accounts)
    check(
      typeof a.bank === "string" &&
        Number.isInteger(a.color) &&
        [0, 1, 2].includes(a.owner ?? 0) &&
        [a.exclude, a.archived].every((x) => x === undefined || typeof x === "boolean"),
    );
  check(new Set(d.accounts.map((a) => a.name)).size === d.accounts.length, "Ce compte existe déjà.");
  for (const g of [...d.debts, ...d.goals]) {
    check(
      amount(g.target) &&
        g.target > 0 &&
        g.start >= 0 &&
        (!g.date || (date(g.date) && g.date >= (g.begin || d.start))),
      "Vérifie les montants et dates du projet.",
    );
    check(
      (g.investment === undefined || typeof g.investment === "boolean") && (!g.account || account(g.account)),
      "Compte lié à un objectif.",
    );
    check(
      Number.isFinite(g.rate ?? 0) &&
        (g.rate ?? 0) >= 0 &&
        amount(g.monthly ?? 0) &&
        (g.monthly ?? 0) >= 0 &&
        Number.isInteger(g.day ?? 1) &&
        (g.day ?? 1) >= 1 &&
        (g.day ?? 1) <= 31,
    );
  }
  for (const r of d.reminders)
    check(
      text(r.name) &&
        date(r.date) &&
        r.date >= d.start &&
        amount(r.value) &&
        r.value >= 0 &&
        (r.done === undefined || typeof r.done === "boolean"),
    );
  const keys = new Set();
  for (const p of d.plans) {
    check(
      month(p.m) && p.m >= d.start.slice(0, 7) && (!p.until || (month(p.until) && p.until >= p.m)),
      "Vérifie la période de prévision.",
    );
    check(
      amount(p.value) &&
        p.value > 0 &&
        [0, 1, 3].includes(p.kind) &&
        text(p.cat) &&
        (p.sub === undefined || (p.kind === 0 && text(p.sub))) &&
        typeof p.rec === "boolean" &&
        Number.isInteger(p.day) &&
        p.day >= 0 &&
        p.day <= 31,
    );
    check(
      (!p.account || account(p.account)) && (!p.goal || (p.kind === 3 && goal(p.goal))),
      "Prévision liée à cet élément.",
    );
    const key = p.m + planKey(p);
    check(!keys.has(key), "Prévision déjà présente pour ce mois.");
    keys.add(key);
  }
  for (const t of d.tx) {
    check(
      [t.goal, t.debt, t.to, t.account].every((x) => typeof x === "string") &&
        [t.fixed, t.pleasure].every((x) => x === undefined || typeof x === "boolean"),
    );
    check(
      amount(t.value) &&
        t.value > 0 &&
        text(t.cat) &&
        typeof t.wait === "boolean" &&
        [0, 1, 2, 3, 4, 5, 6].includes(t.kind) &&
        typeof t.name === "string" &&
        [t.notes, t.sub, t.created, t.updated].every((x) => x === undefined || typeof x === "string"),
    );
    check(
      month(t.m) && date(t.date) && t.date >= d.start && t.m >= d.start.slice(0, 7),
      "Date ou mois antérieur au début du suivi.",
    );
    check(t.wait || t.date <= today, "Une opération future doit rester en attente.");
    check(
      account(t.account) && ([2, 3, 6].includes(t.kind) ? account(t.to) && t.to !== t.account : !t.to),
      "Vérifie les comptes. Un transfert exige deux comptes distincts.",
    );
    check(t.kind === 4 ? debt(t.debt) : !t.debt, "Dette absente ou encore utilisée.");
    check(
      [3, 6].includes(t.kind) ? goal(t.goal) : !t.goal || (t.kind === 2 && goal(t.goal)),
      "Objectif absent ou encore utilisé.",
    );
    check(
      amount(t.interest ?? 0) && (t.interest ?? 0) >= 0 && capital(t) >= 0 && (!t.interest || t.kind === 4),
      "Les intérêts doivent être compris dans la mensualité.",
    );
    for (const a of [account(t.account), account(t.to), goal(t.goal), debt(t.debt)])
      check(!a?.begin || a.begin <= t.date, "Une opération précède la date initiale.");
  }
  for (const g of d.goals) {
    let n = g.start;
    for (const t of d.tx
      .filter((t) => t.goal === g.id && !t.wait)
      .sort((a, b) => a.date.localeCompare(b.date) || saved(b) - saved(a))) {
      n += saved(t);
      check(n >= 0, "Retrait supérieur à l’épargne disponible.");
    }
  }
  for (const g of d.debts)
    check(
      g.start +
        sum(
          d.tx.filter((t) => !t.wait && t.debt === g.id),
          capital,
        ) <=
        g.target,
      "Capital remboursé supérieur au prêt. Vérifie les intérêts.",
    );
  const exposure =
    sum(d.accounts, (a) => Math.abs(a.start)) +
    sum(d.tx) +
    sum(d.plans) +
    sum([...d.goals, ...d.debts], (g) => g.start + g.target);
  check(Number.isSafeInteger(exposure), "La somme des montants dépasse la capacité de calcul exacte.");
  return d;
}
