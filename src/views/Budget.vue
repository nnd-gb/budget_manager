<script setup lang="ts">
import { computed } from "vue";
import { planKey } from "../services/finance";
import { useUI } from "../composables/ui";
const { page, types, edit, settle, go, sum, percent, money, iconFor, month, plans, summaryNow, db } = useUI();

import { monthText, now, shift } from "../utils/date";
import Overview from "../components/Overview.vue";
import YearTable from "../components/YearTable.vue";
const lines = computed(() => {
  const byKey = new Map<string, (typeof db.value.plans)[number]>();
  for (const p of db.value.plans) {
    if (!p.rec || p.m <= month.value) continue;
    const key = planKey(p);
    if (!byKey.has(key) || byKey.get(key)!.m > p.m) byKey.set(key, p);
  }
  return plans.value.map((p) => ({ ...p, upcoming: p.rec ? byKey.get(planKey(p)) : undefined }));
});
</script>
<template>
  <section v-if="page === 3" class="stack">
    <div class="row budget-actions">
      <button class="text" @click="go(11)"><Icon name="CalendarDays" />Initialiser mon budget</button>
      <button
        class="text"
        v-if="db.plans.length"
        @click="edit('resetPlans', null, { m: month < now ? now : month })"
      >
        <Icon name="RotateCcw" /> Réinitialiser le budget
      </button>
      <button class="text" v-if="shift(now, 1) === month" @click="month = now">
        Revenir au mois en cours
      </button>
      <button
        class="text next-month"
        v-else-if="month === now && db.plans.some((p) => p.m === shift(now, 1))"
        @click="month = shift(now, 1)"
      >
        Voir le budget de {{ monthText(shift(now, 1)).toLowerCase() }} <Icon name="ChevronRight" />
      </button>
    </div>
    <Overview />
    <div class="panel summary">
      <div>
        Reste prévu sur les revenus
        <strong>{{ money(sum(plans, (p) => (p.kind === 1 ? p.value : -p.value))) }}</strong>
      </div>
      <div>
        Reste réel sur les revenus
        <strong>{{ money(summaryNow.left) }}</strong>
      </div>
    </div>
    <div class="panel">
      <div class="head">
        <h2>Prévisions du mois</h2>
        <button class="text" @click="go(4)">Calendrier</button>
      </div>
      <p>Revenus moins dépenses et épargne nette, hors soldes de départ.</p>
      <button
        type="button"
        class="text add-variable"
        @click="edit('plans', null, { kind: 1, cat: 'Prime', fixed: false, rec: false })"
      >
        <Icon name="Plus" />Ajouter un revenu variable
      </button>
      <div v-for="p of lines" :key="p.id" class="line">
        <div class="row budget-actions">
          <div>
            <Icon :name="iconFor(p)" /> {{ p.sub || p.cat }}<small v-if="p.sub">{{ p.cat }}</small>
            {{ db.goals.find((g) => g.id === p.goal)?.name }}
            <small
              >{{
                p.kind === 1
                  ? p.fixed === undefined
                    ? "Revenu"
                    : p.fixed
                      ? "Revenu fixe"
                      : "Revenu variable"
                  : p.fixed
                    ? "Dépense fixe"
                    : types[p.kind]
              }}
              {{ p.original !== p.value ? "· Hors enveloppes dédiées" : "" }} {{ p.rec ? "· Mensuel" : "" }}
              {{ p.day ? "· Le " + p.day : "" }}</small
            >
          </div>
          <div class="budget-actions controls">
            <button
              v-if="p.rec && (!p.until || p.until >= now) && month >= now"
              class="text"
              @click="
                edit('revision', null, {
                  planId: p.id,
                  label: p.sub || db.goals.find((g) => g.id === p.goal)?.name || p.cat,
                  previous: p.original,
                  value: p.original,
                  m: month,
                  until: p.until,
                })
              "
            >
              Changer le montant
            </button>
            <button
              class="text"
              v-if="p.rec && p.m < month"
              @click="edit('plans', null, { ...p, value: p.original, id: undefined, rec: false, m: month })"
            >
              Ce mois seul</button
            ><button class="text" @click="edit('plans', { ...p, value: p.original })">
              {{ p.rec ? "Modifier la série" : "Modifier" }}
            </button>
          </div>
        </div>
        <button v-if="p.upcoming" class="text scheduled-change" @click="month = p.upcoming.m">
          Dès {{ monthText(p.upcoming.m).toLowerCase() }} · {{ money(p.upcoming.value) }}
          <Icon name="ChevronRight" />
        </button>
        <progress
          :aria-label="p.sub || p.cat"
          :max="Math.max(1, p.value)"
          :value="Math.max(0, p.used)"
          :class="{ over: p.kind === 0 && p.used > p.value }"
        ></progress>
        <div class="row">
          <small
            >{{ money(p.used) }} sur {{ money(p.value) }} · Écart {{ money(p.used - p.value) }}
            <b v-if="p.kind === 0 && p.used > p.value" class="warn">Dépassement</b
            ><span v-if="p.pending"> · En attente {{ money(p.pending) }}</span></small
          >
          <button v-if="p.remaining > 0" class="text" @click="settle(p)">Enregistrer le solde</button>
          <small v-else>{{ percent(p.used, p.value) }} %</small>
        </div>
      </div>
      <div class="empty" v-if="!plans.length">
        <button class="text" @click="edit('plans')">Créer une prévision</button>
      </div>
    </div>
    <YearTable :plan="true" />
  </section>
</template>

<style scoped>
.budget-actions {
  flex-wrap: wrap;
  gap: 10px 18px;
}
.scheduled-change {
  margin-top: 8px;
  font-size: 14px;
  color: #82d9ce;
}
.controls {
  display: flex;
  align-items: center;
}
.controls button {
  font-size: 14px;
}
</style>
