<script setup lang="ts">
import { useUI } from "../composables/ui";
const { page, edit, sum, percent, money, aname, progress, db } = useUI();
import ProjectDetail from "../components/ProjectDetail.vue";
const image = import.meta.env.BASE_URL + "voyage.webp";
</script>
<template>
  <section v-if="page === 5 || page === 6" class="stack">
    <div class="voyage" v-if="page === 5">
      <img :src="image" alt="Bocal d’épargne et guide de voyage devant Paris" loading="lazy" />
      <div>
        <small>Épargne et investissements</small><strong>{{ money(sum(db.goals, progress)) }}</strong
        ><span>sur {{ money(sum(db.goals, (g) => g.target)) }}</span>
      </div>
    </div>
    <div class="panel" v-for="g in page === 5 ? db.goals : db.debts">
      <div class="head">
        <h2>
          {{ g.name }}<small>{{ g.investment ? "Investissement" : aname(g.account || "") }}</small>
        </h2>
        <button class="text" @click="edit(page === 5 ? 'goals' : 'debts', g)">Modifier</button>
      </div>
      <div class="row">
        <span
          >{{ money(progress(g)) }} {{ page === 5 ? "épargnés" : "remboursés" }} sur
          {{ money(g.target) }}</span
        >
        <span>{{ percent(progress(g), g.target) }} %</span>
      </div>
      <progress :aria-label="g.name" :max="g.target" :value="Math.max(0, progress(g))"></progress>
      <p>
        Reste · {{ money(Math.max(0, g.target - progress(g))) }}
        {{ g.date ? "avant le " + g.date.split("-").reverse().join("/") : "" }}
      </p>
      <button
        class="text bottom"
        @click="edit('tx', null, page === 5 ? { kind: 3, goal: g.id } : { kind: 4, debt: g.id })"
      >
        {{ page === 5 ? "Ajouter une épargne" : "Enregistrer un remboursement" }}
      </button>
      <ProjectDetail :g="g" />
    </div>
    <div v-if="!(page === 5 ? db.goals : db.debts).length" class="empty panel">
      {{ page === 5 ? "Aucun objectif d’épargne." : "Aucune dette enregistrée." }}
      <button class="text" @click="edit(page === 5 ? 'goals' : 'debts')">
        {{ page === 5 ? "Créer un objectif" : "Ajouter une dette" }}
      </button>
    </div>
  </section>
</template>
