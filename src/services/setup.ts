import type { Book } from "../models/book";
import { currencies } from "../models/catalog";
import { today } from "../utils/date";
export function canInitializeBook(d: Book) {
  return [d.accounts, d.tx, d.plans, d.reminders, d.goals, d.debts].every((rows) => rows.length === 0);
}
// La première date et la devise ne peuvent être choisies ici que sur un budget vierge.
export function initializeAccount(d: Book, f: { begin: string; currency: string; exclude?: boolean }) {
  if (typeof f.exclude !== "boolean") throw Error("Choisis si le solde entre dans ton budget.");
  if (!f.begin || f.begin > today) throw Error("Choisis une date de solde au plus tard aujourd’hui.");
  if (canInitializeBook(d)) {
    if (!currencies.includes(f.currency)) throw Error("Devise non reconnue.");
    d.start = f.begin;
    d.currency = f.currency;
  }
}
