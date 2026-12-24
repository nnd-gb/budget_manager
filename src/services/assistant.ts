import type { Book } from "../models/book";
import { cats, unit } from "../models/catalog";
import { availableAccountIds, cents, plansFor, schedule } from "./finance";
import { iso, last, pad, shift } from "../utils/date";

export type Action = "expense" | "income" | "reminder";
const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const hints: Record<string, string[]> = {
  Alimentation: [
    "courses",
    "supermarché",
    "épicerie",
    "boulangerie",
    "carrefour",
    "lidl",
    "monoprix",
    "marché",
  ],
  Logement: ["loyer", "location"],
  Transport: ["essence", "carburant", "bus", "métro", "navigo", "taxi", "uber", "parking", "train"],
  Restaurants: ["restaurant", "resto", "café", "déjeuner", "mcdo", "pizza"],
  Santé: ["pharmacie", "médecin", "dentiste"],
  Loisirs: ["cinéma", "ciné", "concert"],
  Musique: ["spotify", "deezer"],
  Abonnements: ["netflix", "abonnement"],
  Énergie: ["électricité", "gaz"],
  Téléphonie: ["téléphone", "forfait"],
};
function offset(day: string, n: number) {
  const d = new Date(day + "T12:00");
  d.setDate(d.getDate() + n);
  return iso(d);
}
function best<T>(text: string, items: T[], label: (t: T) => string) {
  const words = " " + normalize(text) + " ";
  const hits = items
    .map((item) => ({ item, term: normalize(label(item)) }))
    .filter(({ term }) => term && words.includes(" " + term + " "))
    .sort((a, b) => b.term.length - a.term.length);
  if (!hits.length || hits[1]?.term.length === hits[0].term.length) return;
  return hits[0].item;
}

