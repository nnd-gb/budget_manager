<script setup lang="ts">
const indicators = [
  ["living", "Reste à vivre"],
  ["carry", "Report budgétaire"],
  ["available", "Reste à dépenser"],
  ["due", "Dépenses à venir"],
  ["forecast", "Fin de mois estimée"],
] as const;
import { useUI } from "../composables/ui";
import { computed } from "vue";
const { money, summaryNow, homeStatsNow, page } = useUI();
const overview = computed(() =>
  page.value ? summaryNow.value : { ...summaryNow.value, living: homeStatsNow.value.living },
);
</script>
<template>
  <section class="overview">
    <div v-for="[key, title] of indicators">
      <small>{{ title }}</small><b :class="{ warn: overview[key] < 0 }">{{ money(overview[key]) }}</b>
    </div>
  </section>
</template>
