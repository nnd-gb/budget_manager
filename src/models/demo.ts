import { blank, type Book } from "./book";
import { uid, now, today, shift, last, pad } from "../utils/date";
import { cats } from "./catalog";
export function example(): Book {
  let d = blank();
  d.start = shift(now, -5) + "-01";
  d.couple = true;
  d.profile = "Camille";
  d.partner = "Alex";
  d.accounts = [
    { id: "a", name: "Compte courant", bank: "BNP Paribas", start: 134550, owner: 0, color: 0 },
    {
      id: "b",
      name: "Livret A",
      bank: "Caisse d’Épargne",
      start: 380000,
      owner: 2,
      exclude: true,
      color: 2,
    },
    { id: "c", name: "Revolut", bank: "Compte personnel", start: 32340, owner: 1, color: 1 },
  ];
  d.goals = [
    {
      id: "g",
      account: "b",
      name: "Voyage au Japon",
      target: 350000,
      start: 60000,
      date: shift(now, 8) + "-01",
    },
    {
      id: "h",
      account: "b",
      name: "Fonds de sécurité",
      target: 500000,
      start: 260000,
      date: shift(now, 12) + "-01",
    },
  ];
  for (let i = -5; i <= 0; i++) {
    let m = shift(now, i),
      end = i ? last(m) : +today.slice(8);
    function t(
      day: number,
      name: string,
      kind: number,
      cat: string,
      value: number,
      account = "a",
      to = "",
      goal = "",
    ) {
      d.tx.push({
        id: uid(),
        m,
        date: m + "-" + pad(Math.min(day, end)),
        name,
        kind,
        cat,
        value,
        account,
        to,
        goal,
        debt: "",
        wait: false,
      });
    }
    t(1, "Salaire", 1, "Salaire", [265000, 255000, 291000, 243500, 279000, 285000][i + 5]);
    t(2, "Loyer", 0, "Logement", 89000);
    t(3, "Courses", 0, "Alimentation", 11955);
    t(4, "Pass Navigo", 0, "Transport", 9080);
    t(5, "Cinéma", 0, "Loisirs", 3600, "c");
    t(7, "Virement Revolut", 2, "Transfert", 18000, "a", "c");
    t(8, "Carrefour", 0, "Alimentation", 8340);
    t(
      10,
      "Voyage au Japon",
      3,
      "Épargne",
      [16500, 12000, 32500, 15000, 19500, 30000][i + 5],
      "a",
      "b",
      "g",
    );
    t(12, "Essence", 0, "Transport", 6830);
    t(13, "Concert", 0, "Loisirs", 7100);
    t(14, "Uniqlo", 0, "Shopping", 5970);
    t(15, "Fonds de sécurité", 3, "Épargne", 15000, "a", "b", "h");
    t(17, "Uber", 0, "Transport", 2120, "c");
    t(18, "Spotify Premium", 0, "Musique", 1214, "c");
    t(20, "Monoprix", 0, "Alimentation", 4860);
    t(19, "Cloud", 0, "Abonnements en ligne", 399);
    t(20, "Dépannage", 0, "Imprévus", 4200);
    t(21, "Prêt vélo", 4, "Crédits", 6500);
    Object.assign(d.tx.at(-1)!, { debt: "bike", interest: 500 });
    if (i) {
      t(21, "Shopping", 0, "Shopping", 23000);
      t(23, "Restaurant", 0, "Restaurants", 14800);
      t(25, "Week-end", 0, "Voyages", [34200, 63300, 23800, 70100, 32500][i + 5]);
      t(27, "Mission freelance", 1, "Autres", 22400);
      t(29, "Marché", 0, "Alimentation", 6300);
    }
  }
  d.plans = ["Salaire", ...cats.slice(0, 5), "Épargne"].map((cat, i) => ({
    id: uid(),
    cat,
    value: [285000, 89000, 36000, 23000, 20000, 13000, 45000][i],
    m: now,
    rec: true,
    day: [1, 2, 0, 0, 0, 0, 15][i],
    kind: i === 0 ? 1 : i === 6 ? 3 : 0,
  }));
  d.debts.push({
    id: "bike",
    name: "Prêt vélo",
    target: 180000,
    start: 0,
    rate: 4,
    monthly: 6500,
    day: 21,
    date: shift(now, 24) + "-21",
  });
  for (const a of [...d.accounts, ...d.goals, ...d.debts]) a.begin = d.start;
  for (const t of d.tx) {
    t.fixed = t.cat === "Logement";
    t.created = t.updated = t.date;
  }
  d.plans.forEach((p) => {
    p.m = d.start.slice(0, 7);
    p.fixed = p.cat === "Logement" || p.cat === "Salaire";
  });
  return d;
}
