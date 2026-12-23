import type { Book, Entry, Account, Project, Plan } from "../models/book";
import { limit, months, end, pad, last } from "../utils/date";
export const sum = <T>(a: T[], fn: (x: T) => number = (x: any) => x.value) =>
  a.reduce((s, x) => s + fn(x), 0);
export const percent = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
export const inc = (t: Entry) => (t.kind === 1 ? t.value : 0);
export const out = (t: Entry) => ([0, 4].includes(t.kind) ? t.value : t.kind === 5 ? -t.value : 0);
export const saved = (t: Entry) => (t.kind === 6 ? -t.value : t.goal ? t.value : 0);
export const change = (t: Entry, id: string) =>
  t.to === id ? t.value : t.account === id ? ([1, 5].includes(t.kind) ? t.value : -t.value) : 0;
export function cents(s: string, positive = true, unit = 100) {
  const x = String(s).trim().replace(",", ".");
  if (
    !/^-?\d+(\.\d{1,2})?$/.test(x) ||
    (unit === 1 && x.includes(".")) ||
    Math.abs(+x) > 1e10 ||
    (positive && +x <= 0)
  )
    throw Error(unit === 1 ? "Montant entier requis." : "Vérifie le montant et les décimales.");
  return Math.round(+x * unit);
}
export const actual = (d: Book, m: string) => d.tx.filter((t) => !t.wait && t.m === m);
export const balance = (d: Book, a: Account, date: string) =>
  (a.begin || d.start) > date
    ? 0
    : a.start +
      sum(
        d.tx.filter((t) => !t.wait && t.date <= date),
        (t) => change(t, a.id),
      );
