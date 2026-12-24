<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useUI } from "../composables/ui";
import { expenseReport } from "../services/planning";
const { db, month, money, monthText, go, listFor, short } = useUI();
const report = computed(() => expenseReport(db.value, month.value));
const colors = [
  "#bcea98",
  "#82d9ce",
  "#ffc27a",
  "#bfacf4",
  "#ef97a9",
  "#83b6fc",
  "#dfd573",
  "#bbbaaa",
  "#f59867",
  "#a4c6bf",
  "#d2b88a",
  "#ae9acf",
];
const metrics = [
  ["budget", "Prévu"],
  ["spent", "Dépensé"],
] as const;
type Metric = (typeof metrics)[number][0];
const expanded = ref(false);
const day = ref(0);
watch(
  report,
  (r) => {
    day.value = r.elapsed || r.days;
    expanded.value = false;
  },
  { immediate: true },
);
const sample = computed(() => report.value.timeline[day.value]);
const difference = computed(() => sample.value.budget - sample.value.spent);
const hasReal = computed(() => day.value <= report.value.elapsed);
const chart = computed(() => {
  const { timeline, elapsed, days } = report.value;
  const values = timeline.flatMap((p) => (p.day <= elapsed ? [p.budget, p.spent] : [p.budget]));
  const lo = Math.min(0, ...values),
    hi = Math.max(0, ...values);
  const x = (day: number) => 8 + (day / days) * 404;
  const y = (v: number) => 160 - ((v - lo) / (hi - lo || 1)) * 144;
  const path = (key: Metric) =>
    timeline
      .slice(0, key === "spent" ? elapsed + 1 : undefined)
      .map((p) => (p.day ? "H" + x(p.day) + "V" + y(p[key]) : "M8 " + y(p[key])))
      .join(" ");
  return { x, y, path };
});
const positive = computed(() =>
  Object.fromEntries(
    metrics.map(([key]) => [key, report.value.categories.reduce((v, r) => v + Math.max(0, r[key]), 0)]),
  ),
);
</script>
<template>
  <div class="two spending">
    <article class="panel">
      <div class="head">
        <h2>Répartition des dépenses</h2>
        <Icon name="ChartPie" />
      </div>
      <small>{{ monthText(month) }} · Budget et dépenses par catégorie</small>
      <template v-if="report.categories.length">
        <div v-for="[key, label] of metrics" :key="key" class="distribution">
          <div class="row">
            {{ label }}<b>{{ money(report.total[key]) }}</b>
          </div>
          <div class="bar" role="img" :aria-label="label + ' par catégorie, détail ci-dessous'">
            <template v-for="(row, i) in report.categories" :key="row.cat">
              <span
                v-if="row[key] > 0"
                :style="{
                  background: colors[i % colors.length],
                  width: (100 * row[key]) / positive[key] + '%',
                }"
                :title="row.cat + ' · ' + money(row[key])"
              ></span>
            </template>
          </div>
        </div>
        <div class="legend">
          <small>Catégorie</small><small>Prévu</small><small>Dépensé</small>
          <template v-for="(r, i) in report.categories.slice(0, expanded ? undefined : 5)" :key="r.cat">
            <button @click="listFor({ cat: r.cat })">
              <i :style="{ background: colors[i % colors.length] }"></i>{{ r.cat }}
            </button>
            <span>{{ money(r.budget) }}</span><span :class="{ warn: r.spent > r.budget }">{{
              money(r.spent)
            }}</span>
          </template>
        </div>
        <button v-if="report.categories.length > 5" class="text" @click="expanded = !expanded">
          {{ expanded ? "Réduire" : "Voir les " + report.categories.length + " catégories" }}
        </button>
        <small v-if="report.categories.some((r) => r.spent < 0)"
          >Les remboursements nets sont inclus dans le total et le détail. Seules les parts positives figurent
          dans les barres.</small
        >
      </template>
      <p v-else>Aucune dépense prévue ou enregistrée ce mois-ci.</p>
    </article>
    <article class="panel">
      <div class="head">
        <h2>Suivi du budget</h2>
        <Icon name="ChartNoAxesCombined" />
      </div>
      <small>Dépenses cumulées · {{ monthText(month) }}</small>
      <template v-if="report.total.budget">
        <div class="reading" aria-live="polite">
          <strong :class="{ warn: hasReal && difference < 0 }"
            >{{
              !hasReal
                ? "Prévision"
                : difference < 0
                  ? "Au-dessus du prévu"
                  : difference > 0
                    ? "Sous le prévu"
                    : "Conforme au prévu"
            }}{{ hasReal && difference ? " · " + money(Math.abs(difference)) : "" }}</strong
          >
          <small>{{ short(month + "-" + String(day).padStart(2, "0")) }}</small>
        </div>
        <div class="keys">
          <span><i></i>Prévu {{ money(sample.budget) }}</span
          ><span><i></i>Dépensé {{ hasReal ? money(sample.spent) : "—" }}</span>
        </div>
        <svg
          class="timeline"
          viewBox="0 0 420 174"
          role="img"
          aria-label="Dépenses cumulées prévues et réelles. Déplace le curseur pour consulter chaque jour."
        >
          <path v-for="y in [16, 64, 112, 160]" :d="'M8 ' + y + 'H412'" stroke="#ffffff16" />
          <path :d="'M8 ' + chart.y(0) + 'H412'" stroke="#ffffff30" />
          <path
            :d="chart.path('budget')"
            fill="none"
            stroke="#82d9ce"
            stroke-width="2.6"
            stroke-dasharray="6 3"
          />
          <path
            v-if="report.elapsed"
            :d="chart.path('spent')"
            fill="none"
            stroke="#ffbf77"
            stroke-width="3"
            stroke-linejoin="round"
          />
          <path :d="'M' + chart.x(day) + ' 4V168'" stroke="#ffffff60" />
          <circle :cx="chart.x(day)" :cy="chart.y(sample.budget)" r="5" fill="#82d9ce" />
          <circle v-if="hasReal" :cx="chart.x(day)" :cy="chart.y(sample.spent)" r="5" fill="#ffbf77" />
        </svg>
        <input type="range" min="1" :max="report.days" v-model.number="day" aria-label="Jour du mois" />
        <div class="row">
          <small>1er</small><small>Jour {{ day }}</small
          ><small>{{ report.days }}</small>
        </div>
        <p>
          Les échéances comptent le jour prévu. Les dépenses sans date sont réparties sur le mois. Le réel
          exclut les opérations en attente.
        </p>
      </template>
      <p v-else>Ajoute des dépenses prévues pour comparer le réel à ton budget.</p>
      <button class="text" @click="go(3)">Voir le budget <Icon name="ChevronRight" /></button>
    </article>
  </div>
