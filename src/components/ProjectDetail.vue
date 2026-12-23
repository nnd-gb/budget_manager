<script setup lang="ts">
import { computed } from "vue";
import { useUI } from "../composables/ui";
import type { Project } from "../models/book";
const props = defineProps<{ g: Project }>();
const { page, detail, history, money, edit, db } = useUI();
const p = computed(() => detail(props.g));
</script>
<template>
  <div class="facts">
    <small
      >Début {{ g.begin || db.start }} ·
      {{ p.days === null ? "Échéance libre" : p.days + " jours restants" }}</small
    >
    <template v-if="page === 5">
      <p>Moyenne nette par mois de versement · {{ money(p.avg) }}</p>
      <p v-if="g.date">
        Effort mensuel · {{ money(p.effort) }}<br />Projection à échéance · {{ money(p.projection) }}
      </p>
      <button class="text" @click="edit('tx', null, { kind: 6, goal: g.id })">Retirer</button>
    </template>
    <template v-else>
      <p>Mensualité {{ money(g.monthly || 0) }} · Taux {{ g.rate || 0 }} %</p>
      <p v-if="g.date">
        {{ p.duration }} mois entiers restants · Intérêts simples estimés {{ money(p.interest) }}
      </p>
    </template>
    <details>
      <summary>Historique ({{ history(g.id).length }})</summary>
      <button class="item" v-for="t in history(g.id)" @click="edit('tx', t)">
        <span class="stretch"
          >{{ t.date }} · {{ t.wait ? "En attente" : t.kind === 6 ? "Retrait" : "Versement"
          }}<small v-if="t.interest">Dont intérêts {{ money(t.interest) }}</small></span
        >{{ money(t.value) }}
      </button>
    </details>
  </div>
</template>
