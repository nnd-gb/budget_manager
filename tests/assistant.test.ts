import { describe, expect, it } from "vitest";
import { blank } from "../src/models/book";
import { prepare, agenda } from "../src/services/assistant";
import { validate } from "../src/services/validate";
const today = "2026-12-30";
function book() {
  const b = blank();
  b.start = "2026-11-01";
  b.accounts = [
    { id: "a", name: "Courant", bank: "", start: 20000, color: 0 },
    { id: "b", name: "Revolut", bank: "", start: 0, color: 1 },
    { id: "c", name: "Livret A", bank: "", start: 0, color: 2, exclude: true },
  ];
  b.plans = [
    { id: "food", m: "2026-11", cat: "Alimentation", value: 15000, day: 0, rec: true, kind: 0 },
    {
      id: "rent",
      m: "2026-11",
      cat: "Logement",
      sub: "Loyer",
      value: 40000,
      day: 2,
      rec: true,
      kind: 0,
      fixed: true,
    },
    {
      id: "music",
      m: "2026-11",
      cat: "Loisirs",
      sub: "Spotify",
      value: 900,
      day: 30,
      rec: true,
      kind: 0,
      account: "b",
    },
  ];
  return b;
}
describe("Gabi", () => {
  it("prépare un achat sans l’enregistrer", () => {
    const b = book();
    const draft = prepare(b, "25,40 € de courses sur Revolut hier", "expense", today);
    expect(draft.fields).toMatchObject({
      kind: 0,
      cat: "Alimentation",
      value: 2540,
      date: "2026-12-29",
      account: "b",
      name: "courses",
      wait: false,
    });
    expect(draft.plan?.remaining).toBe(15000);
    expect(b.tx).toEqual([]);
  });
  it("privilégie une ligne du budget et son compte sur les catégories proposées", () => {
    expect(prepare(book(), "Spotify 9", "expense", today).fields).toMatchObject({
      cat: "Loisirs",
      sub: "Spotify",
      account: "b",
    });
    expect(prepare(book(), "loyer 400 dans 3 jours", "expense", today).fields).toMatchObject({
      date: "2027-01-02",
      m: "2027-01",
      wait: true,
      fixed: true,
    });
  });
  it("laisse une catégorie inconnue au choix et respecte les devises sans centimes", () => {
    const b = book();
    b.currency = "XAF";
    expect(prepare(b, "Kiosque 500", "expense", today).fields).toMatchObject({ value: 500, cat: "" });
    expect(() => prepare(b, "500,04", "expense", today)).toThrow();
  });
  it("prépare un revenu", () => {
    expect(prepare(book(), "Salaire 1 100", "income", today).fields).toMatchObject({
      value: 110000,
      cat: "Salaire",
      kind: 1,
    });
  });
  it.each(["loyer 400 et courses 50", "courses -4", "livret A 20", "Essence 2,055", "resto 0", "10 $"])(
    "n’enregistre pas une saisie invalide %s",
    (text) => {
      expect(() => prepare(book(), text, "expense", today)).toThrow();
    },
  );
  it("prépare un rappel sans transaction", () => {
    expect(prepare(book(), "rappelle-moi de payer le loyer demain", "expense", today)).toEqual({
      action: "reminder",
      fields: { date: "2026-12-31", name: "payer le loyer" },
    });
  });
  it("calcule le prochain jour du mois sans décaler un 31 au début du mois suivant", () => {
    expect(prepare(book(), "Rappelle-moi le 5 de payer le loyer", "expense", today).fields).toEqual({
      name: "payer le loyer",
      date: "2027-01-05",
    });
    expect(prepare(book(), "Assurance le 31", "reminder", "2027-02-01").fields.date).toBe("2027-03-31");
    expect(() => prepare(book(), "Assurance le 32", "reminder", today)).toThrow();
  });
  it("regroupe deux mois et distingue les rappels traités, prévisions et débits en attente", () => {
    const b = book();
    b.reminders = [
      { id: "r", date: "2026-12-03", name: "Assurance", value: 0 },
      { id: "s", date: today, name: "EDF", value: 0, done: true },
      { id: "t", date: "2027-01-07", name: "Billet", value: 0 },
    ];
    b.tx = [
      {
        id: "x",
        date: today,
        m: "2026-12",
        kind: 0,
        account: "b",
        cat: "Loisirs",
        sub: "Spotify",
        value: 900,
        goal: "",
        debt: "",
        to: "",
        name: "Spotify",
        wait: true,
      },
    ];
    expect(agenda(b, today).map((i) => [i.type, i.date])).toEqual([
      ["reminder", "2026-12-03"],
      ["pending", today],
      ["plan", "2027-01-02"],
    ]);
    b.tx[0].wait = false;
    b.reminders[0].done = true;
    expect(agenda(b, today).map((i) => i.type)).toEqual(["plan"]);
    b.tx[0].wait = true;
    expect(() => validate(b)).not.toThrow();
    expect(() =>
      validate({ ...b, reminders: [{ ...b.reminders[0], done: "oui" as unknown as boolean }] }),
    ).toThrow();
  });
});
