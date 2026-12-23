<script setup lang="ts">
import { useUI } from "../composables/ui";
const { partners, db, go, money } = useUI();
function share(i: number, k: "i" | "e" | "s") {
  const common = partners.value[2][k],
    first = Math.round((common * db.value.share) / 100);
  return i === 0 ? first : common - first;
}
</script>
<template>
  <section class="stack" v-if="db.couple">
    <article class="panel" v-for="(person, i) in partners">
      <h2>{{ person.name }}</h2>
      <div class="line row" v-for="(name, k) of { i: 'Revenus', e: 'Dépenses', s: 'Épargne nette' }">
        <span
          >{{ name
          }}<small v-if="i < 2">Avec part commune · {{ money(person[k] + share(i, k)) }}</small></span
        ><b>{{ money(person[k]) }}</b>
      </div>
    </article>
    <p>
      Attribution au titulaire du compte source. La part commune est ventilée à {{ db.share }} % et
      {{ 100 - db.share }} % dans le détail uniquement.
    </p>
  </section>
  <button class="text" v-else @click="go(8)">Activer le mode couple dans les paramètres</button>
</template>
