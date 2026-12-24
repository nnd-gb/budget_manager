<script setup lang="ts">
import SpendingCharts from "../components/SpendingCharts.vue";
import Trends from "../components/Trends.vue";
import YearTable from "../components/YearTable.vue";
import Breakdown from "../components/Breakdown.vue";
import BalanceChart from "../components/BalanceChart.vue";
</script>
<template>
  <section class="stack"><SpendingCharts /><BalanceChart /><Breakdown /><Trends /><YearTable /></section>
</template>
