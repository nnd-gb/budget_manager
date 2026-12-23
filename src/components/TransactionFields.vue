<script setup lang="ts">
import { computed, ref } from "vue";
import { useUI } from "../composables/ui";
import { cents, matchesExpense, plansFor } from "../services/finance";
import { unit, variableSources } from "../models/catalog";
import { now, today, monthText } from "../utils/date";
const { db, form, types, changeType, money, active, allCats, isTransfer, edit, syncGoal } = useUI();
const initialWait = !!form.value.wait && !!form.value.id;
const showWait = computed(() => initialWait || form.value.date > today || form.value.wait);
const manualDate = ref(false);
function changeDate() {
  const f = form.value;
  manualDate.value = true;
  f.wait = f.date > today || initialWait;
}
const budget = computed(() => {
  const f = form.value,
    book = db.value;
  if (!f.m) return [];
  return plansFor(f.id ? { ...book, tx: book.tx.filter((t) => t.id !== f.id) } : book, f.m);
});
const income = computed(() => form.value.kind === 1);
const saving = computed(() => isTransfer.value && !!form.value.goal);
const ordinary = computed(() => [0, 1, 5].includes(form.value.kind));
const choices = computed(() =>
  budget.value
    .filter((p) => p.kind === (income.value ? 1 : 0))
    .sort((a, b) => Number(!a.remaining) - Number(!b.remaining) || Number(!!a.fixed) - Number(!!b.fixed)),
);
const matched = computed(() => {
  const f = form.value;
  if (saving.value) {
    const target = budget.value.find((p) => p.kind === 3 && p.goal === f.goal);
    return target ?? budget.value.find((p) => p.kind === 3 && !p.goal && p.value > 0);
  }
  if (!ordinary.value) return;
  if (income.value) return choices.value.find((p) => p.cat === (f.cat ?? f.sourceName?.trim()));
  return choices.value.find((p) => matchesExpense(p, f, choices.value));
});
const categories = computed(() => {
  const f = form.value;
  const list = income.value
    ? [
        "Salaire",
        "Aides",
        ...variableSources,
        "Autres",
        ...db.value.tx.filter((t) => t.kind === 1).map((t) => t.cat),
        ...db.value.plans.filter((p) => p.kind === 1).map((p) => p.cat),
      ]
    : allCats.value;
  return [...new Set([...list, f.cat].filter(Boolean) as string[])].filter(
    (c) => !choices.value.some((p) => p.cat === c && !p.sub),
  );
});
const selection = computed(() =>
  form.value.cat === null
    ? "custom"
    : matched.value
      ? "plan:" + matched.value.id
      : form.value.cat
        ? "cat:" + form.value.cat
        : "",
);
function choose(e: Event) {
  const id = (e.target as HTMLSelectElement).value,
    f = form.value;
  const p = choices.value.find((p) => "plan:" + p.id === id);
  if (!f.name || f.name === f.sub) f.name = p?.sub || "";
  f.sub = p?.sub || "";
  f.cat = p?.cat ?? (id === "custom" ? null : id.slice(4));
  f.fixed = !!p?.fixed;
  if (p?.account && active.value.some((a) => a.id === p.account)) f.account = p.account;
}
function changeMonth() {
  const f = form.value;
  if (!f.m || f.id || manualDate.value) return;
  f.date = f.m === now ? today : f.m === db.value.start.slice(0, 7) ? db.value.start : f.m + "-01";
  f.wait = f.date > today;
  if (matched.value) f.fixed = !!matched.value.fixed;
}
function typeChanged() {
  changeType();
  if (ordinary.value) form.value.cat = "";
}
const after = computed(() => {
  if (!matched.value) return;
  let amount = 0;
  try {
    if (form.value.value) amount = cents(form.value.value, true, unit(db.value.currency));
  } catch {
    return;
  }
  return (
    matched.value.value -
    matched.value.used -
    matched.value.pending +
    ([5, 6].includes(form.value.kind) ? amount : -amount)
  );
});
const caption = computed(() => {
  if (after.value === undefined) return "";
  if (after.value < 0) return income.value || saving.value ? "En plus du prévu" : "Dépassement";
  if (saving.value) return "Reste à épargner";
  if (income.value) return "Reste à recevoir";
  return form.value.value ? "Reste après saisie" : "Reste à dépenser";
});
</script>
<template>
  <div class="pair">
    <label
      >Type<select v-model="form.kind" @change="typeChanged">
        <option v-for="(t, i) in types" :value="i">{{ t }}</option>
      </select></label
    >
    <label
      >Mois budgétaire<input
        required
        type="month"
        :min="db.start.slice(0, 7)"
        v-model="form.m"
        @change="changeMonth"
    /></label>
  </div>
  <template v-if="ordinary">
    <label
      >{{ income ? "Source de revenus" : "Dépense ou catégorie" }}
      <select :value="selection" :required="form.cat !== null" @change="choose">
        <option value="" disabled>Choisir…</option>
        <optgroup v-if="choices.length && form.m" :label="'Prévu · ' + monthText(form.m)">
          <option v-for="p in choices" :key="p.id" :value="'plan:' + p.id">
            {{ p.sub ? p.sub + " · " : "" }}{{ p.cat }} —
            {{ p.remaining ? "reste " + money(p.remaining) : income ? "reçu" : "budget atteint" }}
          </option>
        </optgroup>
        <optgroup :label="income ? 'Autres sources' : 'Autres dépenses'">
          <option v-for="cat in categories" :value="'cat:' + cat">{{ cat }}</option>
          <option v-if="income" value="custom">Autre · Nom personnalisé</option>
        </optgroup>
      </select>
    </label>
    <label v-if="income && form.cat === null"
      >Nom de la source<input
        required
        maxlength="60"
        v-model.trim="form.sourceName"
        placeholder="Ex. Missions photo"
    /></label>
  </template>
  <label
    >Montant ({{ db.currency }})<input required v-model="form.value" inputmode="decimal" placeholder="0,00"
  /></label>
  <div v-if="matched && after !== undefined" class="preview" aria-live="polite">
    <small
      >Prévu {{ money(matched.value) }} · {{ income ? "Reçu" : saving ? "Épargné" : "Dépensé" }}
      {{ money(matched.used)
      }}<template v-if="matched.pending"> · En attente {{ money(matched.pending) }}</template></small
    >
    <b :class="{ warn: after < 0 && !income && !saving }">{{ caption }} · {{ money(Math.abs(after)) }}</b>
  </div>
  <small v-else-if="ordinary && form.cat && !matched">Aucune prévision pour cette ligne ce mois-ci.</small>
  <label v-if="form.kind === 4"
    >Dont intérêts<input inputmode="decimal" required v-model="form.interest"
  /></label>
  <div class="pair account-date">
    <label>
      {{ isTransfer ? "Compte à débiter" : "Compte" }}
      <select
        required
        v-model="form.account"
        @change="form.to === form.account && (form.to = active.find((a) => a.id !== form.account)?.id)"
      >
        <option v-for="a of active" :value="a.id">{{ a.name }}</option>
      </select>
    </label>
    <label>Date réelle<input type="date" required v-model="form.date" @change="changeDate" /></label>
  </div>
  <template v-if="isTransfer">
    <label>
      Compte à créditer
      <select required v-model="form.to">
        <option :disabled="a.id === form.account" v-for="a of active" :value="a.id">
          {{ a.name }}
        </option>
      </select>
    </label>
    <button type="button" class="text" v-if="active.length < 2" @click="edit('accounts')">
      Créer un deuxième compte
    </button>
    <label v-if="db.goals.length || form.kind !== 2">
      {{ form.kind === 2 ? "Affecter aussi à une épargne" : "Objectif" }}
      <select :required="form.kind !== 2" v-model="form.goal" @change="syncGoal">
        <option v-if="form.kind === 2" value="">Aucune affectation</option>
        <option v-for="g of db.goals" :value="g.id">{{ g.name }}</option>
      </select>
    </label>
    <button type="button" class="text" v-if="!db.goals.length && form.kind !== 2" @click="edit('goals')">
      Créer un objectif
    </button>
  </template>
  <template v-if="form.kind === 4">
    <label>
      Dette
      <select required v-model="form.debt">
        <option v-for="d of db.debts" :value="d.id">{{ d.name }}</option>
      </select>
    </label>
    <button type="button" class="text" v-if="!db.debts.length" @click="edit('debts')">Créer une dette</button>
  </template>

  <label v-if="showWait" class="check"
    ><input type="checkbox" v-model="form.wait" :disabled="form.date > today" />En attente · exclu du
    solde</label
  >
  <details>
    <summary>Libellé, notes et autres options</summary>
    <label>Libellé facultatif<input v-model="form.name" maxlength="90" /></label>
    <label v-if="ordinary"
      >Sous-catégorie<input list="subs" v-model="form.sub" /><datalist id="subs">
        <option v-for="sub of db.tags.find((c) => c.name === form.cat)?.subs" :value="sub" /></datalist
    ></label>
    <template v-if="form.kind === 0">
      <label class="check"><input type="checkbox" v-model="form.fixed" />Dépense fixe</label>
      <label class="check"
        ><input type="checkbox" v-model="form.pleasure" />Plaisir (sinon obligatoire)</label
      >
    </template>
    <label v-if="!showWait" class="check"><input type="checkbox" v-model="form.wait" />En attente</label>
    <label>Notes<input v-model="form.notes" maxlength="250" /></label>
    <small>La date réelle suit ton relevé. Le mois budgétaire indique quelle prévision utiliser.</small>
  </details>
</template>
<style scoped>
.pair {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.3fr);
  gap: 12px;
}
.account-date {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
@media (max-width: 480px) {
  .pair input {
    font-size: 14px;
    padding: 0 6px;
  }
  .pair select {
    font-size: 14px;
    padding-left: 9px;
  }
}
@media (max-width: 359px) {
  .pair {
    grid-template-columns: 1fr;
  }
}
.preview {
  display: grid;
  gap: 6px;
  border-radius: 14px;
  background: #b9ed9110;
  border: 1px solid #b9ed912c;
  padding: 12px 14px;
  font-size: 15px;
  color: var(--lime);
}
summary {
  cursor: pointer;
  color: var(--lime);
  font-size: 14px;
}
details > * + * {
  margin-top: 13px;
}
</style>
