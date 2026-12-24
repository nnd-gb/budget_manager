<script setup lang="ts">
import { computed, nextTick, ref, shallowRef, watch } from "vue";
import { displayNames } from "../models/profile";
import { useUI } from "../composables/ui";
import {
  buildMonth,
  checkLines,
  groups,
  lineName,
  newLine,
  periods,
  simulation,
  type DraftLine,
} from "../services/monthSetup";
import { summary, cents, sum, availableAccountIds } from "../services/finance";
import { unit } from "../models/catalog";
import { today, monthText, last } from "../utils/date";
import GuideArrow from "./GuideArrow.vue";
import SetupAccounts from "./SetupAccounts.vue";
import SetupLine from "./SetupLine.vue";

const props = defineProps<{ practice?: boolean }>();
const emit = defineEmits<{ follow: [] }>();
const { s, mode, db, go, month, busy, masked, startPersonal, accounts } = useUI();
const fictive = shallowRef({ ...simulation(), accounts: [] as typeof db.value.accounts });
const practiceName = ref("Camille");
const book = computed(() =>
  props.practice ? { ...fictive.value, profile: practiceName.value.trim() || "Moi" } : db.value,
);
const names = computed(() => displayNames(book.value).join(" et "));
const editing = ref(false);
const accountStep = ref<InstanceType<typeof SetupAccounts>>();
function demoAccounts(accounts: typeof db.value.accounts) {
  fictive.value = { ...fictive.value, accounts };
}
const { full, partial, current } = periods(today);
const fullLabel = monthText(full);
const currentLabel = monthText(current);
const active = computed(() => book.value.accounts.filter((a) => !a.archived));
const drafts = ref<DraftLine[][]>(groups.map(() => []));
const noVariableIncome = ref(false);
// Conserver les lignes saisies pour permettre de revenir sur le choix avant confirmation.
const includedDrafts = computed(() =>
  drafts.value.map((rows, index) => (index === 1 && noVariableIncome.value ? [] : rows)),
);
const lines = computed(() => includedDrafts.value.flat());
const titles = [
  "Tes comptes",
  "Tes sources de revenus fixes",
  "Tes sources de revenus variables",
  "Tes dépenses fixes",
  "Tes dépenses variables",
  "Ton épargne",
  "Finir le mois en cours",
  "Vérifie ton budget",
];
const flow = [0, 1, 2, 3, 4, 5, ...(partial ? [6] : []), 7];
const actions = [
  "Ajouter une source de revenus fixes",
  "Ajouter une source de revenus variables",
  "Ajouter une dépense fixe",
  "Ajouter une dépense variable",
  "Ajouter un objectif",
];
const hints = [
  "Commence par les revenus réguliers, comme ton salaire ou une pension.",
  "Pense aux missions, primes et autres revenus irréguliers. Indique une estimation prudente.",
  "Pense au loyer, aux factures et aux abonnements dont le montant est stable.",
  "Choisis une limite pour chaque dépense. Netflix et Amazon peuvent par exemple partager la catégorie Abonnements.",
  "Indique le versement mensuel et la cible totale. Une prévision ne déplace pas encore ton argent.",
];
let seeded = false;
watch(active, (accounts) => {
  for (const l of drafts.value.flat()) {
    if (!accounts.some((a) => a.id === l.account)) l.account = "";
    if (!accounts.some((a) => a.id === l.destination)) l.destination = "";
  }
});
const step = ref(0),
  error = ref(""),
  heading = ref<HTMLElement>();
