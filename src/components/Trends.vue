<script setup lang="ts">
import { computed } from "vue";
import { useUI } from "../composables/ui";
const { annual, month, money, monthText, now } = useUI();
const graphs = [
  ["s", "Épargne nette", "#81d5c9"],
  ["debt", "Capital restant", "#ffbd81"],
] as const;
const periods = computed(() => annual.value.filter((r) => r.m <= now));
function points(key: "s" | "debt") {
  const a = periods.value.map((r) => r[key]);
  const lo = Math.min(...a, 0),
    hi = Math.max(...a, 0);
  return a.map((v, i) => ({
    x: 8 + (i * 384) / 11,
    y: 92 - (80 * (v - lo)) / (hi - lo || 1),
    amount: money(v),
    month: monthText(periods.value[i].m),
  }));
}
</script>
<template>
  <section class="two" v-if="periods.length">
    <article class="panel" v-for="[key, title, color] of graphs">
      <h2>{{ title }} · {{ month.slice(0, 4) }}</h2>
      <svg
        class="annual-chart"
        viewBox="0 0 400 108"
        role="img"
        :aria-label="title + '. Montants mensuels dans le tableau du bilan.'"
      >
        <path d="M8 92H392" stroke="#ffffff30" />
        <polyline
          fill="none"
          :stroke="color"
          stroke-width="2"
          :points="
            points(key)
              .map((p) => p.x + ',' + p.y)
              .join(' ')
          "
        />
        <circle v-for="p in points(key)" :cx="p.x" :cy="p.y" r="4" :fill="color">
          <title>{{ p.month }} · {{ p.amount }}</title>
        </circle>
      </svg>
      <div class="row"><small>Janvier</small><small>Juin</small><small>Décembre</small></div>
    </article>
  </section>
</template>