// Le solde disponible exclut les réserves et les comptes liés à un objectif d’épargne.
// Les soldes individuels et le journal complet restent intacts.
export function availableAccountIds(d: Book) {
  const savings = new Set(d.goals.map((g) => g.account));
  return new Set(d.accounts.filter((a) => !a.exclude && !savings.has(a.id)).map((a) => a.id));
}
export function availableChange(t: Entry, ids: ReadonlySet<string>) {
  const source = ids.has(t.account) ? change(t, t.account) : 0;
  return source + (t.to && ids.has(t.to) ? t.value : 0);
}
export function totalAt(d: Book, date: string, ids = availableAccountIds(d)) {
  return sum(
    d.accounts.filter((a) => ids.has(a.id)),
    (a) => balance(d, a, date),
  );
}
export function stats(rows: Entry[]) {
  const i = sum(rows, inc),
    e = sum(rows, out),
    s = sum(rows, saved);
  return { i, e, s, living: i - e, left: i - e - s };
}
export const expenseName = (s?: string) => (s || "").trim().toLowerCase();
export function planKey(p: Plan) {
  return JSON.stringify([p.kind, p.cat, p.goal || "", expenseName(p.sub)]);
}
// Une dépense nommée est prioritaire sur la ligne générique de sa catégorie.
export function matchesExpense(p: Plan, t: Entry, plans: Plan[]) {
  if (p.cat !== t.cat) return false;
  const name = expenseName(t.sub || t.name);
  if (p.sub) return expenseName(p.sub) === name;
  return !name || !plans.some((q) => q.kind === 0 && q.cat === p.cat && expenseName(q.sub) === name);
}
export function plansFor(d: Book, m: string) {
  const active = new Map<string, Plan>();
  for (const p of d.plans
    .filter((p) => p.m === m || (p.rec && p.m < m && (!p.until || p.until >= m)))
    .sort((a, b) => a.m.localeCompare(b.m)))
    active.set(planKey(p), p);
  const all = [...active.values()];
  // Une cible globale couvre le solde des objectifs sans compter deux fois une enveloppe.
  const targeted = all.filter((p) => p.kind === 3 && p.goal);
  return all.map((original) => {
    const general = original.kind === 3 && !original.goal;
    const p = general ? { ...original, value: Math.max(0, original.value - sum(targeted)) } : original;
    const rows = d.tx.filter(
      (t) =>
        t.m === m &&
        (p.kind === 3
          ? p.goal
            ? p.goal === t.goal
            : !targeted.some((q) => q.goal === t.goal)
          : p.kind === 0
            ? matchesExpense(p, t, all)
            : p.cat === t.cat),
    );
    const amount = p.kind === 1 ? inc : p.kind === 3 ? saved : out;
    const used = sum(
        rows.filter((t) => !t.wait),
        amount,
      ),
      pending = sum(
        rows.filter((t) => t.wait),
        amount,
      );
    return {
      ...p,
      original: original.value,
      used,
      pending,
      remaining: Math.max(0, p.value - used - pending),
    };
  });
}
export function summary(d: Book, m: string) {
  const ids = availableAccountIds(d),
    entries = actual(d, m),
    s = stats(entries),
    plans = plansFor(d, m);
  const carry = sum(
    d.accounts.filter((a) => ids.has(a.id) && (a.begin || d.start) <= end(m)),
    (a) =>
      a.start +
      sum(
        d.tx.filter((t) => !t.wait && t.m < m),
        (t) => change(t, a.id),
      ),
  );
  // Un virement vers une réserve sort déjà du périmètre disponible.
  // Seule une affectation entre deux comptes inclus reste à déduire du budget.
  const available =
    carry +
    sum(entries, (t) => availableChange(t, ids) - (ids.has(t.account) && ids.has(t.to) ? saved(t) : 0));
  const due = sum(
    plans.filter((p) => p.kind === 0 && (!p.account || ids.has(p.account))),
    (p) => Math.max(0, p.value - p.used),
  );
  const incomePlan = sum(plans.filter((p) => p.kind === 1)),
    expensePlan = sum(plans.filter((p) => p.kind === 0)),
    savingPlan = sum(plans.filter((p) => p.kind === 3));
  const planned = incomePlan - expensePlan - savingPlan;
  return {
    ...s,
    m,
    incomePlan,
    expensePlan,
    savingPlan,
    carry,
    available,
    due,
    forecast: available - due,
    planned,
    delta: s.left - planned,
    balance: totalAt(d, limit(m), ids),
    debt: sum(
      d.debts.filter((g) => (g.begin || d.start) <= limit(m)),
      (g) => g.target - progress(d, g, limit(m)),
    ),
  };
}
export const capital = (t: Entry) => t.value - (t.interest || 0);
export function progress(d: Book, g: Project, date: string) {
  return (g.begin || d.start) > date
    ? 0
    : g.start +
        sum(
          d.tx.filter((t) => !t.wait && t.date <= date && (t.goal === g.id || t.debt === g.id)),
          (t) => (t.debt ? capital(t) : saved(t)),
        );
}
export function project(d: Book, g: Project, date: string) {
  const current = progress(d, g, date),
    left = Math.max(0, g.target - current);
  const rows = d.tx.filter((t) => t.goal === g.id && !t.wait && t.date <= date);
  const periods = [...new Set(rows.map((t) => t.m))].filter(
    (m) =>
      sum(
        rows.filter((t) => t.m === m),
        saved,
      ) > 0,
  ).length;
  const avg = periods ? Math.round(sum(rows, saved) / periods) : 0;
  const days = g.date ? Math.max(0, (Date.parse(g.date) - Date.parse(date)) / 86400000) : null;
  const duration = g.date ? Math.max(0, months(date, g.date) - Number(g.date.slice(8) < date.slice(8))) : 0;
  return {
    current,
    left,
    avg,
    days,
    duration,
    effort: Math.ceil(left / Math.max(1, duration)),
    projection: current + avg * duration,
    interest: Math.round((left * (g.rate || 0) * duration) / 1200),
  };
}
export function schedule(d: Book, m: string) {
  const rows: any[] = d.tx
    .filter((t) => t.date.startsWith(m))
    .map((t) => ({ ...t, day: +t.date.slice(8) }));
  for (const r of d.reminders.filter((t) => t.date.startsWith(m)))
    rows.push({ ...r, day: +r.date.slice(8), reminder: true });
  for (const p of plansFor(d, m))
    if (p.day && p.remaining)
      rows.push({ ...p, day: Math.min(p.day, last(m)), plan: true, value: p.remaining });
  for (const g of d.debts) {
    const day = Math.min(last(m), g.day || 1),
      date = m + "-" + pad(day);
    if (
      g.monthly &&
      date >= (g.begin || d.start) &&
      (!g.date || date <= g.date) &&
      !rows.some((r) => r.debt === g.id) &&
      progress(d, g, date) < g.target
    )
      rows.push({ kind: 4, plan: true, debt: g.id, day, value: g.monthly, cat: "Crédits", name: g.name });
  }
  return rows.filter((r) => m + "-" + pad(r.day) >= d.start).sort((a, b) => a.day - b.day);
}
