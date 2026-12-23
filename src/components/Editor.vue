<script setup lang="ts">
import { computed } from "vue";
import { plansFor } from "../services/finance";
import AccountSetup from "./AccountSetup.vue";
import { useUI } from "../composables/ui";
const {
  modal,
  kind,
  form,
  error,
  active,
  isTransfer,
  titles,
  types,
  edit,
  remove,
  today,
  save,
  changeType,
  syncGoal,
  close,
  switchMode,
  mode,
  busy,
  allCats,
  db,
} = useUI();
const expenses = computed(() =>
  kind.value === "tx"
    ? plansFor(db.value, form.value.m).filter((p) => p.kind === 0 && p.cat === form.value.cat && p.sub)
    : [],
);
function chooseExpense(event: Event) {
  const f = form.value;
  const selected = (event.target as HTMLSelectElement).value;
  if (!f.name || f.name === f.sub) f.name = selected;
  f.sub = selected;
}
const capture = (node: unknown) => {
  modal.value = node as HTMLDialogElement | undefined;
};
import { catIcons, cats, variableSources } from "../models/catalog";
const choices = [
  ...new Map(catIcons.map((icon, i) => [icon, cats[i]])),
  ["Banknote", "Revenus"],
  ["Gamepad2", "Jeux"],
  ["ShieldCheck", "Protection"],
  ["PiggyBank", "Épargne"],
  ["Target", "Objectif"],
];
</script>
<template>
  <dialog aria-label="Éditeur" :ref="capture" @cancel="close" @click.self="close">
    <div class="inside">
      <div class="head">
        <h2>
          {{
            kind === "accounts" && !form.id
              ? "Initialiser un compte"
              : ["space", "month", "category"].includes(kind)
                ? titles[kind]
                : (form.id ? "Modifier" : "Ajouter") + " · " + titles[kind]
          }}
        </h2>
        <button aria-label="Fermer" @click="close"><Icon name="X"></Icon></button>
      </div>
      <template v-if="kind === 'space'">
        <p>
          {{
            mode === "demo"
              ? "Tu explores des opérations fictives. Ouvre ton budget personnel pour utiliser tes propres comptes."
              : "Ton budget est conservé sur cet appareil. Tu peux revenir dans la démo sans modifier tes comptes."
          }}
        </p>
        <div class="ctas">
          <button class="primary" @click="switchMode">
            {{ mode === "demo" ? "Passer à mon budget" : "Ouvrir la démo" }}
          </button>
        </div>
      </template>
      <AccountSetup v-else-if="kind === 'accounts' && !form.id" />
      <form v-else @submit.prevent="save">
        <p v-if="kind === 'accounts'">
          Le solde initial est celui de ta date de départ. Le modifier recalcule tout l’historique de ce
          compte.
        </p>
        <template v-if="['accounts', 'debts', 'goals', 'category', 'reminders'].includes(kind)">
          <label>
            Nom
            <input required :readonly="!!form.original" v-model.trim="form.name" maxlength="60" />
          </label>
          <template v-if="kind === 'category'"
            ><label>Sous-catégories séparées par une virgule<input v-model="form.subs" /></label>
            <fieldset>
              <legend>Icône</legend>
              <div class="icons">
                <button
                  v-for="[icon, title] in choices"
                  type="button"
                  :aria-pressed="form.icon === icon"
                  :title="title"
                  :aria-label="title"
                  @click="form.icon = icon"
                >
                  <Icon :name="icon" />
                </button>
              </div></fieldset
          ></template>
          <template v-if="kind === 'reminders'"
            ><label>Date<input type="date" required v-model="form.date" /></label
            ><label>Montant facultatif<input inputmode="decimal" v-model="form.value" /></label
          ></template>
          <label v-if="['accounts', 'debts', 'goals'].includes(kind)"
            >Date de départ<input
              type="date"
              required
              v-model="form.begin"
              :max="kind === 'accounts' ? today : undefined"
              :min="db.start"
          /></label>
          <template v-if="kind === 'accounts'">
            <label v-if="db.couple"
              >Titulaire<select v-model="form.owner">
                <option v-for="(n, i) in [db.profile, db.partner, 'Commun']" :value="i">{{ n }}</option>
              </select></label
            >
            <label class="check"
              ><input type="checkbox" v-model="form.exclude" />Garder ce solde de côté (hors accueil et
              solde disponible)</label
            >
            <small v-if="db.goals.some((g) => g.account === form.id)"
              >Ce compte est lié à un objectif. Son solde reste hors de l’accueil tant que ce lien existe,
              même si tu décoches la case.</small
            >
            <label v-if="form.id" class="check"
              ><input type="checkbox" v-model="form.archived" />Archiver ce compte</label
            >
            <label>
              Banque ou description
              <input v-model="form.bank" maxlength="60" />
            </label>
            <label>
              Couleur
              <select v-model="form.color">
                <option v-for="(c, i) of ['Citron', 'Graphite', 'Menthe', 'Lilas', 'Ambre']" :value="i">
                  {{ c }}
                </option>
              </select>
            </label>
          </template>
          <label v-if="['accounts', 'goals'].includes(kind)">
            {{ kind === "accounts" ? "Solde initial" : "Déjà épargné au départ" }} ({{ db.currency }})
            <input required inputmode="decimal" v-model="form.start" />
          </label>
          <template v-if="kind === 'goals'"
            ><label class="check"><input type="checkbox" v-model="form.investment" />Investissement</label
            ><label
              >Compte d’épargne lié<select v-model="form.account">
                <option value="">Aucun</option>
                <option v-for="a of active" :value="a.id">{{ a.name }}</option>
              </select></label
            >
            <small v-if="form.account"
              >Tout le solde de ce compte sera exclu de l’accueil et du solde disponible. Choisis un compte
              dédié à l’épargne.</small
            >
          </template>
          <template v-if="kind === 'debts'"
            ><label>Capital déjà remboursé<input inputmode="decimal" required v-model="form.start" /></label
            ><label>Taux annuel (%)<input type="number" step="0.001" min="0" v-model="form.rate" /></label
            ><label>Mensualité<input inputmode="decimal" v-model="form.monthly" /></label
            ><label>Jour du prélèvement<input type="number" min="1" max="31" v-model="form.day" /></label
          ></template>
          <template v-if="kind === 'debts' || kind === 'goals'">
            <label>
              {{ kind === "debts" ? "Capital initial" : "Objectif" }} ({{ db.currency }})
              <input required inputmode="decimal" v-model="form.target" />
            </label>
            <label>
              Échéance facultative
              <input type="date" v-model="form.date" />
            </label>
          </template>
        </template>
        <template v-if="kind === 'plans' || kind === 'tx'">
          <label>
            Type
            <select v-model="form.kind" @change="changeType">
              <option v-for="i of kind === 'tx' ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 3]" :value="i">
                {{ types[i] }}
              </option>
            </select>
          </label>
          <label>
            Montant ({{ db.currency }})
            <input required v-model="form.value" inputmode="decimal" placeholder="0,00" />
          </label>
          <label v-if="[0, 1, 5].includes(form.kind)">
            {{ form.kind === 1 ? "Source de revenus" : "Catégorie" }}
            <select
              :required="form.cat !== null"
              v-model="form.cat"
              @change="
                if (kind === 'tx') {
                  if (form.name === form.sub) form.name = '';
                  form.sub = '';
                }
              "
            >
              <option
                v-for="s of form.kind === 1
                  ? [
                      ...new Set([
                        'Salaire',
                        'Aides',
                        ...variableSources,
                        'Autres',
                        ...db.tx.filter((t) => t.kind === 1).map((t) => t.cat),
                        ...db.plans.filter((p) => p.kind === 1).map((p) => p.cat),
                        ...(form.cat ? [form.cat] : []),
                      ]),
                    ]
                  : allCats"
              >
                {{ s }}
              </option>
              <option v-if="form.kind === 1" :value="null">Autre · Nom personnalisé</option>
            </select>
          </label>
          <label v-if="form.kind === 1 && form.cat === null"
            >Nom de la source<input
              required
              maxlength="60"
              v-model.trim="form.sourceName"
              placeholder="Ex. Missions photo"
          /></label>
          <label v-if="form.kind === 1 && kind === 'plans'" class="check"
            ><input type="checkbox" v-model="form.fixed" />Revenu fixe</label
          >
          <template v-if="form.kind === 0"
            ><label class="check"><input type="checkbox" v-model="form.fixed" />Dépense fixe</label
            ><label v-if="kind === 'tx'" class="check"
              ><input type="checkbox" v-model="form.pleasure" />Plaisir (sinon obligatoire)</label
            ></template
          >
          <label v-if="kind === 'plans' && form.kind === 0"
            >Nom de la dépense (facultatif)<input
              maxlength="60"
              v-model="form.sub"
              placeholder="Ex. Netflix"
          /></label>
          <template v-if="kind === 'tx'">
            <label v-if="[0, 5].includes(form.kind) && expenses.length"
              >Dépense prévue
              <select :value="form.sub || ''" @change="chooseExpense">
                <option value="">Autre dépense</option>
                <option v-for="p in expenses" :value="p.sub">{{ p.sub }}</option>
                <option v-if="form.sub && !expenses.some((p) => p.sub === form.sub)" :value="form.sub">
                  {{ form.sub }}
                </option>
              </select>
            </label>
            <label v-else-if="[0, 1, 5].includes(form.kind)"
              >Sous-catégorie<input list="subs" v-model="form.sub" /><datalist id="subs">
                <option
                  v-for="sub of db.tags.find((c) => c.name === form.cat)?.subs"
                  :value="sub"
                /></datalist
            ></label>
            <label v-if="form.kind === 4"
              >Dont intérêts<input inputmode="decimal" required v-model="form.interest"
            /></label>
            <label>
              {{ isTransfer ? "Compte à débiter" : "Compte" }}
              <select
                required
                v-model="form.account"
                @change="
                  form.to === form.account && (form.to = active.find((a) => a.id !== form.account)?.id)
                "
              >
                <option v-for="a of active" :value="a.id">{{ a.name }}</option>
              </select>
            </label>
            <template v-if="isTransfer">
              <label>
                Compte à créditer
                <select required v-model="form.to">
                  <option :disabled="a.id === form.account" v-for="a of active" :value="a.id">
                    {{ a.name }}
                  </option>
                </select>
              </label>
              <button type="button" class="text" v-if="active.length < 2" @click="edit('accounts')">
                Créer un deuxième compte
              </button>
              <label v-if="db.goals.length || form.kind !== 2">
                {{ form.kind === 2 ? "Affecter aussi à une épargne" : "Objectif" }}
                <select :required="form.kind !== 2" v-model="form.goal" @change="syncGoal">
                  <option v-if="form.kind === 2" value="">Aucune affectation</option>
                  <option v-for="g of db.goals" :value="g.id">{{ g.name }}</option>
                </select>
              </label>
              <button
                type="button"
                class="text"
                v-if="!db.goals.length && form.kind !== 2"
                @click="edit('goals')"
              >
                Créer un objectif
              </button>
            </template>
            <template v-if="form.kind === 4">
              <label>
                Dette
                <select required v-model="form.debt">
                  <option v-for="d of db.debts" :value="d.id">{{ d.name }}</option>
                </select>
              </label>
              <button type="button" class="text" v-if="!db.debts.length" @click="edit('debts')">
                Créer une dette
              </button>
            </template>
            <label>
              Libellé facultatif
              <input v-model="form.name" maxlength="90" />
            </label>
            <label>
              Date réelle
              <input
                type="date"
                required
                v-model="form.date"
                @change="form.wait = form.wait || form.date > today"
              />
            </label>
            <label class="check">
              <input type="checkbox" v-model="form.wait" />
              En attente (exclu des totaux)
            </label>
            <label>
              Notes
              <input v-model="form.notes" maxlength="250" />
            </label>
          </template>
          <template v-else>
            <label>
              Compte proposé<select v-model="form.account">
                <option value="">Aucun</option>
                <option v-for="a in active" :value="a.id">{{ a.name }}</option>
              </select></label
            >
            <label v-if="form.kind === 3"
              >Enveloppe<select v-model="form.goal">
                <option value="">Toute l’épargne</option>
                <option v-for="g in db.goals" :value="g.id">{{ g.name }}</option>
              </select></label
            >
            <label v-if="form.rec">Dernier mois facultatif<input type="month" v-model="form.until" /></label
            ><label
              >Jour d’échéance facultatif
              <input type="number" min="1" max="31" v-model="form.day" />
            </label>
            <label class="check">
              <input type="checkbox" v-model="form.rec" />
              Répéter tous les mois
            </label>
          </template>
        </template>
        <label v-if="['plans', 'tx', 'month'].includes(kind)">
          {{ kind === "plans" ? "Mois de départ" : "Mois budgétaire" }}
          <input
            type="month"
            required
            v-model="form.m"
            pattern="[1-9][0-9]{3}-(0[1-9]|1[0-2])"
            placeholder="AAAA-MM"
          />
        </label>
        <small v-if="kind === 'plans'"
          >Une prévision ne change pas ton solde. Enregistre le paiement une seule fois lorsqu’il a
          lieu.</small
        >
        <small v-if="kind === 'tx'">{{
          isTransfer
            ? "Un seul enregistrement met à jour les deux comptes et l’éventuel objectif."
            : "La date réelle suit ton relevé. Pour un salaire reçu en fin de mois, tu peux choisir le mois suivant pour le budget."
        }}</small>
        <p v-if="error" role="alert">{{ error }}</p>
        <div class="actions">
          <button type="button" class="danger" v-if="form.id" @click="remove">Supprimer</button>
          <button type="button" @click="close">Annuler</button>
          <button class="primary" :disabled="busy">
            {{ kind === "month" ? "Afficher" : "Enregistrer" }}
          </button>
        </div>
      </form>
    </div>
  </dialog>
</template>