const position = computed(() => flow.indexOf(step.value));
const fields = computed(() => drafts.value[step.value - 1] || []);
const lineSection = computed(() => step.value >= 1 && step.value <= 5);
const skippingVariableIncome = computed(() => step.value === 2 && noVariableIncome.value);
const emptyStep = computed(
  () => lineSection.value && !fields.value.length && !skippingVariableIncome.value,
);
const folded = ref(new Set<string>());
async function addLine() {
  error.value = "";
  for (const l of fields.value) {
    try {
      checkLines(book.value, [l]);
      if (!l.day || (Number.isInteger(l.day) && l.day >= 1 && l.day <= 31)) folded.value.add(l.id);
    } catch {
      /* Une ligne incomplète reste ouverte. */
    }
  }
  fields.value.push(newLine(step.value - 1, book.value));
  await nextTick();
  const rows = heading.value?.parentElement?.querySelectorAll("fieldset");
  rows?.[rows.length - 1]?.querySelector<HTMLElement>("input,select")?.focus();
}
function removeLine(index: number) {
  error.value = "";
  folded.value.delete(fields.value[index].id);
  fields.value.splice(index, 1);
}
const scale = computed(() => unit(book.value.currency));
function money(n: number) {
  if (!props.practice && masked.value) return "••••";
  return (n / scale.value).toLocaleString("fr-FR", {
    style: "currency",
    currency: book.value.currency,
    minimumFractionDigits: 0,
  });
}
function numeric(raw: string) {
  try {
    return cents(raw, false, scale.value);
  } catch {
    return 0;
  }
}
function total(kind: number, bridge = false) {
  return sum(
    lines.value.filter((l) => groups[l.group].kind === kind),
    (l) => numeric(bridge ? l.bridge : l.amount),
  );
}
const net = computed(() => total(1) - total(0) - total(3));
const preview = ref<ReturnType<typeof summary>>();
const opening = computed(() => {
  const d = book.value;
  const ids = availableAccountIds(d);
  for (const l of lines.value)
    if (groups[l.group].kind === 3 && !l.goal && l.destination) ids.delete(l.destination);
  if (
    d.tx.length ||
    d.plans.length ||
    d.accounts.some((a) => a.archived) ||
    lines.value.some((l) => numeric(l.bridge) && !ids.has(l.account))
  )
    return null;
  return sum(
    active.value.filter((a) => ids.has(a.id)),
    (a) => a.start,
  );
});
const transition = computed(() => total(1, true) - total(0, true) - total(3, true));
async function jump(n: number) {
  error.value = "";
  step.value = n;
  folded.value.clear();
  await nextTick();
  heading.value?.focus({ preventScroll: true });
  heading.value?.scrollIntoView({ block: "start" });
}
async function advance() {
  error.value = "";
  try {
    if (editing.value) {
      accountStep.value?.confirmDemo();
      return;
    }
    if (!active.value.length) throw Error("Crée un compte pour continuer.");
    if (step.value === 0 && props.practice && !seeded) {
      drafts.value = groups.map((_, i) => [newLine(i, book.value, true)]);
      seeded = true;
    }
    if (lineSection.value) checkLines(book.value, includedDrafts.value.slice(0, step.value).flat());
    if (step.value === 5 && !lines.value.length)
      throw Error("Ajoute au moins une source de revenus, une dépense ou un objectif avant de terminer.");
    if (step.value === 7) {
      if (props.practice) {
        emit("follow");
        return;
      }
      const updated = buildMonth(book.value, lines.value);
      await s.commit(updated);
      month.value = current;
      go(3);
      s.notify(
        "Budget de " +
          fullLabel.toLowerCase() +
          " enregistré. Tu peux suivre tes opérations dès aujourd’hui.",
      );
      return;
    }
    const next = flow[position.value + 1];
    if (next === 7) preview.value = summary(buildMonth(book.value, lines.value), full);
    await jump(next);
  } catch (e) {
    folded.value.clear();
    error.value = (e as Error).message;
  }
}
</script>
<template>
  <form class="planner" @submit.prevent="advance">
    <div class="left">
      <div class="step-label">
        {{ practice ? "Exemple fictif" : mode === "demo" ? "Budget démo" : "Mon budget" }} · Étape
        {{ position + 1 }} sur {{ flow.length }}
      </div>
      <div class="track" aria-hidden="true">
        <i v-for="(_, i) in flow" :class="{ done: i <= position }" />
      </div>
      <h2 ref="heading" tabindex="-1">{{ titles[step] }}</h2>
      <template v-if="step === 0">
        <label class="practice-name" v-if="practice && !editing"
          >Nom d’utilisateur fictif
          <input
            v-model.trim="practiceName"
            maxlength="60"
            autocomplete="off"
            placeholder="Prénom ou pseudo"
          />
        </label>
        <SetupAccounts
          ref="accountStep"
          :book="book"
          :money="money"
          :practice="!!practice"
          @change="demoAccounts"
          @editing="editing = $event"
        />
        <div class="timeline" v-if="!editing">
          <div v-if="partial">
            <b
              >{{
                Number(today.slice(8)) === last(current)
                  ? "Aujourd’hui"
                  : "Du " + Number(today.slice(8)) + " au " + last(current)
              }}
              · {{ currentLabel }}</b
            >
            <p>
              Pars du solde du jour. À la fin du parcours, indique seulement ce qu’il reste à recevoir ou à
              payer.
            </p>
          </div>
          <div>
            <b>1er {{ fullLabel.toLowerCase() }}</b>
            <p>
              Ton premier budget complet commence ici. Seuls les soldes inclus et les opérations validées
              comptent pour le report.
            </p>
          </div>
        </div>
      </template>
      <template v-else-if="lineSection">
        <p>{{ hints[step - 1] }}</p>
        <label v-if="step === 2" class="check no-income" :class="{ selected: noVariableIncome }">
          <input type="checkbox" v-model="noVariableIncome" @change="error = ''" />
          <span
            >Aucune pour le moment
            <small
              >Tu pourras ajouter une source plus tard dans Budget → Ajouter un revenu variable.</small
            ></span
          >
        </label>
        <template v-if="!skippingVariableIncome">
          <p v-if="step <= 4" class="tip">
            {{
              step <= 2
                ? "Choisis « Autre » pour nommer ta source de revenus comme tu veux."
                : "Choisis « Autre » pour donner le nom de ton choix à la dépense. Tu peux aussi créer une catégorie en bas de la liste."
            }}
          </p>
          <template v-for="(line, index) in fields" :key="line.id">
            <button
              class="summary-row"
              type="button"
              v-if="folded.has(line.id)"
              @click="folded.delete(line.id)"
            >
              <span
                >{{ lineName(book, line)
                }}<small>{{ line.category || groups[line.group].title }}</small></span
              ><b>{{ money(numeric(line.amount)) }}</b
              ><span class="text">Modifier</span>
            </button>
            <SetupLine
              v-else
              :line="line"
              :book="book"
              :full="full"
              :index="index"
              :categories="
                lines.filter((l) => l !== line && l.category.trim()).map((l) => l.category.trim())
              "
              @remove="removeLine(index)"
          /></template>
          <button type="button" class="add-line" @click="addLine">
            <GuideArrow v-if="!fields.length" /><Icon v-else name="Plus" />{{ actions[step - 1] }}
          </button>
          <small v-if="!fields.length && step !== 2"
            >Rien à ajouter ici ? Tu peux passer cette étape.</small
          >
        </template>
        <p v-else-if="fields.length" class="tip">
          Les lignes de cette étape sont écartées du calcul. Décoche la case pour les retrouver avant de
          terminer.
        </p>
      </template>
      <template v-else-if="step === 6">
        <p>
          Pour {{ currentLabel.toLowerCase() }}, saisis uniquement les montants encore attendus, en plus des
          opérations déjà notées. Laisse vide si tout est réglé.
        </p>
        <p class="tip">
          Loyer déjà payé ? Laisse vide. Encore {{ money(60 * scale) }} de courses ? Inscris 60. Ces
          montants ne se répéteront pas.
        </p>
        <label class="bridge" v-for="line in lines"
          ><span
            >{{ lineName(book, line)
            }}<small
              >{{ line.category || groups[line.group].title }} · {{ money(numeric(line.amount)) }} le mois
              prochain</small
            ></span
          >
          <input v-model="line.bridge" inputmode="decimal" :placeholder="'0 ' + book.currency"
        /></label>
        <div class="line-total">
          Variation prévue sur ces lignes <b>{{ money(transition) }}</b>
        </div>
        <div v-if="opening !== null" class="tip">
          <b>Fin de mois estimée · {{ money(opening + transition) }}</b>
          <small
            >Solde de départ disponible ({{ money(opening) }}) après les montants indiqués ici, hors comptes
            mis de côté.</small
          >
        </div>
        <small
          >Pour un achat exceptionnel, ajoute une prévision ponctuelle dans le budget du mois en cours. Les
          paiements en attente se valident dans Transactions.</small
        >
      </template>
      <template v-else>
        <p v-if="practice">
          Tu as terminé la préparation fictive. Tu peux passer directement à ton compte ou essayer le suivi
          des opérations.
        </p>
        <p v-else>
          Vérifie les montants avant de les ajouter. Tu pourras les modifier dans Budget. Aucune opération
          bancaire ne sera créée.
        </p>
        <button type="button" class="text no-income-review" v-if="noVariableIncome" @click="jump(2)">
          Sources de revenus variables · Aucune pour le moment <Icon name="Pencil" />
        </button>
        <div class="review" v-for="line in lines">
          <span
            >{{ lineName(book, line)
            }}<small
              >{{ line.category || groups[line.group].title }} · {{ line.repeat ? "Mensuel" : "Une fois" }}
              {{ line.day ? "· le " + line.day : "" }}</small
            ><small v-if="numeric(line.bridge)"
              >Fin du mois en cours · {{ money(numeric(line.bridge)) }}</small
            ></span
          >
          <b>{{ money(numeric(line.amount)) }}</b>
        </div>
        <div class="line-total">
          Reste prévu sur les revenus de {{ fullLabel.toLowerCase() }}
          <b>{{ money(preview?.planned ?? 0) }}</b>
        </div>
        <small>Inclut les prévisions existantes, hors report.</small>
        <button type="button" class="text add" @click="jump(1)">Modifier mes choix</button>
      </template>
      <div v-if="step === 7 && practice" class="finish-preparation">
        <button type="button" class="outline start-personal" @click="startPersonal">
          {{
            mode === "demo"
              ? "Passer à mon budget"
              : accounts.some((a) => !a.archived)
                ? "Retour à mon accueil"
                : "Créer mon compte"
          }}
          <Icon name="ChevronRight" />
        </button>
        <small>Le suivi guidé est facultatif. Aucun montant fictif ne sera copié.</small>
      </div>
      <p role="alert" v-if="error">{{ error }}</p>
      <div class="controls" v-if="!editing && active.length">
        <button type="button" v-if="step" class="text" @click="jump(flow[position - 1])">
          <Icon name="ChevronLeft" />Retour
        </button>
        <span class="forward"
          ><GuideArrow v-if="!emptyStep" /><button
            class="primary"
            :class="{ skip: emptyStep }"
            :disabled="busy || !active.length"
          >
            {{
              step === 7
                ? practice
                  ? "Suivre les opérations"
                  : "Enregistrer le budget"
                : step === 0
                  ? "Mes sources de revenus"
                  : emptyStep
                    ? "Passer cette étape"
                    : "Continuer"
            }}
          </button></span
        >
      </div>
    </div>
    <aside>
      <small class="step-label"
        ><Icon name="CalendarDays" /> Dès le 1er {{ fullLabel.toLowerCase() }}</small
      >
      <h3>{{ step ? "Mes prévisions" : "Mon mois type" }}</h3>
      <p class="budget-owner" v-if="names">
        <Icon name="Users" /><bdi>{{ names }}</bdi>
      </p>
      <p v-if="!step">
        Ajoute chaque source de revenus et chaque dépense au fil de tes idées. Tu peux revenir en arrière à
        tout moment.
      </p>
      <template v-else>
        <div v-for="(g, i) in groups" class="preview" :class="{ highlight: i === step - 1 }">
          <Icon :name="g.icon" /><span>{{ g.title }}</span
          ><b>{{
            money(
              sum(
                lines.filter((l) => l.group === i),
                (l) => numeric(l.amount),
              ),
            )
          }}</b>
        </div>
        <div class="net">
          <small>Reste de ces prévisions</small><strong :class="{ warn: net < 0 }">{{ money(net) }}</strong>
        </div>
        <small v-if="net < 0">Les sorties prévues dépassent les revenus saisis.</small>
      </template>
      <p class="tip" v-if="partial">
        En cours de mois, ne ressaisis jamais un paiement déjà inclus dans ton solde de départ.
      </p>
    </aside>
  </form>