</template>
<style scoped>
.spending {
  align-items: start;
}
.head {
  gap: 8px;
  margin-bottom: 4px;
}
.head svg {
  color: var(--lime);
  flex: none;
}
.distribution,
.reading {
  margin-top: 20px;
}
.distribution,
.keys,
.legend,
.reading small,
p {
  font-size: 14px;
}
.bar {
  margin-top: 8px;
  display: flex;
  height: 16px;
  border-radius: 20px;
  overflow: hidden;
  background: #ffffff0b;
}
.bar span + span {
  border-left: 2px solid #20211f;
}
.legend {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: 12px 14px;
  align-items: center;
  text-align: right;
  margin: 24px 0 18px;
  font-variant-numeric: tabular-nums;
}
.legend button,
.legend small:first-child {
  text-align: left;
  overflow-wrap: anywhere;
}
.legend button {
  justify-content: flex-start;
  display: flex;
  align-items: center;
  gap: 8px;
}
i {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex: none;
}
.keys,
.reading {
  display: flex;
  align-items: center;
  gap: 8px 18px;
  flex-wrap: wrap;
}
.reading {
  justify-content: space-between;
  color: var(--lime);
  font-size: 17px;
}
.keys {
  margin: 14px 0;
}
.keys i {
  margin-right: 7px;
  background: #82d9ce;
}
.keys span + span i {
  background: #ffbf77;
}
.timeline {
  width: 100%;
  height: auto;
  display: block;
}
input[type="range"] {
  accent-color: #bcea98;
  height: 24px;
  padding: 0;
  cursor: pointer;
}
@media (max-width: 550px) {
  .legend {
    font-size: 12px;
    gap: 12px 7px;
  }
  .legend button {
    font-size: 12px;
  }
  .legend span {
    max-width: 23vw;
    overflow-wrap: anywhere;
  }
}
</style>
