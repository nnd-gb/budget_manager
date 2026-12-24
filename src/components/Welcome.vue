<script setup lang="ts">
import { useRouter } from "vue-router";
import { computed, ref } from "vue";
import { useUI } from "../composables/ui";
const router = useRouter();
const { db, mode, go, switchMode, startPersonal, edit } = useUI();
const preferenceKey = "fpWelcome-" + mode.value;
const preference = ref(db.value.accounts.length ? localStorage.getItem(preferenceKey) : null);
const hidden = computed(
  () => preference.value === "hidden" || (preference.value === "later" && offerSetup.value),
);
function hide() {
  preference.value = offerSetup.value ? "later" : "hidden";
  localStorage.setItem(preferenceKey, preference.value);
}
const hasAccount = computed(() => db.value.accounts.some((a) => !a.archived));
const offerSetup = computed(() => mode.value === "own" && hasAccount.value && !db.value.plans.length);
const next = computed(() => {
  if (!hasAccount.value)
    return {
      title: "Commence avec ton solde bancaire",
      hint: "Munis-toi du solde affiché par ta banque. Tu pourras le corriger ensuite.",
      action: "Créer un compte",
      run: () => edit("accounts"),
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
    v-if="(!hidden || !hasAccount) && (mode === 'demo' || offerSetup || next)"
    class="welcome"
    aria-label="Premiers pas"
  >
    <span class="badge"><Icon name="BookOpen" /></span>
    <div v-if="mode === 'demo'" class="copy">
      <b>Première visite ?</b>
      <small>Essaie avec des données fictives ou crée directement ton compte personnel.</small>
    </div>
    <div v-else-if="offerSetup" class="copy">
      <b>Veux-tu initialiser ton budget maintenant ?</b>
      <small
        >Ton compte est prêt. Tu peux prévoir tes revenus et dépenses maintenant ou plus tard dans
        Budget.</small
      >
    </div>
    <div v-else-if="next" class="copy">
      <b>{{ next.title }}</b><small>{{ next.hint }}</small>
    </div>
    <button
      v-if="hasAccount && !offerSetup"
      class="dismiss"
      aria-label="Masquer les conseils d’accueil"
      title="Retrouve le tutoriel dans Guide"
      @click="hide"
    >
      <Icon name="X" />
    </button>
    <div class="links">
      <template v-if="offerSetup">
        <button class="learn setup-now" @click="go(11)">
          Initialiser mon budget <Icon name="ChevronRight" />
        </button>
        <button class="later" @click="hide">Plus tard</button>
        <button class="text revisit" @click="switchMode">Revoir la démo</button>
      </template>
      <template v-else>
        <button class="learn" @click="go(10)">
          {{ mode === "demo" ? "Essayer le tutoriel" : "Voir le guide" }}<Icon name="ChevronRight" />
        </button>
        <button
          v-if="mode === 'demo'"
          class="videos-link"
          @click="router.push({ name: '10', query: { video: 'tous' } })"
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="9" stroke="currentColor" />
            <path d="M8 6L14 10L8 14Z" fill="currentColor" /></svg
          >Vidéos
        </button>
        <button v-if="mode === 'demo'" class="personal" @click="startPersonal">Passer à mon budget</button>
        <button v-else-if="next" class="text" @click="next.run">{{ next.action }}</button>
      </template>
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
.later {
  font-weight: 500;
}
.videos-link svg {
  width: 17px;
  height: 17px;
}
.personal,
.revisit {
  color: var(--lime);
}
@media (max-width: 980px) {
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
@media (max-width: 530px) {
  .links:has(.videos-link) {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 12px;
  }
  .links .personal {
    grid-column: 1/-1;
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
