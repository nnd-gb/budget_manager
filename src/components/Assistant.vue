<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useUI } from "../composables/ui";
import { totalAt } from "../services/finance";
import { userName } from "../models/profile";
import { agenda, prepare, type Action } from "../services/assistant";
const {
  db,
  mode,
  today,
  short,
  page,
  kind,
  edit,
  settle,
  money,
  aname,
  availableAccounts,
  availableIds,
  masked,
} = useUI();
const pop = ref<HTMLElement>();
const input = ref<HTMLInputElement>();
const text = ref("");
const balanceVisible = ref(false);
const balance = computed(() => money(totalAt(db.value, today, availableIds.value)));
const action = ref<Action>("expense");
const items = computed(() => agenda(db.value, today));
const due = computed(() => items.value.filter((i) => i.date <= today).length);
const ready = computed(() => availableAccounts.value.some((a) => !a.archived));
const options = [
  { id: "expense", label: "Dépense", placeholder: "Courses 25,50 hier" },
  { id: "income", label: "Revenu", placeholder: "Salaire 1 100" },
  { id: "reminder", label: "Rappel", placeholder: "Payer le loyer demain" },
] as const;
const examples = {
  expense: ["Courses", "Transport", "Restaurant"],
  income: ["Salaire", "Prime", "Aides"],
  reminder: ["Demain", "Dans 3 jours", "Dans 7 jours"],
};
const draft = computed(() => {
  try {
    return { data: prepare(db.value, text.value, action.value, today) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Vérifie ta saisie." };
  }
});
const budgetHint = computed(() => {
  const d = draft.value.data;
  if (!d?.plan || d.action !== "expense") return "";
  const left = d.plan.value - d.plan.used - d.plan.pending - (d.fields.value ?? 0);
  const caption =
    left < 0 && !masked.value ? "Dépassement" : d.fields.value ? "Reste après cet achat" : "Reste à dépenser";
  return caption + " · " + money(Math.abs(left));
});
const types = { reminder: "Rappel", pending: "En attente", plan: "Prévu" };
const dateLabel = (date: string) => (date === today ? "Aujourd’hui" : short(date));
function select(id: Action) {
  action.value = id;
  text.value = "";
  input.value?.focus();
}
function suggestion(word: string) {
  text.value = word + " ";
  input.value?.focus();
}
function close() {
  pop.value?.hidePopover();
}
watch([page, kind], close);
watch(masked, () => {
  balanceVisible.value = false;
  text.value = "";
});
function review() {
  const data = draft.value.data;
  if (!data) return;
  close();
  edit(data.action === "reminder" ? "reminders" : "tx", null, data.fields);
  text.value = "";
  action.value = ready.value ? "expense" : "reminder";
}
function open(item: ReturnType<typeof agenda>[number]) {
  close();
  if (item.type === "plan") settle(item.row, item.date.slice(0, 7));
  else edit(item.type === "pending" ? "tx" : "reminders", item.row);
}
function show() {
  if (!pop.value?.matches(":popover-open")) return;
  pop.value.scrollTop = 0;
  balanceVisible.value = false;
  if (!ready.value) action.value = "reminder";
  if (window.matchMedia("(pointer:fine)").matches) input.value?.focus({ preventScroll: true });
}
</script>
<template>
  <button
    type="button"
    class="gabi-launch"
    popovertarget="gabi"
    :aria-label="
      'Gabi, assistant du budget' +
      (due ? ', ' + due + ' à vérifier' : items.length ? ', échéances à venir' : '')
    "
    :title="items.length ? 'Gabi · Rappels et échéances à consulter' : 'Gabi · Saisie rapide et rappels'"
  >
    <svg viewBox="0 0 52 52" aria-hidden="true" id="gabi-face">
      <path d="M26 14V8" stroke="#262c20" stroke-width="3" />
      <circle cx="26" cy="6" r="3.5" fill="#262c20" />
      <rect x="3" y="23" width="46" height="12" rx="5" fill="#424e37" />
      <rect x="7" y="12" width="38" height="33" rx="14" fill="#23271e" stroke="#fff9bf" stroke-width="2" />
      <g class="eyes" fill="#d2f29c">
        <rect x="16" y="22" width="5.5" height="9.5" rx="2.75" />
        <rect x="30.5" y="22" width="5.5" height="9.5" rx="2.75" />
      </g>
      <path d="M22 35q4 4 8 0" fill="none" stroke="#ffd476" stroke-width="2.4" stroke-linecap="round" />
    </svg>
    <span v-if="due" class="count">{{ due > 9 ? "9+" : due }}</span>
    <span v-else-if="items.length" class="count soon" aria-hidden="true"></span>
  </button>
  <section
    id="gabi"
    class="gabi"
    ref="pop"
    popover="auto"
    role="dialog"
    aria-labelledby="gabi-title"
    @toggle="show"
  >
    <div class="topline">
      <svg class="avatar" viewBox="0 0 52 52" aria-hidden="true"><use href="#gabi-face" /></svg>
      <div class="intro-gabi">
        <h2 id="gabi-title">
          Gabi <span>· {{ mode === "demo" ? "Démo" : "Mon budget" }}</span>
        </h2>
        <p>Bonjour{{ userName(db.profile) ? " " + userName(db.profile) : "" }} ! Que veux-tu noter ?</p>
      </div>
      <button type="button" aria-label="Fermer Gabi" @click="close"><Icon name="X" /></button>
    </div>
    <div v-if="ready" class="actions-gabi">
      <button
        type="button"
        v-for="o in options"
        :key="o.id"
        :aria-pressed="action === o.id"
        @click="select(o.id)"
      >
        {{ o.label }}
      </button>
    </div>
    <div v-else class="setup-gabi">
      <p>Ajoute un compte disponible pour noter tes dépenses. Tu peux déjà créer un rappel.</p>
      <button type="button" class="text" @click="edit('accounts')">
        Ajouter un compte <Icon name="ChevronRight" />
      </button>
    </div>
    <form @submit.prevent="review" autocomplete="off">
      <div class="compose">
        <input
          ref="input"
          v-model="text"
          :maxlength="90"
          :placeholder="options.find((o) => o.id === action)?.placeholder"
          aria-label="Saisie rapide de Gabi"
          enterkeyhint="next"
        />
        <button
          class="send"
          :disabled="!draft.data"
          type="submit"
          aria-label="Vérifier la saisie"
          title="Vérifier la saisie"
        >
          <Icon name="ArrowUpRight" />
        </button>
      </div>
      <div v-if="!text" class="suggestions">
        <button type="button" v-for="word in examples[action]" :key="word" @click="suggestion(word)">
          {{ word }}
        </button>
      </div>
      <div aria-live="polite" v-else>
        <p v-if="draft.error" class="warning">{{ draft.error }}</p>
        <template v-else-if="draft.data">
          <p v-if="draft.data.action === 'reminder'">Rappel · {{ dateLabel(draft.data.fields.date) }}</p>
          <p v-else>
            {{ draft.data.fields.cat || "Catégorie à choisir" }} · {{ aname(draft.data.fields.account) }} ·
            {{ dateLabel(draft.data.fields.date) }}
          </p>
          <b v-if="budgetHint">{{ budgetHint }}</b>
        </template>
      </div>
      <small>Tu pourras tout vérifier avant d’enregistrer.</small>
    </form>
    <div v-if="ready" class="other">
      <button
        type="button"
        class="text"
        @click="edit('tx', null, { kind: 2, date: today, m: today.slice(0, 7), wait: false })"
      >
        <Icon name="ArrowLeftRight" />Transfert
      </button>
      <button
        type="button"
        class="text"
        :aria-pressed="balanceVisible"
        @click="balanceVisible = !balanceVisible"
      >
        <Icon name="Wallet" />{{ balanceVisible ? "Masquer le solde" : "Voir mon solde" }}
      </button>
    </div>
    <p v-if="balanceVisible" class="available" role="status">
      Disponible aujourd’hui <strong>{{ balance }}</strong>
    </p>
    <div class="agenda">
      <h3>
        À surveiller <span v-if="due">{{ due }} à vérifier</span>
      </h3>
      <p v-if="!items.length">Aucune échéance dans les 7 prochains jours.</p>
      <button
        type="button"
        v-for="item in items"
        :key="item.type + item.date + (item.row.id || item.row.debt)"
        @click="open(item)"
      >
        <span class="dot" :class="{ urgent: item.date <= today }"></span>
        <span class="info"
          >{{ item.row.name || item.row.sub || item.row.cat
          }}<small>{{ types[item.type] }} · {{ dateLabel(item.date) }}</small></span
        >
        <b v-if="item.row.value">{{ money(item.row.value) }}</b>
        <Icon name="ChevronRight" />
      </button>
    </div>
    <small class="privacy">Rappels sur ce site uniquement · Données locales</small>
  </section>
</template>
<style scoped>
.gabi-launch,
.gabi {
  position: fixed;
  inset: auto max(22px, env(safe-area-inset-right)) max(22px, env(safe-area-inset-bottom)) auto;
  margin: 0;
}
.gabi-launch {
  z-index: 3;
  background: var(--grad);
  width: 60px;
  height: 60px;
  border-radius: 22px;
  border: 1px solid #fff6b087;
  box-shadow:
    0 6px 24px #0006,
    0 0 0 5px #1a1d17cc;
}
.gabi-launch svg {
  width: 44px;
  height: 44px;
}
.count {
  position: absolute;
  top: -6px;
  right: -5px;
  padding: 3px;
  min-width: 24px;
  border-radius: 15px;
  background: #ffb579;
  border: 2px solid #181914;
  color: #231f14;
  font-size: 13px;
  font-weight: 800;
}
.count.soon {
  min-width: 14px;
  height: 14px;
  top: -2px;
  right: -2px;
  background: #8ad6c2;
}
.gabi {
  width: min(390px, calc(100vw - 24px));
  max-height: calc(100dvh - 44px);
  color: var(--ink);
  border: 1px solid #44473c;
  border-radius: 26px;
  padding: 21px;
  background: radial-gradient(ellipse at 100% -20%, #49533266, transparent 58%), #20211e;
  box-shadow: 0 15px 65px #0009;
  overscroll-behavior: contain;
  overflow: auto;
  overflow-wrap: anywhere;
  scrollbar-width: thin;
}
.topline,
.other,
.agenda button,
.actions-gabi,
.suggestions,
.compose,
.agenda h3 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.intro-gabi p {
  text-wrap: balance;
}
.intro-gabi {
  flex: 1;
  min-width: 0;
}
.avatar {
  background: var(--grad);
  width: 45px;
  height: 45px;
  border-radius: 16px;
  padding: 4px;
  margin-right: 4px;
}
.gabi-launch:has(+ :popover-open) {
  opacity: 0;
  pointer-events: none;
}
.topline button {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #ffffff0b;
}
h2 {
  font-size: 26px;
}
h2 span,
h3 span {
  color: var(--lime);
  font: 600 14px var(--body);
}
.gabi p {
  font-size: 15px;
  line-height: 1.4;
  margin-top: 4px;
}
.actions-gabi {
  margin: 19px 0 14px;
  padding: 4px;
  background: #131512;
  border-radius: 22px;
  gap: 2px;
}
.actions-gabi button {
  border-radius: 20px;
  flex: 1;
  padding: 10px 0;
  font-size: 14px;
  font-weight: 650;
}
.actions-gabi [aria-pressed="true"],
.send {
  color: #191b16;
  background: var(--grad);
}
.compose {
  background: #161715;
  border: 1px solid #55594d;
  border-radius: 17px;
  padding: 5px;
}
.compose:focus-within {
  border-color: var(--lime);
}
.compose input {
  background: none;
  height: 39px;
  border: 0;
  outline: 0;
  min-width: 0;
  width: 100%;
  padding: 0 6px;
  font-size: 16px;
}
.compose input::placeholder {
  color: #aaaca4;
}
.send {
  width: 39px;
  height: 39px;
  border-radius: 12px;
  flex-shrink: 0;
}
form {
  display: grid;
  grid-template-columns: 100%;
  gap: 8px;
}
.suggestions {
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 5px;
}
.suggestions button {
  font-size: 13px;
  border-radius: 18px;
  padding: 8px 10px;
  background: #ffffff0a;
}
small {
  font-size: 13px;
  margin: 0;
}
.other {
  flex-wrap: wrap;
  margin-top: 8px;
}
.other button,
.setup-gabi button {
  font-size: 14px;
  min-height: 36px;
}
.other svg,
.agenda svg {
  width: 17px;
}
.setup-gabi {
  margin: 14px 0;
}
.agenda {
  border-top: 1px solid var(--line);
  margin-top: 13px;
  padding-top: 16px;
}
.agenda h3 {
  font-size: 19px;
  margin-bottom: 8px;
}
.agenda button {
  width: 100%;
  text-align: left;
  padding: 10px 0;
  font-size: 15px;
}
.agenda b,
form b {
  font-size: 14px;
  font-weight: 600;
  color: var(--lime);
}
.agenda .info {
  flex: 1;
  min-width: 0;
}
.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #8ad6c2;
  flex-shrink: 0;
}
.urgent {
  background: #ffbf7e;
}
.warning {
  color: #ffbf7e;
}
.gabi .available {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  background: #b9ed9110;
  border-radius: 12px;
  padding: 12px;
  color: var(--lime);
}
.privacy {
  border-top: 1px solid var(--line);
  margin-top: 13px;
  padding-top: 14px;
  text-align: center;
}
@media (max-width: 740px) {
  .gabi,
  .gabi-launch {
    bottom: calc(12px + env(safe-area-inset-bottom));
    right: 12px;
  }
  .gabi {
    padding: 16px;
    max-height: calc(100dvh - 24px - env(safe-area-inset-bottom));
  }
  .gabi-launch {
    width: 48px;
    height: 48px;
    border-radius: 18px;
  }
  .gabi-launch svg {
    width: 36px;
    height: 36px;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .gabi-launch:hover {
    transform: translateY(-3px);
  }
  .eyes {
    transform-origin: center;
    animation: blink 7s ease infinite;
  }
  @keyframes blink {
    0%,
    94%,
    98%,
    100% {
      transform: scaleY(1);
    }
    96% {
      transform: scaleY(0.08);
    }
  }
}
</style>
