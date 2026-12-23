import type { Book } from "./book";

type Profile = Pick<Book, "profile" | "partner" | "couple">;

// « Moi » et « Partenaire » sont les libellés historiques des profils vierges.
export const userName = (profile: string) => (profile.trim() === "Moi" ? "" : profile.trim());
export const partnerName = (partner: string) => (partner.trim() === "Partenaire" ? "" : partner.trim());

export function displayNames(book: Profile) {
  const name = userName(book.profile);
  const partner = book.couple ? partnerName(book.partner) : "";
  return name && partner && name !== partner ? [name, partner] : [name].filter(Boolean);
}

export function holder(book: Profile, owner = 0) {
  if (!book.couple) return userName(book.profile);
  return [book.profile, book.partner, "Commun"][owner];
}

export function salaryOptions(book: Profile) {
  return displayNames(book).map((name) => "Salaire · " + name);
}
