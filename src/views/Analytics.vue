<script setup lang="ts">
import Trends from "../components/Trends.vue";
import YearTable from "../components/YearTable.vue";
import Breakdown from "../components/Breakdown.vue";
import BalanceChart from "../components/BalanceChart.vue";
</script>
<template>
  <section class="stack"><BalanceChart /><Breakdown /><Trends /><YearTable /></section>
</template>
