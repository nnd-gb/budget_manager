import { describe, expect, it } from "vitest";
import { searchGuide } from "../src/services/guideSearch";
import { videos } from "../src/models/videos";

describe("Recherche du guide", () => {
  it.each([
    ["comment réinitialiser mon budget ?", "réinitialiser mon budget"],
    ["je cherche à faire un virement revolut", "transférer ou retirer"],
    ["salaire 28", "arrive le 28"],
    ["mot de passe", "verrouiller"],
    ["remboursement", "remboursement"],
    ["épagrne retirer", "retirer de l’argent"],
    ["sauvegarde", "sauvegarder"],
    ["vidéos romuald", "vidéos de Romuald"],
  ])("classe la réponse pertinente en premier pour %s", (q, expected) => {
    expect(searchGuide(q).answers[0]?.q).toContain(expected);
  });
  it("ouvre le passage précis malgré une inversion de lettres et reconnaît les synonymes", () => {
    expect(searchGuide("loyre").clips[0]).toMatchObject({ video: "03-transactions", time: 12.5 });
    expect(searchGuide("virement revolut").clips[0].title).toBe("Vers Revolut");
    expect(searchGuide("epargne").clips[0].title).toContain("Épargne");
  });
  it("écarte les recherches vides et sans résultat", () => {
    for (const q of ["  ", "comment faire ?", "zzzzzz"])
      expect(searchGuide(q)).toEqual({ answers: [], clips: [] });
  });
  it("indexe les 42 chapitres dans l’ordre de chaque épisode", () => {
    expect(videos.flatMap((v) => v.chapters)).toHaveLength(42);
    for (const v of videos) {
      expect(v.chapters[0].time).toBe(0);
      v.chapters.forEach((c, i) => expect(c.time).toBeLessThan(v.chapters[i + 1]?.time ?? v.duration));
    }
  });
});