export function prepare(book: Book, text: string, action: Action, today: string) {
  const reminder = /^(?:rappelle[- ]moi\b(?: de\b| d['’])?|rappel\b)\s*/i;
  let raw = text.trim();
  if (reminder.test(raw)) action = "reminder";
  raw = raw.replace(reminder, "").trim();
  let date = today;
  const when = raw.match(
    /\b(avant[- ]hier|après[- ]demain|hier|aujourd['’]hui|demain|dans \d{1,3} jours?)\b/i,
  );
  if (when) {
    const key = normalize(when[0]);
    const days: Record<string, number> = {
      "avant hier": -2,
      hier: -1,
      "aujourd hui": 0,
      demain: 1,
      "apres demain": 2,
    };
    date = offset(today, days[key] ?? Number(key.split(" ")[1]));
    raw = raw
      .replace(when[0], " ")
      .trim()
      .replace(/^de\s+/i, "");
  }
  // « le 5 » vise la prochaine occurrence, même en fin de mois.
  const day = action === "reminder" && raw.match(/\ble (\d{1,2})(?:er)?\b(?![./-])/i);
  if (day) {
    const n = Number(day[1]);
    if (when || n < 1 || n > 31) throw Error("Indique un seul jour, entre le 1 et le 31.");
    let month = today.slice(0, 7);
    if (n < Number(today.slice(8))) month = shift(month, 1);
    if (n > last(month)) month = shift(month, 1);
    date = month + "-" + pad(n);
    raw = raw
      .replace(day[0], " ")
      .trim()
      .replace(/^de\s+/i, "");
  }
  const m = date.slice(0, 7);
  if (date < book.start) throw Error("Cette date précède le début du suivi.");
  if (action === "reminder") {
    if (raw.length > 60) throw Error("Limite le titre du rappel à 60 caractères.");
    return { action, fields: { date, name: raw } };
  }
  const ids = availableAccountIds(book);
  const accounts = book.accounts.filter(
    (a) => !a.archived && ids.has(a.id) && (a.begin || book.start) <= date,
  );
  const named = best(raw, book.accounts, (a) => a.name);
  if (named && !accounts.includes(named))
    throw Error("Ce compte est indisponible ou réservé. Choisis un compte courant.");
  if (named) {
    const esc = named.name.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
    raw = raw
      .replace(
        new RegExp("(?:^|\\s)(?:(?:sur|avec|via)\\s+(?:(?:mon|le)\\s+)?)?" + esc + "(?=\\s|$)", "i"),
        " ",
      )
      .trim();
  }
  raw = raw.replace(/(\d)[ \u202f\u00a0](?=\d{3}(?!\d))/g, "$1");
  const amounts = raw.match(/[-+]?\d+(?:[.,]\d+)?/g) ?? [];
  if (amounts.length > 1 || /\d\s*[/:-]\s*\d/.test(raw))
    throw Error("Indique un seul montant. Tu peux préciser la date à l’étape suivante.");
  const symbols: Record<string, string> = { EUR: "€", USD: "$", CAD: "$", GBP: "£" };
  const currencies = raw.match(/[€£$]|\b(?:euros?|EUR|CAD|USD|GBP|CHF|XAF|XOF|MAD)\b/gi) ?? [];
  if (
    currencies.some(
      (c) => c !== symbols[book.currency] && c.toUpperCase().replace(/^EUROS?$/, "EUR") !== book.currency,
    )
  )
    throw Error("Indique le montant en " + book.currency + ".");
  const value = amounts[0] ? cents(amounts[0], true, unit(book.currency)) : undefined;
  const name = raw
    .replace(amounts[0] ?? "", " ")
    .replace(/[€£$]|\b(?:euros?|EUR|CAD|USD|GBP|CHF|XAF|XOF|MAD)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^(?:de |pour |d['’])/i, "")
    .trim();
  const kind = action === "income" ? 1 : 0;
  const plans = plansFor(book, m).filter((p) => p.kind === kind);
  const exact = best(name, plans, (p) => p.sub || p.cat);
  const categories = kind === 1 ? ["Salaire", "Prime", "Aides", "Freelance"] : [...cats, ...book.custom];
  const previous = book.tx.find((t) => t.kind === kind && name && normalize(t.name) === normalize(name));
  const alias = kind === 0 ? Object.keys(hints).find((cat) => best(name, hints[cat], (s) => s)) : undefined;
  const cat = exact?.cat || best(name, categories, (s) => s) || previous?.cat || alias || "";
  const related = plans.filter((p) => p.cat === cat);
  const plan = exact ?? related.find((p) => !p.sub);
  const account = named ?? accounts.find((a) => a.id === plan?.account) ?? accounts[0];
  if (!account) throw Error("Aucun compte disponible à cette date.");
  return {
    action,
    plan,
    fields: {
      date,
      m,
      kind,
      account: account.id,
      value,
      cat,
      sub: plan?.sub || "",
      fixed: !!plan?.fixed,
      name: plan?.sub || name,
      wait: date > today,
    },
  };
}

// Les rappels personnels et les opérations en attente restent visibles jusqu’à traitement.
// Pour les prévisions, limiter la fenêtre afin de ne pas réafficher tout l’historique.
export function agenda(book: Book, today: string) {
  const stop = offset(today, 7),
    start = offset(today, -7);
  const rows = [
    ...book.reminders
      .filter((r) => !r.done && r.date <= stop)
      .map((row) => ({ type: "reminder" as const, date: row.date, row })),
    ...book.tx
      .filter((t) => t.wait && t.date <= stop)
      .map((row) => ({ type: "pending" as const, date: row.date, row })),
  ];
  const plans = [];
  for (let m = start.slice(0, 7); m <= stop.slice(0, 7); m = shift(m, 1)) {
    for (const row of schedule(book, m)) {
      const date = m + "-" + pad(row.day);
      if (row.plan && date >= start && date <= stop) plans.push({ type: "plan" as const, date, row });
    }
  }
  return [...rows, ...plans].sort((a, b) => a.date.localeCompare(b.date));
}
