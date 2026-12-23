<script setup lang="ts">
import { computed, ref } from "vue";
import { useUI } from "../composables/ui";
const { db, mode, go, switchMode, edit } = useUI();
const hidden = ref(localStorage.getItem("fpWelcome-" + mode.value) === "hidden");
function hide() {
  hidden.value = true;
  localStorage.setItem("fpWelcome-" + mode.value, "hidden");
}
const hasAccount = computed(() => db.value.accounts.some((a) => !a.archived));
const next = computed(() => {
  if (!hasAccount.value)
    return {
      title: "Commence avec ton solde bancaire",
      hint: "Munis-toi du solde affiché par ta banque. Tu pourras le corriger ensuite.",
      action: "Créer un compte",
      run: () => edit("accounts"),
    };
  if (!db.value.plans.length)
    return {
      title: "Prépare ton mois",
      hint: "Choisis tes sources de revenus, tes dépenses et tes objectifs pour le prochain mois complet.",
      action: "Initialiser mon budget",
      run: () => go(11),
    };
  if (!db.value.tx.length)
    return {
      title: "Enregistre ta première opération",
      hint: "Choisis une opération qui ne figure pas déjà dans ton solde de départ.",
      action: "Ajouter une opération",
      run: () => edit("tx"),
    };
  return null;
});
</script>
<template>
  <aside
    v-if="(!hidden || !hasAccount) && (mode === 'demo' || next)"
    class="welcome"
    aria-label="Premiers pas"
  >
    <span class="badge"><Icon name="BookOpen" /></span>
    <div v-if="mode === 'demo'" class="copy">
      <b>Première visite ?</b>
      <small>Prépare un mois et suis tes dépenses avec des montants fictifs.</small>
    </div>
    <div v-else-if="next" class="copy">
      <b>{{ next.title }}</b><small>{{ next.hint }}</small>
    </div>
    <button
      v-if="hasAccount"
      class="dismiss"
      aria-label="Masquer les conseils d’accueil"
      title="Retrouve le tutoriel dans Guide"
      @click="hide"
    >
      <Icon name="X" />
    </button>
    <div class="links">
      <button class="learn" @click="go(10)">
        {{ mode === "demo" ? "Essayer le tutoriel" : "Voir le guide" }}<Icon name="ChevronRight" />
      </button>
      <button v-if="mode === 'demo'" @click="switchMode">Mon budget</button>
      <button v-else-if="next" class="text" @click="next.run">{{ next.action }}</button>
    </div>
  </aside>
</template>
<style scoped>
.welcome,
.links {
  display: flex;
  align-items: center;
  gap: 18px;
}
.welcome {
  position: relative;
  z-index: 2;
  border: 1px solid #f0df762d;
  background: linear-gradient(110deg, #ffce6214, #a7e69508);
  border-radius: 18px;
  padding: 15px 20px;
  margin-bottom: 12px;
}
.welcome .badge {
  color: #ffce62;
  background: #ffce6215;
}
.copy {
  flex: 1;
}
.copy b {
  font: 500 17px var(--display);
}
.copy small {
  line-height: 1.4;
  margin-top: 3px;
}
.dismiss {
  order: 3;
  color: var(--muted);
  padding: 6px;
}
.links button {
  font-size: 14px;
  min-height: 40px;
}
.learn {
  background: var(--grad);
  color: #161615;
  border-radius: 26px;
  padding: 0 12px 0 16px;
  font-weight: 600;
  gap: 4px;
}
.learn svg,
.dismiss svg {
  width: 17px;
}
@media (max-width: 850px) {
  .welcome {
    flex-wrap: wrap;
    gap: 10px;
    padding: 14px;
  }
  .links {
    width: 100%;
    gap: 16px;
    flex-wrap: wrap;
  }
  .dismiss {
    order: 0;
    align-self: start;
  }
  .welcome .badge {
    display: none;
  }
}
@media (max-width: 400px) {
  .links {
    gap: 8px;
  }
  .learn {
    padding: 0 9px;
  }
  .links button {
    font-size: 13px;
  }
}
</style>
