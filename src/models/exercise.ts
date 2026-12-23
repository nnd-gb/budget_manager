import { blank, type Entry } from "./book";
import { today, now } from "../utils/date";

// Exercices éphémères, sans accès à Pinia ni à IndexedDB.
export function exercise(step: number, opening: number, expense: number) {
  const book = blank();
  book.accounts.push({
    id: "current",
    name: "Compte courant",
    start: opening,
    bank: "",
    begin: today,
    color: 0,
  });
  const base: Entry = {
    id: "groceries",
    name: "Courses",
    value: expense,
    kind: 0,
    account: "current",
    to: "",
    goal: "",
    debt: "",
    cat: "Alimentation",
    date: today,
    m: now,
    wait: step === 3,
  };
  if (step >= 2)
    book.plans.push({ id: "food", kind: 0, cat: "Alimentation", value: 8000, m: now, day: 0, rec: false });
  if (step >= 3) book.tx.push(base);
  if (step >= 4) {
    book.accounts.push({
      id: "savings",
      name: "Livret",
      start: 0,
      bank: "",
      begin: today,
      color: 2,
      exclude: true,
    });
    book.goals.push({
      id: "travel",
      name: "Voyage",
      start: 0,
      target: 50000,
      account: "savings",
      date: "",
    });
  }
  if (step >= 5)
    book.tx.push({
      ...base,
      id: "transfer",
      kind: 2,
      name: "Voyage",
      cat: "Épargne",
      to: "savings",
      goal: "travel",
      value: 10000,
    });
  return book;
}
