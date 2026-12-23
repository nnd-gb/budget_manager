<script setup lang="ts">
import { useUI } from "../composables/ui";
const {
  page,
  types,
  edit,
  go,
  listFor,
  short,
  money,
  aname,
  iconFor,
  accounts,
  availableAccounts,
  filter,
  transactions,
  recent,
  plans,
  month,
  monthText,
  shift,
  now,
  db,
} = useUI();
import { computed, ref } from "vue";
const homeAccounts = computed(() => availableAccounts.value.filter((a) => !a.archived));
const expanded = ref(false);
const filtered = computed(
  () =>
    !!(
      filter.value.q ||
      filter.value.cat ||
      filter.value.account ||
      filter.value.type !== "" ||
      filter.value.all ||
      filter.value.sort !== "recent"
    ),
);
function toggleFilters() {
  if (filtered.value || expanded.value) {
    Object.assign(filter.value, {
      q: "",
      cat: "",
      account: "",
      type: "",
      sort: "recent",
      all: false,
      year: "",
    });
    expanded.value = false;
  } else expanded.value = true;
}
const nextMonth = computed(() => shift(month.value, 1));
const nextPrepared = computed(
  () =>
    month.value === now &&
    !plans.value.some((p) => p.kind === 0) &&
    db.value.plans.some((p) => p.m === nextMonth.value && p.kind === 0),
);
const suggestions = computed(() =>
  plans.value
    .filter((p) => p.kind === 0 && p.remaining > 0)
    .sort((a, b) => Number(!!a.fixed) - Number(!!b.fixed))
    .slice(0, 3),
);
</script>
<template>
  <div class="dashboard" v-if="!page || page === 1">
    <section v-if="page && !filtered && suggestions.length" class="panel full shortcuts">
      <div class="head">
        <h2>Dépenses prévues</h2>
        <button class="text" @click="go(3)">Voir le budget</button>
      </div>
      <div class="quick">
        <button
          v-for="p in suggestions"
          :key="p.id"
          @click="
            edit('tx', null, {
              cat: p.cat,
              sub: p.sub || '',
              name: p.sub || '',
              fixed: !!p.fixed,
              ...(p.account && accounts.some((a) => a.id === p.account && !a.archived)
                ? { account: p.account }
                : {}),
            })
          "
        >
          <Icon :name="iconFor(p)" /><span
            >{{ p.sub || p.cat }}<small>Reste {{ money(p.remaining) }} sur {{ money(p.value) }}</small></span
          ><Icon name="Plus" />
        </button>
      </div>
    </section>
    <button v-if="page && !filtered && nextPrepared" class="text full" @click="month = nextMonth">
      Voir les dépenses prévues pour {{ monthText(nextMonth).toLowerCase() }} <Icon name="ChevronRight" />
    </button>
    <section class="panel ledger" :class="{ full: page }">
      <div class="head" v-if="!page">
        <h2>Transactions récentes</h2>
        <button class="text" @click="go(1)">Voir tout</button>
      </div>
      <div v-else class="head">
        <h2>{{ filter.all ? filter.year || "Tous les mois" : monthText(month) }}</h2>
        <button class="text" :aria-expanded="expanded || filtered" @click="toggleFilters">
          {{ filtered ? "Effacer les filtres" : expanded ? "Fermer les filtres" : "Rechercher et filtrer" }}
        </button>
      </div>
      <div v-if="page && (expanded || filtered)" class="filters">
        <label>
          <input type="search" v-model="filter.q" placeholder="Rechercher…" aria-label="Rechercher" />
        </label>
        <select aria-label="Type" v-model="filter.type">
          <option value="">Tous les types</option>
          <option v-for="(t, i) in types" :value="i">{{ t }}</option>
          <option value="wait">En attente</option>
        </select>
        <select v-model="filter.account" aria-label="Compte">
          <option value="">Tous les comptes</option>
          <option v-for="a of accounts" :value="a.id">{{ a.name }}</option>
        </select>
        <select aria-label="Catégorie" v-model="filter.cat">
          <option value="">Toutes les catégories</option>
          <option v-for="c in [...new Set(db.tx.map((t) => t.cat))]">{{ c }}</option>
        </select>
      </div>
      <div class="row sort" v-if="page && (expanded || filtered)">
        <label class="check"
          ><input type="checkbox" v-model="filter.all" @change="filter.year = ''" />{{
            filter.year || "Tous les mois"
          }}</label
        ><select aria-label="Tri" v-model="filter.sort">
          <option value="recent">Plus récentes</option>
          <option value="old">Plus anciennes</option>
          <option value="amount">Montant décroissant</option>
        </select>
      </div>
      <button v-for="t in page ? transactions : recent" :key="t.id" class="item" @click="edit('tx', t)">
        <span class="badge" :class="'k' + t.kind"><Icon :name="iconFor(t)"></Icon></span>
        <span class="stretch">
          {{ t.name || t.cat }}
          <small>
            {{ t.wait ? "En attente · " : ""
            }}{{ t.sub ? t.cat + " · " + t.sub : t.to ? aname(t.account) + " → " + aname(t.to) : t.cat }}
            <span class="tinydate"
              >· {{ short(t.date) }} {{ page && filter.all ? t.date.slice(0, 4) : "" }}</span
            >
          </small>
        </span>
        <span class="date">{{ short(t.date) }} {{ page && filter.all ? t.date.slice(0, 4) : "" }}</span>
        <b :class="{ lime: [1, 5].includes(t.kind) }">
          {{ [1, 5].includes(t.kind) ? "+ " : [0, 4].includes(t.kind) ? "− " : "" }}{{ money(t.value) }}
        </b>
      </button>
      <div class="empty" v-if="!(page ? transactions : recent).length">
        Aucune transaction pour cette sélection.
        <button class="text" @click="edit('tx')">Ajouter une transaction</button>
      </div>
    </section>
    <section class="panel" v-if="!page">
      <div class="head">
        <h2>Comptes disponibles</h2>
        <button class="circle" @click="edit('accounts')" aria-label="Ajouter un compte">
          <Icon name="Plus"></Icon>
        </button>
      </div>
      <button v-for="a of homeAccounts" :key="a.id" class="item" @click="listFor({ account: a.id })">
        <span class="bank" :class="'c' + a.color"></span>
        <span class="stretch">
          {{ a.name }}
          <small>{{ a.bank }}</small>
        </span>
        <b>{{ money(a.balance) }}</b>
      </button>
      <div v-if="!accounts.length" class="empty">
        Commence avec le solde de ton compte.
        <button class="text" @click="edit('accounts')">Créer mon premier compte</button>
      </div>
      <template v-else>
        <p v-if="!homeAccounts.length">Aucun compte disponible pour les dépenses.</p>
        <button class="text bottom" @click="go(2)">Voir tous mes comptes</button>
      </template>
    </section>
  </div>
</template>

<style scoped>
.head {
  flex-wrap: wrap;
}
.quick {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(224px, 100%), 1fr));
  gap: 10px;
}
.quick button {
  padding: 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: #b9ed9109;
  border: 1px solid #b9ed912b;
  border-radius: 16px;
  text-align: left;
}
.quick button:hover {
  border-color: var(--lime);
}
.quick svg {
  color: var(--lime);
  flex: none;
}
.quick span {
  flex: 1;
  overflow-wrap: anywhere;
  min-width: 0;
}
.quick small {
  margin-top: 5px;
}
</style>
