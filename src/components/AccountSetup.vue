<script setup lang="ts">
import { holder } from "../models/profile";
import { periods } from "../services/monthSetup";
import { monthText } from "../utils/date";
import GuideArrow from "./GuideArrow.vue";
import { computed, nextTick, ref } from "vue";
import { useUI } from "../composables/ui";
import { currencies, unit } from "../models/catalog";
import { cents } from "../services/finance";
import { canInitializeBook } from "../services/setup";

const { form, db, today, save, error, busy, close, modal, mode } = useUI();
const review = ref(false);
const accountHolder = computed(() =>
  holder(
    {
      profile: form.value.profile || "Moi",
      partner: form.value.partner || "Partenaire",
      couple: form.value.couple,
    },
    form.value.owner,
  ),
);
const fresh = computed(() => canInitializeBook(db.value));
const displayBalance = computed(() => {
  const currency = form.value.currency;
  return (cents(form.value.start, false, unit(currency)) / unit(currency)).toLocaleString("fr-FR", {
    style: "currency",
    currency,
  });
});
async function show(second: boolean) {
  error.value = "";
  review.value = second;
  await nextTick();
  modal.value?.scrollTo(0, 0);
  modal.value?.querySelector<HTMLElement>(".setup h3")?.focus();
}
function submit() {
  if (review.value) return save();
  const f = form.value;
  if (!f.name.trim()) {
    error.value = "Donne un nom à ce compte.";
    return;
  }
  if (db.value.accounts.some((a) => a.name === f.name.trim())) {
    error.value = "Ce nom est déjà utilisé. Choisis un autre nom.";
    return;
  }
  try {
    cents(f.start, false, unit(f.currency));
  } catch (e) {
    error.value = (e as Error).message;
    return;
  }
  show(true);
}
</script>
<template>
  <form class="setup" @submit.prevent="submit">
    <div class="step">
      <span>{{ mode === "demo" ? "Démo · " : "" }}Étape {{ review ? 2 : 1 }} sur 2</span><i /><i
        :class="{ active: review }"
      />
    </div>
    <template v-if="!review">
      <h3 tabindex="-1">Quel est ton point de départ ?</h3>
      <p>
        Recopie le solde du jour, hors paiements en attente. Le budget complet commence le 1er
        {{ monthText(periods(today).full).toLowerCase() }}.
      </p>
      <label v-if="fresh"
        >Nom d’utilisateur
        <input
          v-model.trim="form.profile"
          autocomplete="nickname"
          maxlength="60"
          placeholder="Ton prénom ou ton pseudo (facultatif)"
          autofocus
        />
      </label>
      <label
        >Nom du compte<input
          :autofocus="!fresh"
          required
          v-model.trim="form.name"
          maxlength="60"
          placeholder="Compte courant, Livret A…"
      /></label>
      <div class="fields">
        <label
          >Solde initial ({{ form.currency }})<input
            required
            :inputmode="form.currency === 'XOF' || form.currency === 'XAF' ? 'numeric' : 'decimal'"
            v-model="form.start"
            placeholder="Ex. 500"
            aria-describedby="balance-help"
        /></label>
        <label
          >Date du solde<input
            type="date"
            required
            v-model="form.begin"
            :max="today"
            :min="fresh ? undefined : db.start"
        /></label>
      </div>
      <small id="balance-help"
        >Tu peux saisir 0 ou un découvert (ex. -50). Ne ressaisis pas les opérations déjà incluses.</small
      >
      <label v-if="fresh"
        >Devise du budget<select v-model="form.currency">
          <option v-for="currency in currencies">{{ currency }}</option>
        </select></label
      >
      <small v-else
        >Pour commencer avant le {{ db.start.split("-").reverse().join("/") }}, choisis une date plus
        ancienne dans Paramètres.</small
      >
      <details v-if="fresh" class="personal">
        <summary>Budget en couple (facultatif)</summary>
        <label class="check"><input type="checkbox" v-model="form.couple" />Gérer à deux</label>
        <label v-if="form.couple"
          >Nom du partenaire<input
            v-model.trim="form.partner"
            maxlength="60"
            placeholder="Prénom ou pseudo"
        /></label>
      </details>
      <label v-if="form.couple"
        >Titulaire<select v-model="form.owner">
          <option
            v-for="(n, i) of [form.profile || 'Moi', form.partner || 'Partenaire', 'Commun']"
            :value="i"
          >
            {{ n }}
          </option>
        </select></label
      >
    </template>
    <template v-else>
      <h3 tabindex="-1">À quoi sert ce compte ?</h3>
      <div class="recap">
        <span
          >{{ form.name
          }}<small v-if="accountHolder" class="holder"
            >Titulaire · <bdi>{{ accountHolder }}</bdi></small
          ><small>Au {{ form.begin.split("-").reverse().join("/") }}</small></span
        ><strong>{{ displayBalance }}</strong>
      </div>
      <fieldset>
        <legend><GuideArrow /> Ce solde est-il disponible pour tes dépenses ?</legend>
        <label
          v-for="(label, i) of ['Oui, je peux le dépenser', 'Non, je le garde de côté']"
          :class="{ chosen: form.exclude === (i === 1) }"
        >
          <input type="radio" name="usage" required v-model="form.exclude" :value="i === 1" />
          <span
            >{{ label
            }}<small>{{
              i
                ? "Livret ou réserve. Son solde reste dans Comptes, hors de l’accueil et du budget disponible."
                : "Compte courant. Ce solde apparaît sur l’accueil et entre dans le budget disponible."
            }}</small></span
          >
        </label>
      </fieldset>
      <p v-if="fresh && mode === 'own'">
        {{
          form.exclude ? "Retrouve cette réserve dans Comptes." : "Ton solde apparaîtra sur l’accueil."
        }}
        Tu pourras ensuite choisir de préparer ton budget maintenant ou plus tard.
      </p>
      <p v-else>Tu peux modifier le compte dans <b>Comptes</b> et ton nom dans <b>Paramètres</b>.</p>
    </template>
    <p v-if="error" role="alert">{{ error }}</p>
    <div class="actions">
      <button type="button" :disabled="busy" @click="review ? show(false) : close()">
        {{ review ? "Retour" : "Annuler" }}
      </button>
      <button class="primary" :disabled="busy">
        {{ review ? "Créer le compte" : "Continuer" }}<Icon v-if="!review" name="ChevronRight" />
      </button>
    </div>
  </form>
