import { describe, expect, it } from "vitest";
import { buildMonth, groups, newLine, periods, simulation } from "../src/services/monthSetup";
import { plansFor, summary, totalAt } from "../src/services/finance";

function fixture() {
  const d = simulation();
  d.start = "2024-01-01";
  return d;
}
describe("Préparation du mois", () => {
  it("distingue le premier jour du reste du mois, y compris le 29 février et le changement d’année", () => {
    expect(periods("2024-02-01")).toEqual({ current: "2024-02", partial: false, full: "2024-02" });
    expect(periods("2024-02-02").full).toBe("2024-03");
    expect(periods("2024-02-29").full).toBe("2024-03");
    expect(periods("2024-12-31").full).toBe("2025-01");
  });
  it("crée les cinq types de postes dès le premier sans mouvements bancaires", () => {
    const d = fixture();
    const b = buildMonth(
      d,
      groups.map((_, i) => newLine(i, d, true)),
      "2024-03-01",
    );
    expect(b.plans).toHaveLength(5);
    expect(b.plans.map((p) => p.fixed)).toEqual([true, false, true, false, false]);
    expect(b.goals[0]).toMatchObject({ name: "Voyage", account: "reserve", target: 120000, start: 0 });
    expect(b.plans[4].goal).toBe(b.goals[0].id);
    expect(summary(b, "2024-03").planned).toBe(85000);
    expect(plansFor(b, "2024-04").map((p) => p.cat)).not.toContain("Freelance");
    expect(totalAt(b, "2024-04-30")).toBe(50000);
    expect(b.tx).toEqual([]);
    expect(d.plans).toEqual([]);
    expect(d.goals).toEqual([]);
  });
  it("sépare deux salaires et garde un loyer déjà payé hors de la transition", () => {
    const d = fixture();
    const b = buildMonth(
      d,
      [
        newLine(0, d, true),
        { ...newLine(0, d, true), name: "Salaire partenaire", amount: "1250,50" },
        newLine(2, d, true),
        newLine(3, d, true),
      ],
      "2024-12-23",
    );
    expect(plansFor(b, "2024-12")).toMatchObject([{ cat: "Alimentation", value: 6000, rec: false }]);
    expect(summary(b, "2025-01")).toMatchObject({ incomePlan: 315050, expensePlan: 110000, carry: 50000 });
    expect(b.custom).not.toContain("Salaire partenaire");
    expect(b.plans.some((p) => p.cat === "Salaire partenaire")).toBe(true);
    expect(plansFor(b, "2025-02")).toHaveLength(4);
  });
  it("permet une fin de mois sans prévision et écarte les jours passés", () => {
    const d = fixture(),
      rent = newLine(2, d, true);
    expect(plansFor(buildMonth(d, [rent], "2024-05-10"), "2024-05")).toEqual([]);
    rent.bridge = "20";
    const b = buildMonth(d, [rent], "2024-05-10");
    expect(plansFor(b, "2024-05")[0]).toMatchObject({ day: 0, rec: false, value: 2000 });
    expect(plansFor(b, "2024-06")[0].day).toBe(5);
  });
  it("conserve le complément après déduction des opérations validées et en attente", () => {
    const d = fixture();
    d.tx = [false, true].map((wait) => ({
      id: wait ? "a" : "b",
      name: "Courses",
      date: "2024-02-10",
      m: "2024-02",
      kind: 0,
      cat: "Alimentation",
      account: "current",
      value: 1000,
      to: "",
      debt: "",
      goal: "",
      wait,
    }));
    const b = buildMonth(d, [newLine(3, d, true)], "2024-02-12");
    expect(plansFor(b, "2024-02")[0]).toMatchObject({
      value: 8000,
      used: 1000,
      pending: 1000,
      remaining: 6000,
    });
    expect(b.tx).toEqual(d.tx);
    expect(summary(b, "2024-03").carry).toBe(49000);
  });
  it("refuse les doublons, les écrasements et les montants négatifs sans modifier le budget", () => {
    const d = fixture(),
      line = newLine(3, d, true);
    expect(() => buildMonth(d, [])).toThrow();
    expect(() => buildMonth(d, [line, { ...line, name: " alimentation " }])).toThrow(/distinct/);
    expect(() => buildMonth(d, [{ ...line, bridge: "-1" }], "2024-02-15")).toThrow();
    const b = buildMonth(d, [line], "2024-02-15");
    expect(() => buildMonth(b, [line], "2024-02-15")).toThrow(/déjà prévu/);
    b.plans = b.plans.filter((p) => !p.rec);
    expect(() => buildMonth(b, [line], "2024-02-15")).toThrow(/existe déjà/);
    expect(b.plans).toHaveLength(1);
  });
  it("réutilise un objectif existant sans dupliquer le livret ni l’objectif", () => {
    const d = fixture();
    d.goals.push({ name: "Voyage", id: "goal", start: 0, target: 50000, account: "reserve", date: "" });
    const line = { ...newLine(4, d, true), goal: "goal", bridge: "25" };
    expect(() => buildMonth(d, [{ ...line, account: "reserve" }])).toThrow(/différents/);
    const b = buildMonth(d, [line], "2024-05-10");
    expect(b.goals).toEqual(d.goals);
    expect(b.plans.map((p) => p.goal)).toEqual(["goal", "goal"]);
  });

  it("sépare deux dépenses de la même catégorie dans les prévisions, le réalisé et les attentes", () => {
    const d = fixture();
    const netflix = { ...newLine(2, d, true), name: "Netflix", category: "Abonnements", amount: "15" };
    const amazon = { ...newLine(3, d, true), name: "Amazon", category: "Abonnements", amount: "12" };
    const b = buildMonth(d, [netflix, amazon], "2024-01-01");
    const tx = {
      id: "payment",
      date: "2024-01-05",
      m: "2024-01",
      name: "Prélèvement",
      cat: "Abonnements",
      sub: "Netflix",
      kind: 0,
      value: 1000,
      account: "current",
      to: "",
      goal: "",
      debt: "",
      wait: false,
    };
    b.tx = [
      tx,
      { ...tx, id: "pending", sub: "Amazon", value: 500, wait: true },
      { ...tx, id: "refund", kind: 5, value: 200 },
    ];
    expect(plansFor(b, "2024-01")).toMatchObject([
      { sub: "Netflix", used: 800, pending: 0, remaining: 700 },
      { sub: "Amazon", used: 0, pending: 500, remaining: 700 },
    ]);
    expect(summary(b, "2024-02").expensePlan).toBe(2700);
    expect(() => buildMonth(b, [{ ...netflix, name: " netflix " }], "2024-01-01")).toThrow(/déjà prévu/);
  });
  it("affecte les montants de transition une seule fois entre la ligne générique et une dépense nommée", () => {
    const d = fixture();
    d.tx = [
      {
        id: "payment",
        date: "2024-01-05",
        m: "2024-01",
        name: "NETFLIX",
        cat: "Abonnements",
        kind: 0,
        value: 1200,
        account: "current",
        to: "",
        goal: "",
        debt: "",
        wait: false,
      },
    ];
    const generic = { ...newLine(3, d, true), name: "Abonnements", category: "Abonnements", bridge: "5" };
    const b = buildMonth(d, [generic, { ...generic, name: "Netflix", bridge: "2" }], "2024-01-15");
    expect(plansFor(b, "2024-01")).toMatchObject([
      { used: 0, remaining: 500 },
      { used: 1200, remaining: 200 },
    ]);
  });
  it("réutilise une catégorie personnalisée sans ajouter les noms au catalogue", () => {
    const d = fixture();
    const first = { ...newLine(3, d, true), name: "Cinéma", category: "Culture numérique" };
    const b = buildMonth(
      d,
      [first, { ...first, name: "Concert", category: "culture numérique" }],
      "2024-04-01",
    );
    expect(b.custom).toEqual(["Culture numérique"]);
    expect(b.plans.map((p) => p.cat)).toEqual(["Culture numérique", "Culture numérique"]);
    expect(() => buildMonth(d, [{ ...first, category: " " }])).toThrow(/catégorie/);
  });
});
