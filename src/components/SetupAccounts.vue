<script setup lang="ts">
import { computed, ref } from "vue";
import type { Account, Book } from "../models/book";
import { holder } from "../models/profile";
import { useUI } from "../composables/ui";
import { today, uid } from "../utils/date";
import { cents, availableAccountIds } from "../services/finance";
import GuideArrow from "./GuideArrow.vue";
const props = defineProps<{ practice: boolean; book: Book; money: (n: number) => string }>();
const emit = defineEmits<{ change: [accounts: Account[]]; editing: [open: boolean] }>();
const { edit, s, busy } = useUI();
const availableIds = computed(() => availableAccountIds(props.book));
const accounts = computed(() => props.book.accounts.filter((a) => !a.archived));
const current = ref<Account>();
const amount = ref("");
const error = ref("");
function start(a?: Account) {
  error.value = "";
  if (!props.practice) {
    edit("accounts", a);
    return;
  }
  const second = accounts.value.length > 0;
  current.value = a
    ? { ...a }
    : {
        id: "",
        name: second ? "Livret" : "Compte courant",
        begin: today,
        start: second ? 0 : 50000,
        bank: "",
        color: second ? 2 : 0,
        exclude: second,
      };
  amount.value = String(current.value.start / 100).replace(".", ",");
  emit("editing", true);
}
function cancel() {
  current.value = undefined;
  error.value = "";
  emit("editing", false);
}
function confirmDemo() {
  const a = current.value;
  if (!a) return;
  try {
    const name = a.name.trim();
    if (!name || accounts.value.some((x) => x.id !== a.id && x.name.toLowerCase() === name.toLowerCase()))
      throw Error("Donne un nom distinct à chaque compte.");
    if (!a.id && accounts.value.length >= 2) throw Error("Deux comptes maximum pour cet exercice.");
    const result = { ...a, id: a.id || uid(), name, start: cents(amount.value, false) };
    emit(
      "change",
      a.id ? accounts.value.map((x) => (x.id === a.id ? result : x)) : [...accounts.value, result],
    );
    cancel();
  } catch (e) {
    error.value = (e as Error).message;
  }
}
async function remove(a: Account) {
  if (!confirm("Supprimer le compte « " + a.name + " » ?")) return;
  error.value = "";
  if (props.practice) {
    emit(
      "change",
      accounts.value.filter((x) => x.id !== a.id),
    );
    return;
  }
  const d = structuredClone(s.db);
  if (
    d.tx.some((t) => t.account === a.id || t.to === a.id) ||
    [...d.plans, ...d.goals, ...d.debts].some((x) => x.account === a.id)
  ) {
    error.value =
      "Ce compte est utilisé. Modifie ses liens ou archive-le dans Comptes pour conserver son historique.";
    return;
  }
  d.accounts = d.accounts.filter((x) => x.id !== a.id);
  try {
    await s.commit(d);
  } catch (e) {
    error.value = (e as Error).message;
  }
}
defineExpose({ confirmDemo });
</script>
<template>
  <p v-if="practice && !accounts.length">
    Crée un compte fictif pour essayer. Tu peux aussi ajouter un deuxième compte, par exemple un livret.
  </p>
  <p v-else-if="!practice">
    Vérifie le solde de départ de chaque compte. Tu peux encore modifier tes comptes ou en ajouter.
  </p>
  <div v-for="a in accounts" :key="a.id" class="account">
    <div class="summary">
      <Icon name="Wallet" /><span
        >{{ a.name
        }}<small v-if="holder(book, a.owner)" class="holder"
          >Titulaire · <bdi>{{ holder(book, a.owner) }}</bdi></small
        ><small>{{
          availableIds.has(a.id) ? "Inclus dans le budget" : "Hors solde disponible"
        }}</small></span
      ><b>{{ money(a.start) }}<small>Solde initial</small></b>
    </div>
    <div v-if="!current" class="actions">
      <button class="text modify" :disabled="busy" type="button" @click="start(a)">Modifier</button>
      <button class="remove" :disabled="busy" type="button" @click="remove(a)">Supprimer</button>
    </div>
  </div>
  <fieldset v-if="current" class="sample-account">
    <legend>{{ current.id ? "Modifier le compte" : "Créer un compte fictif" }}</legend>
    <label>Nom du compte<input required maxlength="60" v-model="current.name" /></label>
    <label>Solde du jour (€)<input required inputmode="decimal" v-model="amount" /></label>
    <label class="check"><input type="checkbox" v-model="current.exclude" />Garder ce solde de côté</label>
    <div class="actions">
      <button type="button" class="text" @click="cancel">Annuler</button
      ><button type="submit" class="primary">{{ current.id ? "Enregistrer" : "Créer le compte" }}</button>
    </div>
  </fieldset>
  <div class="add-account" v-else-if="!practice || accounts.length < 2">
    <GuideArrow v-if="!accounts.length" />
    <button type="button" class="outline" :disabled="busy" @click="start()">
      <Icon name="Plus" />{{
        !accounts.length
          ? practice
            ? "Créer un compte fictif"
            : "Créer mon premier compte"
          : practice
            ? "Ajouter un compte fictif"
            : "Ajouter un compte"
      }}
    </button>
  </div>
  <small v-else
    >Deux comptes maximum dans cet exercice. Ton espace personnel peut en avoir davantage.</small
  >
  <p role="alert" v-if="error">{{ error }}</p>
</template>
<style scoped>
.account {
  border-top: 1px solid var(--line);
  padding: 14px 0;
}
.summary,
.actions,
.add-account {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.summary span {
  flex: 1;
  min-width: 80px;
}
.summary b {
  text-align: right;
}
.summary svg {
  color: var(--lime);
}
.actions {
  justify-content: flex-end;
  font-size: 14px;
}
.actions button {
  min-height: 36px;
}
.remove,
[role="alert"] {
  color: #ffbd81;
}
.add-account {
  margin: 14px 0;
}
.outline {
  font-size: 14px;
  min-height: 44px;
}
.sample-account {
  display: grid;
  gap: 12px;
  padding: 14px 0;
  min-width: 0;
}
legend {
  color: var(--lime);
}
</style>
