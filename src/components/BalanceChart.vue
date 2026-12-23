<script setup lang="ts">
import { useUI } from "../composables/ui";
const { short, money, dateLimit, total, period, curve } = useUI();
</script>
<template>
  <div class="panel">
    <div class="head">
      <h2>Évolution du solde disponible</h2>
      <select v-model="period" aria-label="Durée du graphique" style="width: auto; margin: 0">
        <option v-for="i of [1, 3, 6, 12]" :value="i">{{ i }} mois</option>
      </select>
    </div>
    <svg
      style="width: 100%; height: 155px; margin: 12px 0"
      viewBox="0 0 640 160"
      preserveAspectRatio="none"
      role="img"
      aria-label="Solde disponible, hors épargne, réserves et opérations en attente"
    >
      <defs>
        <linearGradient id="wash" x1="0" x2="0" y1="0" y2="1">
          <stop stop-color="#b9ed91" stop-opacity=".28" />
          <stop offset="1" stop-color="#b9ed91" stop-opacity="0" />
        </linearGradient>
      </defs>
      <polygon :points="'0,160 ' + curve.points + ' 640,160'" fill="url(#wash)" />
      <polyline
        :points="curve.points"
        stroke="#b9ed91"
        fill="none"
        stroke-width="2"
        vector-effect="non-scaling-stroke"
        stroke-linejoin="round"
      />
    </svg>
    <div class="row">
      <div>
        {{ short(curve.first) }}
        <small>{{ money(curve.start) }}</small>
      </div>
      <div style="text-align: right">
        {{ short(dateLimit) }}
        <small>{{ money(total) }}</small>
      </div>
    </div>
  </div>
</template>