</template>
<style scoped>
.step,
.recap {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.step span {
  color: var(--lime);
  font-size: 14px;
}
.step i {
  flex: 1;
  height: 4px;
  background: var(--grad);
  border-radius: 8px;
}
.step i:last-child:not(.active) {
  background: var(--line);
}
h3 {
  margin: 0;
  font: 500 21px var(--display);
  letter-spacing: -0.012em;
}
h3:focus {
  outline: none;
}
p,
small {
  margin: 0;
  line-height: 1.45;
}
.fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.recap {
  justify-content: space-between;
  overflow-wrap: anywhere;
  padding: 14px 0;
  border-block: 1px solid var(--line);
}
.recap strong {
  font-size: 21px;
}
fieldset label {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 10px;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: 14px;
  cursor: pointer;
  font-size: 16px;
}
.chosen {
  border-color: var(--lime);
  background: #b9ed910a;
}
fieldset input {
  width: 18px;
  height: 18px;
  flex: none;
  accent-color: var(--lime);
}
fieldset small {
  margin-top: 5px;
}
@media (max-width: 450px) {
  .fields {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px), (max-height: 760px) {
  :global(dialog:has(.setup) .inside) {
    padding: 18px;
  }
  :global(dialog:has(.setup) .head) {
    margin-bottom: 10px;
  }
  .setup {
    gap: 12px;
  }
  .setup h3 {
    font-size: 18px;
  }
  .setup p {
    font-size: 14px;
  }
  .setup .actions {
    position: sticky;
    bottom: 0;
    background: #232420;
    margin: 0 -5px;
    padding: 10px 5px 2px;
    box-shadow: 0 -6px 12px #232420cc;
  }
  .fields {
    gap: 10px;
  }
}
.personal label {
  margin-bottom: 12px;
}
.personal summary {
  padding: 4px 0 10px;
}
</style>
