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
  db,
} = useUI();
import { computed } from "vue";
const homeAccounts = computed(() => availableAccounts.value.filter((a) => !a.archived));
</script>
<template>
  <div class="dashboard" v-if="!page || page === 1">
    <section class="panel ledger" :class="{ full: page }">
      <div class="head" v-if="!page">
        <h2>Transactions récentes</h2>
        <button class="text" @click="go(1)">Voir tout</button>
      </div>
      <div v-else class="filters">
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
      <div class="row sort" v-if="page">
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
