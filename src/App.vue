<script setup lang="ts">
import { userName } from "./models/profile";
import { useUI } from "./composables/ui";
const {
  s,
  page,
  menu,
  mobile,
  assistantEnabled,
  labels,
  symbols,
  edit,
  close,
  go,
  move,
  switchMode,
  monthText,
  today,
  mode,
  month,
  locked,
  protectedSpace,
  message,
  day,
  db,
} = useUI();

import { ref, onMounted, watch, computed } from "vue";
import Assistant from "./components/Assistant.vue";
import Editor from "./components/Editor.vue";
import { iso } from "./utils/date";
const pass = ref(""),
  failure = ref("Chargement…");
const remind = computed(
  () =>
    mode.value === "own" &&
    page.value !== 8 &&
    page.value < 10 &&
    db.value.tx.length > 0 &&
    Date.now() - Number(localStorage.getItem("fpBackup") || 0) > 30 * 86400000,
);
async function start(id: string) {
  failure.value = "";
  try {
    await s.load(id, pass.value);
  } catch (e) {
    failure.value = String(e);
  } finally {
    pass.value = "";
  }
}
let timer: ReturnType<typeof setTimeout>,
  deadline = 0;
function reset() {
  clearTimeout(timer);
  if (!protectedSpace.value) return;
  if (deadline && Date.now() >= deadline) {
    deadline = 0;
    s.lock();
    return;
  }
  const timeout = 60000 * Number(localStorage.getItem("fpTimeout") || 5);
  deadline = Date.now() + timeout;
  timer = setTimeout(() => s.lock(), timeout);
}
watch(protectedSpace, () => {
  deadline = 0;
  reset();
});
watch(locked, () => {
  close();
  pass.value = "";
  failure.value = "";
  menu.value = mobile.value = false;
  s.filter = { q: "", cat: "", account: "", type: "", sort: "recent", all: false, year: "" };
});
watch(page, () => {
  menu.value = mobile.value = false;
  day.value = 0;
});
onMounted(() => {
  document.addEventListener("click", () => (menu.value = false));

  for (const type of ["pointerdown", "keydown", "wheel"])
    window.addEventListener(type, reset, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      if (protectedSpace.value && Date.now() >= deadline) s.lock();
      if (iso(new Date()) !== today) location.reload();
    }
  });
  start(localStorage.getItem("fpMode") === "own" ? "own" : "demo");
});
</script>
<template>
  <main v-if="locked" class="unlock panel">
    <h1>GBudget</h1>
    <p>{{ failure || "Déverrouille ton espace local." }}</p>
    <form @submit.prevent="start(mode)">
      <label
        >Mot de passe<input v-model="pass" type="password" autocomplete="current-password" required /></label
      ><button class="primary">Déverrouiller</button>
    </form>
    <button class="text bottom" @click="start(mode === 'demo' ? 'own' : 'demo')">Changer d’espace</button>
  </main>
  <template v-else
    ><header>
      <button class="brand" @click="go(0)">
        <img class="mark" src="/gbudget.svg" alt="" />
        GBudget
      </button>
      <nav :class="{ open: mobile }">
        <button v-for="i in [0, 1, 3, 7, 10]" :class="{ active: page === i }" @click="go(i)">
          {{ labels[i] }}
        </button>
        <div class="more">
          <button @click.stop="menu = !menu" :class="{ active: [2, 4, 5, 6, 8, 9].includes(page) }">
            Plus
            <Icon name="ChevronDown"></Icon>
          </button>
          <div class="popover" v-show="menu || mobile">
            <button v-for="i of db.couple ? [2, 4, 5, 6, 9, 8] : [2, 4, 5, 6, 8]" @click="go(i)">
              <Icon :name="symbols[i]"></Icon>
              {{ labels[i] }}
            </button>
          </div>
        </div>
      </nav>
      <div class="actions">
        <button class="space" @click="edit('space')">
          <span class="indicator"></span>
          <span class="space-name" :title="mode === 'own' ? userName(db.profile) : undefined">{{
            mode === "demo" ? "Mode démo" : userName(db.profile) || "Mon espace"
          }}</span>
          <Icon name="ChevronDown"></Icon>
        </button>
        <button v-if="protectedSpace" aria-label="Verrouiller" @click="s.lock()">
          <Icon name="LockKeyhole" /></button
        ><button class="setting" aria-label="Paramètres" @click="go(8)">
          <Icon name="Settings"></Icon>
        </button>
        <button class="hamb" aria-label="Menu" @click="mobile = !mobile">
          <Icon :name="mobile ? 'X' : 'Menu'"></Icon>
        </button>
      </div>
    </header>
    <main :class="{ 'with-assistant': assistantEnabled }">
      <div class="pagehead" v-if="page && page !== 5 && page < 10">
        <h1>{{ labels[page] }}</h1>
        <div class="actions">
          <div class="picker" v-if="page !== 8">
            <button @click="move(-1)" aria-label="Mois précédent"><Icon name="ChevronLeft"></Icon></button>
            <button @click="edit('month')">{{ monthText(month) }}</button>
            <button @click="move(1)" aria-label="Mois suivant"><Icon name="ChevronRight"></Icon></button>
          </div>
          <button
            class="primary"
            v-if="page !== 8"
            @click="edit(['', 'tx', 'accounts', 'plans', 'tx', 'goals', 'debts', 'tx', '', 'tx'][page])"
          >
            <Icon name="Plus"></Icon>
            Ajouter
          </button>
        </div>
      </div>
      <aside v-if="remind" class="backup">
        <button class="text" @click="go(8)">Pense à sauvegarder ton budget sur cet appareil →</button>
      </aside>
      <RouterView />
      <footer v-if="page < 10">
        <span>{{ mode === "demo" ? "Données de démonstration" : "Budget personnel · Stockage local" }}</span>
        <button class="text" v-if="mode === 'own'" @click="switchMode">Revoir la démo</button>
        <button class="text" @click="mode === 'demo' ? switchMode() : go(8)">
          {{ mode === "demo" ? "Passer à mon budget" : "Sauvegarder mes données" }}
        </button>
      </footer>
    </main>
    <Assistant :key="mode" v-if="!mobile && assistantEnabled" />
    <Editor />
  </template>
  <div v-if="message" class="toast" role="status">{{ message }}</div>
</template>

<style scoped>
.with-assistant {
  padding-bottom: 72px;
}
.space-name {
  max-width: clamp(72px, 10vw, 138px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: block;
}
</style>
