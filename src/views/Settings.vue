<script setup lang="ts">
import { userName, partnerName } from "../models/profile";
import { ref } from "vue";
import { useUI } from "../composables/ui";
import { currencies, unit } from "../models/catalog";
import { example } from "../models/demo";
import DataTools from "../components/DataTools.vue";
const { db, mode, s, switchMode, edit, iconFor, go, allCats, assistantEnabled, toggleAssistant } = useUI();
const { profile, partner, couple, share, currency, start } = db.value;
const prefs = ref({
  profile: userName(profile),
  partner: partnerName(partner),
  couple,
  share,
  currency,
  start,
});
async function apply() {
  try {
    if (db.value.currency !== prefs.value.currency) {
      if (
        unit(db.value.currency) !== unit(prefs.value.currency) &&
        (db.value.accounts.length ||
          db.value.tx.length ||
          db.value.plans.length ||
          db.value.goals.length ||
          db.value.debts.length ||
          db.value.reminders.length)
      )
        throw Error("Unités monétaires incompatibles avec les montants existants.");
      if (!confirm("Changer la devise sans convertir les montants ?")) return;
    }
    await s.commit({
      ...db.value,
      ...prefs.value,
      profile: prefs.value.profile.trim() || "Moi",
      partner: prefs.value.partner.trim() || "Partenaire",
    });
  } catch (e) {
    s.notify(String(e));
  }
}
function tag(name: string) {
  const t = db.value.tags.find((x) => x.name === name);
  edit("category", {
    name,
    original: true,
    icon: iconFor({ kind: 0, cat: name }),
    subs: t?.subs.join(", ") || "",
  });
}
async function reset() {
  if (confirm("Réinitialiser toutes les données fictives de la démo ?")) {
    try {
      await s.commit(example());
      go(0);
    } catch (e) {
      s.notify(String(e));
    }
  }
}
</script>
<template>
  <section class="stack">
    <article class="panel">
      <h2>{{ mode === "demo" ? "Mode démo" : "Mon espace personnel" }}</h2>
      <p>Les données restent dans ce navigateur. Les deux espaces sont indépendants.</p>
      <div class="row">
        <button class="text" @click="switchMode">
          {{ mode === "demo" ? "Passer à mon budget" : "Ouvrir la démo" }}</button><button
          v-if="mode === 'demo'"
          class="text"
          @click="reset"
        >
          Réinitialiser la démo
        </button>
      </div>
    </article>
    <form class="panel" @submit.prevent="apply">
      <h2>Préférences</h2>
      <div class="two">
        <label
          >Nom d’utilisateur<input
            autocomplete="nickname"
            maxlength="60"
            placeholder="Prénom ou pseudo"
            v-model.trim="prefs.profile" /></label
        ><label>Début du suivi<input type="date" required v-model="prefs.start" /></label>
        <label
          >Devise sans conversion<select v-model="prefs.currency">
            <option v-for="c in currencies">{{ c }}</option>
          </select></label
        >
        <label class="check"><input type="checkbox" v-model="prefs.couple" />Gérer à deux</label>
        <template v-if="prefs.couple"
          ><label
            >Nom du partenaire<input
              maxlength="60"
              placeholder="Prénom ou pseudo"
              v-model.trim="prefs.partner" /></label
          ><label
            >Ma part du commun (%)<input
              type="number"
              min="0"
              max="100"
              required
              v-model="prefs.share" /></label
        ></template>
      </div>
      <p>
        Le sélecteur de mois et d’année détermine l’exercice affiché. Définis la date de suivi avant le
        premier compte.
      </p>
      <button class="primary">Enregistrer les préférences</button>
    </form>
    <article class="panel">
      <h2>Assistant Gabi</h2>
      <label class="check"
        ><input type="checkbox" :checked="assistantEnabled" @change="toggleAssistant" />Afficher le raccourci
        de saisie et les rappels sur cet appareil</label
      >
      <small>Tes rappels restent accessibles dans le calendrier.</small>
    </article>
    <DataTools />
    <article class="panel">
      <div class="head">
        <h2>Catégories</h2>
        <button class="text" @click="edit('category')">Ajouter</button>
      </div>
      <p>Choisis un pictogramme et définis les sous-catégories.</p>
      <div class="tags">
        <button v-for="cat in [...new Set([...allCats, 'Salaire', 'Freelance', 'Aides'])]" @click="tag(cat)">
          <Icon :name="iconFor({ kind: 0, cat })" />{{ cat }}
        </button>
      </div>
    </article>
  </section>
</template>
