<script setup lang="ts">
import { useUI } from "../composables/ui";
const { page, types, edit, settle, last, money, month, day, scheduled } = useUI();
</script>
<template>
  <section v-if="page === 4" class="panel">
    <div class="head">
      <h2>Échéances et opérations</h2>
      <button class="text" @click="day = 0">Tout voir</button>
    </div>
    <div class="calendar">
      <small v-for="label in ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di']">{{ label }}</small>
      <span :key="i" v-for="i in (new Date(month + '-01T12:00').getDay() + 6) % 7"></span>
      <button
        v-for="n in last(month)"
        @click="day = day === n ? 0 : n"
        :class="{ selected: day === n, has: scheduled.some((x) => x.day === n) }"
      >
        {{ n }}
      </button>
    </div>
    <button
      v-for="x of scheduled.filter((x) => !day || x.day === day)"
      class="item"
      @click="x.reminder ? edit('reminders', x) : x.plan ? settle(x) : edit('tx', x)"
    >
      <span class="badge">{{ x.day }}</span>
      <span class="stretch">
        {{ x.name || x.sub || x.cat }}
        <small>{{
          x.reminder
            ? x.done
              ? "Rappel terminé"
              : "Rappel"
            : x.plan
              ? "Prévu"
              : x.wait
                ? "En attente"
                : types[x.kind]
        }}</small>
      </span>
      {{ money(x.value) }}
    </button>
    <p v-if="!scheduled.some((t) => !day || t.day === day)">Aucune opération pour cette période.</p>
    <button class="text bottom" @click="edit('plans')">Planifier une échéance</button>
    <button class="text bottom" @click="edit('reminders')">Ajouter un rappel</button>
  </section>
</template>
