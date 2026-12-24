import { topics } from "../models/guide";
import { videos } from "../models/videos";
import { labels } from "../models/catalog";

const ignored = new Set(
  "a ai au aux avec c ca ce ces cet cette comment d dans de des du en est et faire il j je l la le les ma me mes mon ne on ou par pas peux pour pourquoi qu quand que quel quelle quels quelles qui s sa se ses si son sur t ta te tes ton tu un une va veux y puis dois peut puisje svp cherche recherche voudrais savoir aimerais".split(
    " ",
  ),
);
const aliases: Record<string, string> = Object.create(null);
for (const group of [
  "salaire salaires paie paye remuneration",
  "epargne epargner economiser economies epargnes",
  "modifier changer corriger editer modification ajuster",
  "creer creation ajouter ouvrir nouvel nouveau ajout",
  "supprimer suppression enlever effacer archiver",
  "reinitialiser reinitialisation reset remettre",
  "initialiser initialisation demarrer debut commencer commence preparer",
  "achat depense depenser achats depenses paiement paiements",
  "virement transfere transferer transfert transferts virements",
  "operation transaction operations transactions",
  "sauvegarder sauvegarde exporter export copie backup",
  "restaurer importer import restauration recuperer",
  "graphe graphique graphiques graphes analyses analyse courbe repartition",
  "revenu revenus rentree rentrees",
  "pret emprunt dette credit credits dettes prets",
  "motdepasse verrouiller securite proteger chiffrement chiffrer",
  "loyer logement loyers",
  "prevision budget previsions budgets planning planifier",
  "courses alimentation supermarche",
  "calendrier echeance echeances rappel rappels",
  "compte comptes banque bancaire banques",
  "video videos film episode episodes tuto tutoriels tutoriel",
  "objectif objectifs projet projets",
  "enregistrer saisir noter saisie",
  "abonnement abonnements netflix amazon",
  "parents familiale parental",
  "retirer retrait reprendre",
  "livret livrets",
  "journal historique",
  "solde soldes disponible disponibilites",
]) {
  const terms = group.split(" ");
  for (const term of terms) aliases[term] = terms[0];
}
function tokens(s: string) {
  const clean = s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/œ/g, "oe")
    .replace(/mot de passe/g, "motdepasse");
  return [...new Set((clean.match(/[a-z0-9]+/g) ?? []).filter((w) => !ignored.has(w)))];
}
// Une faute de frappe, y compris deux caractères intervertis.
function typo(a: string, b: string) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length !== b.length)
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}
function match(a: string, b: string) {
  if (a === b) return 10;
  if (aliases[a] && aliases[a] === aliases[b]) return 8;
  if (a.length >= 3 && b.startsWith(a)) return 7;
  if (a.length >= 5 && a.startsWith(b) && b.length >= 4) return 6;
  return typo(a, b) ? 5 : 0;
}
function index<T>(value: T, title: string, detail: string, context: string) {
  return { value, fields: [tokens(title), tokens(detail), tokens(context)] };
}
const articles = topics.flatMap((topic) =>
  topic.articles.map((a) => index(a, a.q, a.steps.join(" "), topic.title + " " + labels[a.page])),
);
const chapters = videos.flatMap((video) =>
  video.chapters.map((chapter) =>
    index(
      { ...chapter, video: video.id },
      chapter.title,
      chapter.description,
      video.title + " vidéo Romuald",
    ),
  ),
);
export function searchGuide(query: string) {
  const words = tokens(query).slice(0, 12);
  function rank<T>(list: ReturnType<typeof index<T>>[]) {
    if (!words.length) return [];
    return list
      .map(({ value, fields }) => {
        const scores = words.map((w) =>
          Math.max(
            ...fields.map(
              (field, i) => field.reduce((best, t) => Math.max(best, match(w, t)), 0) * [3, 1, 0.6][i],
            ),
          ),
        );
        const hits = scores.filter(Boolean).length;
        return { value, hits, score: scores.reduce((a, b) => a + b, 0) };
      })
      .filter((r) => r.hits >= Math.max(1, Math.ceil(words.length * 0.5)))
      .sort((a, b) => b.hits - a.hits || b.score - a.score)
      .filter((r, _, all) => r.hits === all[0].hits)
      .map((r) => r.value);
  }
  return { answers: rank(articles), clips: rank(chapters).slice(0, 3) };
}
