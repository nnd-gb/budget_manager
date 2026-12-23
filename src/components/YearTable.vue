<script setup lang="ts">
import { computed } from "vue";
import { useUI } from "../composables/ui";
const props = defineProps<{ plan?: boolean }>();
const { annual, month, money, monthText, go, sum } = useUI();
const columns = computed(() =>
  props.plan
    ? {
        incomePlan: "Revenus prévus",
        expensePlan: "Dépenses prévues",
        savingPlan: "Épargne prévue",
        planned: "Reste prévu",
        left: "Réel",
        delta: "Écart",
      }
    : {
        i: "Revenus",
        e: "Dépenses",
        s: "Épargne",
        left: "Reste",
        balance: "Solde disponible",
        debt: "Dettes",
      },
);
</script>
<template>
  <article class="panel">
    <h2>{{ plan ? "Reste sur revenus" : "Bilan" }} · {{ month.slice(0, 4) }}</h2>
    <p v-if="plan">Sélectionne un mois pour planifier ses revenus, dépenses et objectifs.</p>
    <div class="table" tabindex="0">
      <table>
        <thead>
          <tr>
            <th>Mois</th>
            <th v-for="label in columns">{{ label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a of annual" :class="{ lime: month === a.m }">
            <td>
              <button
                class="text"
                @click="
                  month = a.m;
                  go(plan ? 3 : 0);
                "
              >
                {{ monthText(a.m).split(" ")[0] }}
              </button>
            </td>
            <td v-for="(_, k) of columns">{{ money(a[k]) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr v-for="avg in [false, true]">
            <th>{{ avg ? "Moyenne" : "Total" }}</th>
            <th v-for="(_, k) of columns">
              {{
                ["debt", "balance"].includes(k)
                  ? "—"
                  : money(Math.round(sum(annual, (a) => a[k]) / (avg ? 12 : 1)))
              }}
            </th>
          </tr>
        </tfoot>
      </table>
    </div>
  </article>
</template>
