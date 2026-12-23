import type { Book } from "../models/book";
import { blank } from "../models/book";
import { unit, types } from "../models/catalog";
import { balance } from "./finance";
import { check, validate } from "./validate";
import { today } from "../utils/date";
export const pack = (db: Book) => ({ version: 2, db });
export function migrate(raw: any): Book {
  const v = structuredClone(raw);
  const d: Book = { ...blank(), ...v };
  for (const k of ["accounts", "tx", "plans", "debts", "goals", "custom"]) check(Array.isArray(v[k]));
  d.start = [
    today,
    ...d.tx.flatMap((t) => [t.date, t.m + "-01"]),
    ...d.plans.map((p) => p.m + "-01"),
    ...[...d.goals, ...d.debts].map((g) => g.date || today),
  ].sort()[0];
  const divisor = 100 / unit(d.currency);
  function convert(n: number) {
    check(Number.isSafeInteger(n) && n % divisor === 0, "Montant v1 incompatible avec cette devise.");
    return n / divisor;
  }
  const before = d.accounts.map((a) =>
    convert(
      a.start +
        d.tx.reduce(
          (n, t) =>
            n +
            (t.wait
              ? 0
              : t.to === a.id
                ? t.value
                : t.account === a.id
                  ? [1, 5].includes(t.kind)
                    ? t.value
                    : -t.value
                  : 0),
          0,
        ),
    ),
  );
  for (const a of [...d.accounts, ...d.goals, ...d.debts]) {
    a.start = convert(a.start ?? 0);
    a.begin = d.start;
  }
  for (const a of d.accounts) {
    a.bank ??= "";
    a.color ??= 0;
  }
  for (const g of [...d.goals, ...d.debts]) {
    g.target = convert(g.target);
    g.date ??= "";
  }
  for (const p of [...d.tx, ...d.plans]) p.value = convert(p.value);
  for (const t of d.tx) {
    t.created = t.updated = t.date;
    t.name ??= "";
    t.goal ??= "";
    t.debt ??= "";
    t.to ??= "";
  }
  validate(d);
  check(
    d.accounts.every((a, i) => balance(d, a, today) === before[i]),
    "Écart de migration sur les soldes.",
  );
  return d;
}
export function unpack(file: any): Book {
  if (file?.version === 1) return migrate(file.db);
  check(file?.version === 2, "Version de sauvegarde incompatible.");
  return validate(file.db);
}
export function legacy(space: string, storage: Pick<Storage, "getItem"> = localStorage) {
  const raw = storage.getItem("finpilot_v1_" + space);
  return raw ? migrate(JSON.parse(raw)) : null;
}
export function csv(d: Book) {
  const safe = (v: unknown) =>
    '"' +
    (typeof v === "string" && /^\s*[=+@-]/.test(v) ? "'" : "") +
    String(v ?? "").replaceAll('"', '""') +
    '"';
  const name = (id: string) => d.accounts.find((a) => a.id === id)?.name;
  return (
    "\ufeff" +
    [
      [
        "Date",
        "Mois",
        "Libellé",
        "Type",
        "Catégorie",
        "Sous-catégorie",
        "Montant",
        "Devise",
        "Compte",
        "Destination",
        "Attente",
        "Notes",
        "Objectif",
        "Dette",
        "Intérêts",
      ],
      ...d.tx.map((t) => [
        t.date,
        t.m,
        t.name,
        types[t.kind],
        t.cat,
        t.sub,
        t.value / unit(d.currency),
        d.currency,
        name(t.account),
        name(t.to),
        t.wait,
        t.notes,
        d.goals.find((g) => g.id === t.goal)?.name,
        d.debts.find((g) => g.id === t.debt)?.name,
        (t.interest || 0) / unit(d.currency),
      ]),
    ]
      .map((row) => row.map(safe).join(";"))
      .join("\r\n")
  );
}
export function download(data: unknown, label: string, isCsv = false) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([isCsv ? String(data) : JSON.stringify(data)], {
      type: isCsv ? "text/csv" : "application/json",
    }),
  );
  a.download = "FinPilot-" + label + "-" + today + (isCsv ? ".csv" : ".json");
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
