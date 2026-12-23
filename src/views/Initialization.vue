<script setup lang="ts">
import { useRouter } from "vue-router";
const router = useRouter();
import { useUI } from "../composables/ui";
import MonthWizard from "../components/MonthWizard.vue";
const { go, mode, startPersonal } = useUI();
</script>
<template>
  <section class="init">
    <header class="init-head">
      <h1>Préparer mon budget</h1>
      <button v-if="mode === 'demo'" class="text skip-guide" @click="startPersonal">
        Passer à mon budget
      </button>
      <button v-else class="text" @click="go(0)">Plus tard</button>
    </header>
    <p>
      <template v-if="mode === 'demo'"
        >Essaie avec un ou deux comptes fictifs. Cet exercice ne change aucune donnée.</template
      >
      <template v-else
        >Les modifications des comptes sont immédiates. Les prévisions sont enregistrées à la confirmation
        finale.</template
      >
    </p>
    <MonthWizard
      :practice="mode === 'demo'"
      @follow="router.push({ name: '10', query: { suivre: '1' } })"
    />
  </section>
</template>
<style scoped>
.init {
  max-width: 1120px;
  margin: auto;
}
.init-head {
  height: auto;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 0;
}
.init-head h1 {
  font-size: clamp(26px, 4vw, 44px);
}
p {
  margin: 4px 0 22px;
}
</style>
