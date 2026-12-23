<script setup lang="ts">
import { ref, computed } from "vue";
import { groups, type DraftLine } from "../services/monthSetup";
import { holder, salaryOptions } from "../models/profile";
import { cats, variableSources } from "../models/catalog";
import type { Book } from "../models/book";
const props = defineProps<{
  line: DraftLine;
  book: Book;
  full: string;
  index: number;
  categories: string[];
}>();
const line = props.line;
const group = groups[line.group];
const active = computed(() => props.book.accounts.filter((a) => !a.archived));
const emit = defineEmits<{ remove: [] }>();
const suggestions = [
  [
    "Salaire",
    ...salaryOptions(props.book),
    "Pension",
    "Retraite",
    "Aides",
    "Allocation",
    "Loyer perçu",
    "Bourse",
  ],
  variableSources,
  [
    "Loyer",
    "Crédit immobilier",
    "Électricité",
    "Eau",
    "Gaz",
    "Internet",
    "Téléphone",
    "Assurance habitation",
    "Assurance auto",
    "Mutuelle",
    "Transport",
    "Netflix",
    "Amazon",
    "Musique",
    "Salle de sport",
    "Logement",
  ],
  [
    "Courses",
    "Restaurants",
    "Carburant",
    "Transports",
    "Santé",
    "Vêtements",
    "Sorties",
    "Vacances",
    "Cadeaux",
    "Musique",
    "Netflix",
    "Amazon",
    "Imprévus",
    "Alimentation",
  ],
  [],
][line.group];
const defaults: Record<string, string> = {
  Loyer: "Logement",
  "Crédit immobilier": "Crédits",
  Électricité: "Énergie",
  Eau: "Logement",
  Gaz: "Énergie",
  Internet: "Téléphonie",
  Téléphone: "Téléphonie",
  "Assurance habitation": "Assurance",
  "Assurance auto": "Assurance",
  Mutuelle: "Santé",
  Netflix: "Abonnements",
  Amazon: "Abonnements",
  Musique: "Loisirs",
  "Salle de sport": "Sport",
  Courses: "Alimentation",
  Carburant: "Transport",
  Transports: "Transport",
  Vêtements: "Shopping",
  Sorties: "Loisirs",
  Vacances: "Voyages",
};
const custom = "__other";
const choice = ref(!line.name || suggestions.includes(line.name) ? line.name : custom);
const categories = computed(() => [
  ...new Set([
    ...cats.filter((c) => c !== "Autres" || line.category === c),
    ...props.book.custom,
    ...props.categories,
  ]),
]);
const category = ref(!line.category || categories.value.includes(line.category) ? line.category : custom);
function selectName() {
  line.name = choice.value === custom ? "" : choice.value;
  if (group.kind === 0 && category.value !== custom) {
    const suggestion = defaults[line.name] || (cats.includes(line.name) ? line.name : "");
    category.value = line.category = suggestion;
  }
}
</script>
<template>
  <fieldset>
    <legend>
      {{ group.kind === 1 ? "Source de revenus" : group.kind === 0 ? "Dépense" : "Objectif" }}
      {{ index + 1 }}
    </legend>
    <button
      class="remove-line"
      type="button"
      @click="emit('remove')"
      :aria-label="'Retirer la ligne ' + (index + 1)"
    >
      <Icon name="X" />Retirer
    </button>
    <template v-if="group.kind !== 3">
      <label
        >{{ group.kind === 1 ? "Source de revenus" : "Nom de la dépense" }}
        <select class="choice" required v-model="choice" @change="selectName">
          <option disabled value="">Choisir dans la liste</option>
          <option v-for="name in suggestions" :value="name">{{ name }}</option>
          <option :value="custom">Autre</option>
        </select></label
      >
      <label v-if="choice === custom"
        >{{ group.kind === 1 ? "Nom de ta source de revenus" : "Nom personnalisé" }}
        <input
          class="custom-name"
          required
          maxlength="60"
          v-model="line.name"
          :placeholder="group.kind === 1 ? 'Ex. Mission de traduction' : 'Ex. Abonnement cinéma'"
      /></label>
      <template v-if="group.kind === 0">
        <label
          >Catégorie
          <select
            class="category"
            required
            v-model="category"
            @change="line.category = category === custom ? '' : category"
          >
            <option disabled value="">Associer une catégorie</option>
            <option v-for="cat in categories" :value="cat">{{ cat }}</option>
            <option :value="custom">Autre · Créer une catégorie</option>
          </select></label
        >
        <label v-if="category === custom"
          >Nouvelle catégorie
          <input
            class="custom-category"
            required
            maxlength="60"
            v-model="line.category"
            placeholder="Ex. Culture numérique"
        /></label>
      </template>
    </template>
    <label v-if="group.kind === 3 && book.goals.length"
      >Objectif<select v-model="line.goal">
        <option value="">Nouvel objectif</option>
        <option v-for="g in book.goals" :value="g.id">{{ g.name }}</option>
      </select></label
    >
    <div class="pair">
      <label v-if="group.kind === 3 && !line.goal"
        >Nom du projet<input required maxlength="60" v-model="line.name" placeholder="Ex. Voyage"
      /></label>
      <label
        >{{ group.kind === 3 ? "À verser" : group.kind === 1 ? "Revenu net prévu" : "Montant prévu" }} ({{
          book.currency
        }})<input class="line-amount" required inputmode="decimal" placeholder="0" v-model="line.amount"
      /></label>
    </div>
    <div class="pair" v-if="group.kind === 3 && !line.goal">
      <label>Montant cible<input required inputmode="decimal" v-model="line.target" /></label>
      <label>Date cible facultative<input type="date" :min="full + '-01'" v-model="line.deadline" /></label>
      <label
        >Compte d’épargne<select v-model="line.destination">
          <option value="">À lier plus tard</option>
          <option v-for="a of active" :value="a.id" :disabled="a.id === line.account">
            {{ a.name }}{{ book.couple ? " · " + holder(book, a.owner) : "" }}
          </option></select
        ><small v-if="line.destination"
          >Tout le solde de ce compte sera exclu de l’accueil et du solde disponible.</small
        ></label
      >
      <label class="check"><input type="checkbox" v-model="line.investment" />Investissement</label>
    </div>
    <div class="pair">
      <label
        >{{ group.kind === 1 ? "Compte crédité" : "Compte débité"
        }}<select required v-model="line.account">
          <option v-for="a in active" :value="a.id">
            {{ a.name }}{{ book.couple ? " · " + holder(book, a.owner) : "" }}
          </option>
        </select></label
      >
      <label
        >Jour facultatif<input type="number" min="1" max="31" placeholder="1 à 31" v-model="line.day"
      /></label>
    </div>
    <label class="check"><input type="checkbox" v-model="line.repeat" />Répéter tous les mois</label>
  </fieldset>
</template>
<style scoped>
fieldset {
  min-width: 0;
  position: relative;
  display: grid;
  gap: 14px;
  padding: 12px 0 18px;
  border-bottom: 1px solid var(--line);
}
.remove-line {
  position: absolute;
  top: -34px;
  right: 0;
  font-size: 13px;
  color: var(--muted);
  gap: 3px;
  min-height: 36px;
}
.remove-line svg {
  width: 15px;
}
.remove-line:hover {
  color: #ffbd81;
}
fieldset {
  margin-top: 24px;
}
label {
  min-width: 0;
}
select {
  max-width: 100%;
  min-width: 0;
}
legend {
  font-weight: 500;
  color: var(--lime);
  padding: 0;
}
.pair {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(185px, 100%), 1fr));
  gap: 12px;
  align-items: end;
}
</style>
