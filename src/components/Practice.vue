<script setup lang="ts">
import GuideArrow from "./GuideArrow.vue";
import { computed, ref } from "vue";
import { exercise } from "../models/exercise";
import { balance, cents, summary, plansFor, progress } from "../services/finance";
import { useUI } from "../composables/ui";
import { today, now } from "../utils/date";
const { mode, startPersonal, accounts, go, db } = useUI();

const hasAccount = computed(() => accounts.value.some((a) => !a.archived));
const step = ref(0);
const emit = defineEmits<{ complete: [value: boolean] }>();
const initial = ref("500"),
  spent = ref("20"),
  opening = ref(50000),
  expense = ref(2000),
  error = ref("");
const book = computed(() => exercise(step.value, opening.value, expense.value));
const totals = computed(() => summary(book.value, now));
const food = computed(() => plansFor(book.value, now)[0]);
const eur = (n: number) =>
  (n / 100).toLocaleString("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
const lessons = computed(() => [
  {
    title: "Pars du solde de ta banque",
    body: "Dans Comptes, donne un nom et une date à ton solde. Essaie ici avec « Compte courant », aujourd’hui et 500 €. Les achats déjà débités sont inclus.",
    action: "Initialiser le compte",
  },
  {
    title: "Prévois tes courses",
    body: "Dans Budget → Ajouter, choisis Dépense puis Alimentation. Prévois 80 € pour le reste du mois. La banque ne sera pas débitée.",
    action: "Prévoir 80 €",
  },
  {
    title: "Note un achat en attente",
    body: "Tu viens de faire des courses. La carte n’est pas encore débitée. Dans Transactions, saisis le montant et coche « En attente ».",
    action: "Mettre en attente",
  },
  {
    title: "Confirme le débit",
    body: "La banque a débité tes courses. Rouvre la même ligne et décoche « En attente ». Dans Transactions, pense ensuite à enregistrer.",
    action: "Valider le paiement",
  },
  {
    title: "Mets 100 € de côté",
    body: "Dans cet exemple, un livret et un objectif Voyage sont prêts. Choisis Transfert, puis le livret et l’objectif. Un seul enregistrement suffit.",
    action: "Transférer 100 €",
  },
  {
    title: "Fais le point sur ton mois",
    body: "Les 100 € versés sur le livret ont fait progresser ton voyage. Ils ne font plus partie du solde disponible. Retrouve le livret dans Comptes et ton objectif dans Épargne.",
    action: "",
  },
]);
const current = computed(() => lessons.value[step.value]);
function advance() {
  try {
    if (step.value === 0) opening.value = cents(initial.value, false);
    if (step.value === 2) expense.value = cents(spent.value);
    error.value = "";
    if (step.value < 5) step.value++;
    emit("complete", step.value === 5);
  } catch (e) {
    error.value = (e as Error).message;
  }
}
function back(n: number) {
  step.value = n;
  error.value = "";
  emit("complete", false);
}
</script>
<template>
  <section class="practice">
    <div class="lesson">
      <div class="eyebrow"><Icon name="BookOpen" /> Exercice guidé · {{ Math.min(step + 1, 5) }} / 5</div>
      <div class="ticks" aria-hidden="true"><i v-for="i in 5" :class="{ reached: i <= step + 1 }" /></div>
      <div aria-live="polite">
        <h2>{{ current.title }}</h2>
        <p>{{ current.body }}</p>
      </div>
      <form v-if="step < 5" @submit.prevent="advance">
        <label v-if="step === 0"
          ><span><GuideArrow /> Solde initial du compte courant (€)</span
          ><input required inputmode="decimal" v-model="initial"
        /></label>
        <label v-if="step === 2"
          ><span><GuideArrow /> Montant des courses (€)</span
          ><input required inputmode="decimal" v-model="spent"
        /></label>
        <p class="feedback" v-if="step === 4">
          Après les courses, ton solde est de <b>{{ eur(totals.balance) }}</b>.
        </p>
        <label v-if="step === 3" class="check"
          ><GuideArrow /><input type="checkbox" checked @change="advance" />En attente ·
          {{ eur(expense) }}</label
        >
        <small v-if="step === 4 && totals.balance < 10000"
          >Ce transfert fictif mettra ton compte à découvert.</small
        >
        <small role="alert" v-if="error">{{ error }}</small>
        <div class="buttons">
          <GuideArrow v-if="step !== 3" /><button class="primary">
            {{ current.action }}<Icon name="ChevronRight" />
          </button>
          <button v-if="step" class="text" type="button" @click="back(step - 1)">Retour</button>
        </div>
      </form>
      <div class="finish" v-else>
        <h3>Tutoriel terminé</h3>
        <p v-if="mode === 'demo'">
          Crée ton premier compte ou retrouve ton espace personnel. Tu pourras choisir quand initialiser ton
          budget et revenir à la démo.
        </p>
        <div class="buttons">
          <button
            v-if="mode === 'demo' || !hasAccount"
            class="primary start-personal"
            @click="startPersonal"
          >
            {{ mode === "demo" ? "Commencer mon budget" : "Créer mon compte" }}
          </button>
          <button v-else class="primary" @click="go(db.plans.length ? 3 : 11)">
            {{ db.plans.length ? "Ouvrir mon budget" : "Initialiser mon budget" }}
          </button>
          <button class="text" @click="back(0)">Recommencer</button>
        </div>
      </div>
    </div>
    <aside class="sample" aria-live="polite">
      <small class="eyebrow"><Icon name="Wallet" /> Exemple fictif</small>
      <div class="bank-total">
        <small>Solde disponible</small><strong>{{ step ? eur(totals.balance) : "—" }}</strong>
      </div>
      <div class="figures" v-for="a of book.accounts">
        <span>{{ a.name }}</span><b>{{ step ? eur(balance(book, a, today)) : "—" }}</b>
      </div>
      <div v-if="step === 3" class="figures amber">
        <span>Courses en attente</span><b>{{ eur(expense) }}</b>
      </div>
      <div v-if="food" class="food">
        <div class="figures">
          <span>Alimentation</span><b>{{ eur(food.used) }} sur {{ eur(food.value) }}</b>
        </div>
        <progress :max="food.value" :value="food.used" aria-label="Budget alimentation consommé" />
        <small v-if="step >= 4"
          >{{ food.used > food.value ? "Dépassement" : "Encore disponible" }} ·
          {{ eur(Math.abs(food.value - food.used)) }}</small
        >
      </div>
      <div v-if="step >= 5" class="figures">
        <span>Objectif Voyage</span><b>{{ eur(progress(book, book.goals[0], today)) }}</b>
      </div>
      <div v-if="step" class="figures lime">
        <span>Reste à dépenser</span><b>{{ eur(totals.available) }}</b>
      </div>
      <p v-if="step < 4">
        {{
          [
            "Ton solde apparaîtra ici après la première étape.",
            "Ton solde de départ est inclus dans le budget.",
            "Les 80 € sont prévus. Ton compte n’a pas été débité.",
            "L’achat reste hors des dépenses réelles jusqu’au débit.",
          ][step]
        }}
      </p>
    </aside>
  </section>
</template>
<style scoped>
.finish {
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
.finish h3 {
  margin: 0 0 12px;
  color: var(--lime);
  font: 500 19px var(--display);
}
.finish .primary {
  max-width: 100%;
  white-space: normal;
  min-height: 46px;
  height: auto;
  padding: 10px 16px;
}

.practice {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  border: 1px solid var(--line);
  border-radius: 26px;
  background: linear-gradient(125deg, #2c2a21, #1e201d 60%);
  overflow: hidden;
}
.lesson,
.sample {
  min-width: 0;
  padding: clamp(22px, 3vw, 48px);
}
.eyebrow {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ffce62;
  font-weight: 500;
  font-size: 15px;
}
.ticks {
  display: flex;
  gap: 6px;
  margin: 18px 0 26px;
}
.ticks i {
  flex: 1;
  background: var(--line);
  height: 4px;
  border-radius: 8px;
}
.ticks .reached {
  background: var(--grad);
}
.lesson h2 {
  font-size: clamp(22px, 2.1vw, 32px);
}
.lesson p {
  color: #deded6;
  line-height: 1.6;
  margin: 14px 0 20px;
}
.lesson .feedback {
  margin: 0;
  color: var(--lime);
}
.buttons,
.figures {
  display: flex;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}
.buttons button {
  min-height: 42px;
}
.sample {
  background: radial-gradient(ellipse at 98% 0%, #a7e69518, transparent 65%), #15181588;
  overflow-wrap: anywhere;
}
.sample .eyebrow,
.lime {
  color: var(--lime);
}
.bank-total {
  margin: 22px 0 12px;
}
.bank-total strong {
  font: 500 clamp(30px, 3.8vw, 52px) var(--display);
  letter-spacing: -0.025em;
}
.figures {
  justify-content: space-between;
  border-top: 1px solid var(--line);
  padding: 13px 0;
  gap: 6px;
}
.amber {
  color: #ffce62;
}
.food progress {
  margin: 0 0 8px;
  width: 100%;
}
.food {
  padding-bottom: 10px;
}
@media (max-width: 760px) {
  .practice {
    grid-template-columns: 1fr;
  }
  .lesson,
  .sample {
    padding: 18px;
  }
  .lesson p {
    font-size: 15px;
    line-height: 1.45;
    margin: 10px 0 14px;
  }
  .ticks {
    margin: 12px 0 15px;
  }
  .bank-total {
    margin: 14px 0 6px;
  }
  .figures {
    padding: 10px 0;
    font-size: 14px;
  }
  .buttons {
    gap: 10px;
  }
}
</style>
