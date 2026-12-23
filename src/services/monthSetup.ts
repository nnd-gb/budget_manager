import { blank, type Book, type Plan } from "../models/book";
import { cats, unit } from "../models/catalog";
import { today, shift, uid } from "../utils/date";
import { cents, plansFor, availableAccountIds } from "./finance";
import { check, validate } from "./validate";

export const groups = [
  {
    title: "Revenus fixes",
    hint: "Salaire, pension",
    kind: 1,
    fixed: true,
    icon: "Banknote",
    example: "Salaire",
  },
  {
    title: "Revenus variables",
    hint: "Missions, primes",
    kind: 1,
    fixed: false,
    icon: "TrendingUp",
    example: "Freelance",
  },
  {
    title: "Dépenses fixes",
    hint: "Loyer, abonnements",
    kind: 0,
    fixed: true,
    icon: "House",
    example: "Logement",
  },
  {
    title: "Dépenses variables",
    hint: "Courses, sorties",
    kind: 0,
    fixed: false,
    icon: "ShoppingCart",
    example: "Alimentation",
  },
  {
    title: "Objectifs d’épargne",
    hint: "Voyage, réserve",
    kind: 3,
    fixed: false,
    icon: "PiggyBank",
    example: "Voyage",
  },
] as const;
export interface DraftLine {
  id: string;
  group: number;
  name: string;
  category: string;
  amount: string;
  account: string;
  day: number | "";
  repeat: boolean;
  bridge: string;
  goal: string;
  target: string;
  destination: string;
  deadline: string;
  investment: boolean;
}
export function periods(date: string) {
  const current = date.slice(0, 7);
  const full = date.endsWith("-01") ? current : shift(current, 1);
  return { current, full, partial: full !== current };
}
export function simulation() {
  const data = blank();
  data.accounts = [
    { id: "current", name: "Compte courant", start: 50000, bank: "", color: 0 },
    { id: "reserve", name: "Livret", start: 0, bank: "", color: 2, exclude: true },
  ];
  return data;
}
export function newLine(group: number, book: Book, example = false): DraftLine {
  const available = availableAccountIds(book);
  const source =
    book.accounts.find((a) => !a.archived && available.has(a.id)) ?? book.accounts.find((a) => !a.archived);
  return {
    group,
    id: uid(),
    category: example && groups[group].kind === 0 ? groups[group].example : "",
    name: example ? groups[group].example : "",
    amount: example ? ["1900", "150", "750", "350", "100"][group] : "",
    account: source?.id || "",
    repeat: group !== 1,
    day: example ? [1, 0, 5, 0, 10][group] || "" : "",
    bridge: example && group === 3 ? "60" : "",
    target: example ? "1200" : "",
    destination:
      book.accounts.find(
        (a) =>
          !a.archived &&
          a !== source &&
          (example ? !available.has(a.id) : book.goals.some((g) => g.account === a.id)),
      )?.id || "",
    goal: "",
    deadline: "",
    investment: false,
  };
}
export function lineName(book: Book, line: DraftLine) {
  return line.goal ? book.goals.find((g) => g.id === line.goal)?.name || "" : line.name.trim();
}
export function checkLines(book: Book, lines: DraftLine[], date = today) {
  const names = new Set<string>();
  const { full } = periods(date);
  const plans = plansFor(book, full);
  for (const line of lines) {
    const group = groups[line.group],
      name = lineName(book, line);
    const category = line.category.trim();
    if (group.kind === 0) check(category, "Choisis ou crée une catégorie pour cette dépense.");
    const key = JSON.stringify([group.kind, category.toLowerCase(), name.toLowerCase()]);
    check(
      name && !names.has(key),
      group.kind === 0
        ? "Utilise un nom distinct pour chaque dépense de cette catégorie."
        : "Choisis un nom distinct par ligne, par exemple Salaire et Salaire partenaire.",
    );
    names.add(key);
    cents(line.amount, true, unit(book.currency));
    check(
      book.accounts.some((a) => a.id === line.account && !a.archived),
      "Choisis un compte actif.",
    );
    check(
      !plans.some(
        (p) =>
          p.kind === group.kind &&
          (p.kind === 3
            ? p.goal === line.goal
            : p.kind === 0
              ? p.cat.toLowerCase() === category.toLowerCase() &&
                (p.sub || p.cat).toLowerCase() === name.toLowerCase()
              : p.cat.toLowerCase() === name.toLowerCase()),
      ),
      "« " + name + " » est déjà prévu pour ce mois. Modifie la ligne dans Budget ou choisis un autre nom.",
    );
    if (group.kind === 3) {
      if (!line.goal) {
        check(
          !book.goals.some((g) => g.name.toLowerCase() === name.toLowerCase()),
          "Choisis l’objectif existant dans la liste.",
        );
        cents(line.target, true, unit(book.currency));
        check(
          !line.deadline || line.deadline >= full + "-01",
          "Choisis une échéance à partir du mois complet.",
        );
      }
      const destination = line.goal
        ? book.goals.find((g) => g.id === line.goal)?.account
        : line.destination;
      check(
        !destination || destination !== line.account,
        "Le livret et le compte débité doivent être différents.",
      );
    }
  }
}
export function buildMonth(book: Book, lines: DraftLine[], date = today) {
  check(lines.length, "Ajoute au moins une ligne.");
  checkLines(book, lines, date);
  const result = structuredClone(book);
  const { current, full, partial } = periods(date);
  const scale = unit(book.currency);
  const currentPlans = plansFor(book, current);
  const temporary = new Map<string, string>();
  for (const line of lines) {
    const { kind, fixed } = groups[line.group];
    const name = lineName(book, line);
    const category = line.category.trim();
    const cat =
      kind === 3
        ? "Épargne"
        : kind === 0
          ? [...cats, ...result.custom].find((c) => c.toLowerCase() === category.toLowerCase()) || category
          : name;
    const sub = kind === 0 && name.toLowerCase() !== cat.toLowerCase() ? name : undefined;
    let goal = line.goal;
    if (kind === 3 && !goal) {
      goal = uid();
      result.goals.push({
        id: goal,
        name,
        start: 0,
        target: cents(line.target, true, scale),
        date: line.deadline,
        account: line.destination,
        investment: line.investment,
        begin: date,
      });
    }
    if (kind === 0 && !cats.includes(cat) && !result.custom.includes(cat)) result.custom.push(cat);
    const plan: Plan = {
      id: uid(),
      kind,
      cat,
      ...(sub ? { sub } : {}),
      account: line.account,
      goal,
      m: full,
      day: line.day || 0,
      value: cents(line.amount, true, scale),
      fixed,
      rec: line.repeat,
    };
    result.plans.push(plan);
    if (!partial || !line.bridge.trim()) continue;
    const extra = cents(line.bridge, false, scale);
    check(extra >= 0, "Le montant restant doit être positif ou nul.");
    if (!extra) continue;
    const matches = (p: Plan) =>
      kind === 3
        ? p.goal === goal
        : p.cat === cat && (p.sub || "").toLowerCase() === (sub || "").toLowerCase();
    check(
      !currentPlans.some((p) => p.kind === kind && matches(p)),
      "« " + name + " » existe déjà ce mois-ci. Laisse son montant de transition vide.",
    );
    const id = uid();
    temporary.set(id, name);
    result.plans.push({
      ...plan,
      id,
      m: current,
      rec: false,
      value: extra,
      day: plan.day >= Number(date.slice(8)) ? plan.day : 0,
    });
  }
  // Toutes les lignes doivent être connues avant de répartir le journal par dépense.
  if (temporary.size) {
    const amounts = new Map(plansFor(result, current).map((p) => [p.id, p.used + p.pending]));
    for (const plan of result.plans) {
      const name = temporary.get(plan.id);
      if (!name) continue;
      plan.value += amounts.get(plan.id) ?? 0;
      check(plan.value > 0, "Vérifie les remboursements de « " + name + " » dans le journal.");
    }
  }
  return validate(result);
}
