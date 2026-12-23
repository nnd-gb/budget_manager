import { describe, expect, it } from "vitest";
import { blank } from "../src/models/book";
import { displayNames, holder, salaryOptions } from "../src/models/profile";

describe("Personnalisation du budget", () => {
  it("garde un affichage neutre pour les anciens profils vierges", () => {
    const d = blank();
    expect(displayNames(d)).toEqual([]);
    expect(holder(d)).toBe("");
    expect(salaryOptions(d)).toEqual([]);
  });
  it("affiche le pseudo sans révéler le partenaire si le mode couple est désactivé", () => {
    const d = { profile: "  Anaïs  ", partner: "Alex", couple: false };
    expect(displayNames(d)).toEqual(["Anaïs"]);
    expect(salaryOptions(d)).toEqual(["Salaire · Anaïs"]);
  });
  it("distingue les titulaires du compte commun et garde les anciennes sources au changement de nom", () => {
    const d = { ...blank(), profile: "Camille", partner: "Alex", couple: true };
    const oldSource = salaryOptions(d)[0];
    expect(displayNames(d)).toEqual(["Camille", "Alex"]);
    expect([0, 1, 2].map((i) => holder(d, i))).toEqual(["Camille", "Alex", "Commun"]);
    d.profile = "Nora";
    expect(salaryOptions(d)).toEqual(["Salaire · Nora", "Salaire · Alex"]);
    expect(oldSource).toBe("Salaire · Camille");
  });
});
