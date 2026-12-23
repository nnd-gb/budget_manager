import type { Book } from "../models/book";
import { actual, out, planKey, plansFor, sum } from "./finance";
import { last, now, shift, today, uid } from "../utils/date";
import { check, validate } from "./validate";

function checkPeriod(book: Book, month: string) {
  check(
    /^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month) && month >= now && month >= book.start.slice(0, 7),
    "Choisis le mois en cours ou un mois à venir.",
  );
}

// Une version datée garde le même rattachement aux transactions, sans réécrire les mois passés.
export function reviseAmount(book: Book, id: string, month: string, value: number) {
  checkPeriod(book, month);
  const result = structuredClone(book);
  const source = result.plans.find((p) => p.id === id);
  if (!source?.rec || source.m > month || (source.until && source.until < month))
    throw Error("Choisis un mois couvert par cette prévision mensuelle.");
  const others = result.plans.filter((p) => p.id !== id && planKey(p) === planKey(source));
  check(
    !others.some((p) => p.m === month || (p.rec && p.m > source.m && p.m < month)),
    "Une autre prévision prend déjà effet. Ouvre le mois choisi dans Budget et modifie sa ligne.",
  );
  if (month === source.m) source.value = value;
  else {
    result.plans.push({ ...source, id: uid(), m: month, value });
    source.until = shift(month, -1);
  }
  return validate(result);
}

export function resetPlans(book: Book, month: string) {
  checkPeriod(book, month);
  const result = structuredClone(book);
  result.plans = result.plans.filter((p) => p.m < month);
  for (const p of result.plans) if (p.rec && (!p.until || p.until >= month)) p.until = shift(month, -1);
  return validate(result);
}

export function expenseReport(book: Book, month: string, date = today) {
  const plans = plansFor(book, month).filter((p) => p.kind === 0);
  const rows = actual(book, month).filter((t) => out(t) !== 0);
  const categories = [...new Set([...plans, ...rows].map((r) => r.cat))]
    .map((cat) => ({
      cat,
      budget: sum(plans.filter((p) => p.cat === cat)),
      spent: sum(
        rows.filter((t) => t.cat === cat),
        out,
      ),
    }))
    .sort((a, b) => Math.max(b.budget, b.spent) - Math.max(a.budget, a.spent));
  const days = last(month);
  const elapsed = date.slice(0, 7) === month ? +date.slice(8) : date.slice(0, 7) > month ? days : 0;
  const due = Array<number>(days + 1).fill(0);
  const paid = Array<number>(days + 1).fill(0);
  let flexible = 0;
  for (const p of plans) {
    if (p.day) due[Math.min(days, p.day)] += p.value;
    else flexible += p.value;
  }
  // Une opération affectée à un mois différent apparaît à la borne la plus proche.
  for (const t of rows) {
    const m = t.date.slice(0, 7);
    paid[m < month ? 0 : m > month ? days : +t.date.slice(8)] += out(t);
  }
  const timeline = due.map((_, day) => {
    if (day) {
      due[day] += due[day - 1];
      paid[day] += paid[day - 1];
    }
    return { day, budget: due[day] + Math.round((flexible * day) / days), spent: paid[day] };
  });
  return { categories, timeline, elapsed, days, total: timeline[days], toDate: timeline[elapsed] };
}
