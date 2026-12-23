<script setup lang="ts">
import { holder } from "../models/profile";
import { useUI } from "../composables/ui";
const { page, edit, listFor, short, money, dateLimit, accounts, availableIds, total, db } = useUI();
</script>
<template>
  <section v-if="page === 2" class="stack">
    <div class="panel summary">
      <div>
        Solde disponible au {{ short(dateLimit) }}
        <strong>{{ money(total) }}</strong>
        <small v-if="accounts.length > availableIds.size">Hors épargne et réserves</small>
      </div>
      <button class="outline" @click="edit('tx', null, { kind: 2 })">
        <Icon name="ArrowLeftRight"></Icon>
        Transfert
      </button>
    </div>
    <div class="two">
      <article v-for="a of accounts" class="panel">
        <div class="head">
          <h2>{{ a.name }} {{ a.archived ? "· Archivé" : "" }}</h2>
          <button class="circle" aria-label="Modifier le compte" @click="edit('accounts', a)">
            <Icon name="Pencil"></Icon>
          </button>
        </div>
        <p v-if="holder(db, a.owner)" class="holder">
          Titulaire · <bdi>{{ holder(db, a.owner) }}</bdi>
        </p>
        <p v-if="a.bank">{{ a.bank }}</p>
        <strong>{{ money(a.balance) }}</strong>
        <p>
          Solde initial au {{ a.begin || db.start }} · {{ money(a.start) }}
          <br />
          En attente · {{ money(a.pending) }}<br />Prévision avec attentes et plans liés ·
          {{ money(a.balance + a.pending + a.upcoming) }}<br />{{
            availableIds.has(a.id)
              ? "Inclus dans le solde disponible"
              : db.goals.some((g) => g.account === a.id)
                ? "Épargne · Hors solde disponible"
                : "Réserve · Hors solde disponible"
          }}
        </p>
        <button class="text bottom" @click="listFor({ account: a.id, all: true })">
          Voir les transactions
        </button>
      </article>
    </div>
    <p v-if="!accounts.length">Ajoute un premier compte pour enregistrer tes opérations.</p>
  </section>
</template>

<style scoped>
.holder {
  overflow-wrap: anywhere;
}
</style>
