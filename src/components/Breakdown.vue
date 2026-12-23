<script setup lang="ts">
import { computed, ref } from "vue";
import { useUI } from "../composables/ui";
import { stats } from "../services/finance";
const { db, month, money, sum, percent, out, inc, shift, s, listFor } = useUI();
const year = ref(false);
const scope = computed(() => month.value.slice(0, year.value ? 4 : 7));
const entries = (m: string) => db.value.tx.filter((t) => !t.wait && t.m.startsWith(m));
const current = computed(() => entries(scope.value));
const totals = computed(() => stats(current.value));
const previous = computed(() =>
  stats(entries(year.value ? String(+scope.value - 1) : shift(month.value, -1))),
);
</script>
<template>
  <article class="panel">
    <div class="head">
      <h2>Comparaison</h2>
      <button class="text" @click="year = !year">{{ year ? "Voir le mois" : "Voir l’année" }}</button>
    </div>
    <p>{{ scope }} · Écart avec {{ year ? "l’année précédente" : "le mois précédent" }}</p>
    <div class="row line" v-for="(label, k) of { i: 'Revenus', e: 'Dépenses', s: 'Épargne' }">
      {{ label }} <b>{{ money(totals[k]) }}</b><small>{{ money(totals[k] - previous[k]) }}</small>
    </div>
    <p>Taux d’épargne · {{ totals.i ? percent(totals.s, totals.i) + " %" : "—" }}</p>
    <p>
      Obligatoire
      {{
        money(
          sum(
            current.filter((t) => !t.pleasure),
            out,
          ),
        )
      }}
      · Plaisir
      {{
        money(
          sum(
            current.filter((t) => t.pleasure),
            out,
          ),
        )
      }}
    </p>
    <p>
      Fixes et crédits
      {{
        money(
          sum(
            current.filter((t) => t.fixed || t.kind === 4),
            out,
          ),
        )
      }}
      · Variables
      {{
        money(
          sum(
            current.filter((t) => !t.fixed && t.kind !== 4),
            out,
          ),
        )
      }}
    </p>
  </article>
  <div class="two">
    <article class="panel" v-for="(fn, i) of [out, inc]">
      <h2>{{ i ? "Revenus" : "Dépenses" }} · {{ scope }}</h2>
      <div class="line" v-for="c in s.group(fn, scope)">
        <button class="row" @click="listFor({ cat: c.cat, year: year ? scope : '', all: year })">
          {{ c.cat }}<b>{{ money(c.value) }}</b>
        </button>
        <progress
          :aria-label="c.cat"
          :value="Math.max(0, c.value)"
          :max="
            Math.max(
              1,
              sum(s.group(fn, scope), (r) => Math.max(0, r.value)),
            )
          "
        />
      </div>
      <p v-if="!s.group(fn, scope).length">Aucun mouvement</p>
    </article>
  </div>
</template>
