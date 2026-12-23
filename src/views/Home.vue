<script setup lang="ts">
import { displayNames } from "../models/profile";
import { computed } from "vue";
import { useUI } from "../composables/ui";
const { db, page, metrics, edit, go, monthText, money, line, month, masked, splitBalance, homeStatsNow } =
  useUI();
import Welcome from "../components/Welcome.vue";
import Ledger from "./Ledger.vue";
import Overview from "../components/Overview.vue";
import BalanceChart from "../components/BalanceChart.vue";
const names = computed(() => displayNames(db.value).join(" et "));
const portrait = import.meta.env.BASE_URL + "portrait.webp";
</script>
<template>
  <Welcome />
  <section v-if="!page" class="hero">
    <img class="portrait" :src="portrait" alt="" fetchpriority="high" />
    <div class="intro">
      <p class="greeting" v-if="names" :title="names">
        Bonjour <bdi>{{ names }}</bdi> !
      </p>
      <button class="period" @click="edit('month')">
        <Icon name="CalendarDays"></Icon>
        {{ monthText(month) }}
        <Icon name="ChevronDown"></Icon>
      </button>
      <h1>
        Solde disponible
        <button @click="masked = !masked" aria-label="Masquer ou afficher les montants">
          <Icon :name="masked ? 'EyeOff' : 'Eye'"></Icon>
        </button>
      </h1>
      <div class="amount" :class="{ long: splitBalance[0].length > 7 }">
        {{ splitBalance[0] }}<span v-if="splitBalance[1]">,{{ splitBalance[1] }}</span>
      </div>
      <div class="ctas">
        <button class="primary" @click="edit('tx')">
          <Icon name="Plus"></Icon>
          Ajouter
          <span class="extended">une transaction</span>
        </button>
        <button class="outline" @click="edit('tx', null, { kind: 2 })">
          <Icon name="ArrowLeftRight"></Icon>
          Transfert
        </button>
      </div>
    </div>
  </section>
  <section v-if="!page" class="metrics">
    <button
      v-for="[label, icon, key, color] in metrics"
      @click="go(key === 's' ? 5 : key === 'e' ? 7 : 3)"
      :style="{ '--accent': color }"
    >
      <div>
        <div class="metric-label">
          <span><Icon :name="icon"></Icon></span>
          {{ label }}
        </div>
        <strong v-if="key === 's'" class="goal-link">{{
          db.goals.length
            ? db.goals.length + (db.goals.length === 1 ? " objectif" : " objectifs")
            : "Découvrir"
        }}</strong>
        <strong v-else>{{ money(homeStatsNow[key]) }}</strong>
      </div>
      <Icon v-if="key === 's'" class="goal-arrow" name="ChevronRight" />
      <svg v-else class="trend" viewBox="-1 -2 112 39" fill="none" aria-hidden="true">
        <defs>
          <linearGradient :id="key" x2="0" y2="1">
            <stop stop-color="currentColor" stop-opacity=".24" />
            <stop offset="1" stop-color="currentColor" stop-opacity="0" />
          </linearGradient>
        </defs>
        <polygon :points="'0,38 ' + line(key) + ' 110,38'" :fill="'url(#' + key + ')'" />
        <polyline
          :points="line(key)"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </section>
  <Overview /><Ledger /><BalanceChart />
</template>

<style scoped>
.goal-arrow {
  color: var(--accent);
  width: 24px;
}
@media (max-width: 850px) {
  .goal-arrow {
    display: none;
  }
}
@media (max-width: 480px) {
  .metrics .goal-link {
    font-size: clamp(13px, 3.8vw, 16px);
  }
}

.greeting {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-shadow: 0 1px 5px #000;
  color: var(--lime);
  font: 500 clamp(17px, 2vw, 24px) var(--display);
  line-height: 1.25;
  margin: 0 0 12px;
  max-width: min(26ch, 100%);
  overflow-wrap: anywhere;
}
.intro {
  min-width: 0;
}
</style>