</template>
<style scoped>
.finish-preparation {
  padding: 16px 0;
  border-block: 1px solid var(--line);
}
.finish-preparation button {
  margin-bottom: 8px;
  white-space: normal;
  min-height: 44px;
  height: auto;
  max-width: 100%;
  padding: 10px 16px;
  color: var(--lime);
}

.no-income {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: 14px;
  cursor: pointer;
  margin: 16px 0;
}
.no-income input {
  flex-shrink: 0;
  margin-top: 3px;
  accent-color: var(--lime);
}
.no-income.selected {
  border-color: var(--lime);
  background: #b9ed910b;
}
.no-income small {
  display: block;
  margin-top: 4px;
}
.no-income-review {
  white-space: normal;
  text-align: left;
  margin-bottom: 12px;
  gap: 8px;
}
.no-income-review svg {
  flex-shrink: 0;
  width: 16px;
}

.budget-owner {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--lime);
}
.budget-owner svg {
  flex-shrink: 0;
  width: 18px;
}
.budget-owner bdi {
  min-width: 0;
}
.practice-name {
  margin: 16px 0;
}

.planner {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 0;
  border: 1px solid var(--line);
  border-radius: 24px;
  overflow: hidden;
  background: linear-gradient(125deg, #2c2a21, #1e201d 60%);
}
.left,
aside {
  min-width: 0;
  padding: clamp(20px, 3vw, 40px);
  overflow-wrap: anywhere;
}
aside {
  background: radial-gradient(ellipse at 98% 0%, #a7e69518, transparent 65%), #15181588;
}
.step-label,
.forward,
.controls,
.review,
.line-total,
.preview,
.bridge {
  display: flex;
  align-items: center;
  gap: 12px;
}
.step-label {
  color: #ffce62;
  font-weight: 500;
  font-size: 15px;
}
.track {
  display: flex;
  gap: 5px;
  margin: 15px 0 24px;
}
.track i {
  height: 4px;
  flex: 1;
  background: var(--line);
  border-radius: 10px;
}
.track .done {
  background: var(--grad);
}
.planner h2 {
  scroll-margin: 88px;
  font-size: clamp(21px, 2vw, 29px);
}
h2:focus {
  outline: none;
}
h3 {
  font: 500 24px var(--display);
  margin-bottom: 15px;
}
.planner p {
  line-height: 1.5;
  margin: 12px 0 16px;
}
.planner .tip {
  border-left: 2px solid #ffce62;
  padding-left: 13px;
  font-size: 14px;
}
.net strong,
.timeline b {
  color: var(--lime);
}
.preview,
.review,
.line-total,
.bridge {
  border-top: 1px solid var(--line);
  padding: 14px 0;
  justify-content: space-between;
}
.review span,
.bridge span {
  flex: 1;
  min-width: 0;
}
.planner small {
  line-height: 1.45;
}

.add {
  margin: 8px 0;
}
.timeline {
  margin-top: 16px;
}
.timeline div {
  padding: 0 0 2px 18px;
  position: relative;
  border-left: 1px solid #b9ed9160;
}
.timeline div:before {
  content: "";
  position: absolute;
  left: -5px;
  top: 5px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--lime);
}
.timeline p {
  margin: 4px 0 12px;
}
.controls {
  margin-top: 20px;
  justify-content: space-between;
  flex-wrap: wrap;
}
.forward {
  margin-left: auto;
}
.bridge input {
  max-width: 110px;
}
.net {
  margin-top: 14px;
}
.net strong {
  display: block;
  font: 500 clamp(23px, 3vw, 40px) var(--display);
  letter-spacing: -0.025em;
}
.planner [role="alert"],
.net strong.warn {
  color: #ffbd81;
}
@media (max-width: 800px) {
  .planner {
    grid-template-columns: 100%;
  }
  .planner p {
    font-size: 15px;
  }
  .planner h3 {
    margin: 10px 0;
  }
  .controls {
    gap: 10px;
  }
}
@media (max-width: 480px) {
  .left,
  aside {
    padding: 16px;
  }
  .controls button {
    font-size: 14px;
  }
  .controls .primary {
    padding: 0 14px;
  }
  .forward {
    gap: 7px;
  }
  .review,
  .preview,
  .line-total {
    flex-wrap: wrap;
  }
}

.summary-row {
  width: 100%;
  display: flex;
  align-items: center;
  text-align: left;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}
.summary-row span:first-child {
  flex: 1;
  min-width: 80px;
}
.summary-row .text {
  font-size: 14px;
}
.controls .skip {
  background: none;
  color: var(--lime);
  padding: 0 6px;
}
.preview span {
  flex: 1;
}
.add-line {
  display: flex;
  width: 100%;
  min-height: 48px;
  gap: 8px;
  align-items: center;
  justify-content: center;
  border: 1px dashed #b9ed9177;
  border-radius: 12px;
  padding: 10px 12px;
  color: var(--lime);
  font-weight: 500;
  margin: 18px 0 12px;
}
.add-line:hover {
  background: #b9ed9110;
}
.add-line svg,
.preview svg {
  width: 18px;
  flex-shrink: 0;
}
.preview.highlight {
  color: var(--lime);
}
@media (max-width: 480px) {
  .preview svg {
    display: none;
  }
  .add-line {
    font-size: 14px;
  }
  .forward {
    max-width: 100%;
  }
  .forward svg {
    width: 22px;
  }
}
</style>
