<script setup lang="ts">
const indicators = [
  ["living", "Reste à vivre"],
  ["carry", "Report budgétaire"],
  ["available", "Reste à dépenser"],
  ["due", "Dépenses à venir"],
  ["forecast", "Fin de mois estimée"],
] as const;
import { useUI } from "../composables/ui";
const { money, summaryNow } = useUI();
</script>
<template>
  <section class="overview">
    <div v-for="[key, title] of indicators">
      <small>{{ title }}</small
      ><b :class="{ warn: summaryNow[key] < 0 }">{{ money(summaryNow[key]) }}</b>
    </div>
  </section>
</template>
