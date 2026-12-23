<script setup lang="ts">
import { useRoute } from "vue-router";
import { computed, ref } from "vue";
import MonthWizard from "../components/MonthWizard.vue";
import Practice from "../components/Practice.vue";
import { topics } from "../models/guide";
import { useUI } from "../composables/ui";
const { mode, go, labels, startPersonal, accounts } = useUI();
const query = ref("");
const exitLabel = computed(() =>
  mode.value === "demo"
    ? "Passer le tutoriel"
    : accounts.value.some((a) => !a.archived)
      ? "Retour à mon accueil"
      : "Créer mon compte",
);
function follow() {
  tab.value = 1;
  window.scrollTo(0, 0);
}
const section = ref(0);
const tab = ref(useRoute().query.suivre === "1" ? 1 : 0),
  help = computed(() => tab.value === 2),
  complete = ref(false);
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
const results = computed(() => {
  const words = normalize(query.value).split(/\s+/);
  return topics.flatMap((group, i) =>
    !query.value && i !== section.value
      ? []
      : group.articles.filter((a) =>
          words.every((w) => normalize([group.title, a.q, ...a.steps].join(" ")).includes(w)),
        ),
  );
});
</script>
<template>
  <div class="guide">
    <div class="top">
      <div class="guide-heading">
        <h1>Guide FinPilot</h1>
        <button v-if="tab !== 1 || !complete" type="button" class="text skip-guide" @click="startPersonal">
          {{ exitLabel }}<Icon name="ChevronRight" />
        </button>
      </div>
      <div class="guide-description">
        <p>
          {{
            help
              ? "Trouve une réponse et ouvre la bonne rubrique."
              : "Les deux exercices sont facultatifs. Les données fictives restent dans le tutoriel."
          }}
        </p>
      </div>
      <div class="tabs">
        <button
          v-for="(label, i) in ['1. Préparer', '2. Suivre', 'Mode d’emploi']"
          :aria-pressed="tab === i"
          @click="tab = i"
        >
          {{ label }}
        </button>
      </div>
    </div>
    <MonthWizard v-show="tab === 0" practice @follow="follow" />
    <Practice v-show="tab === 1" @complete="complete = $event" />
    <section v-if="help" class="manual">
      <div>
        <label
          >Rechercher dans le guide<input
            type="search"
            v-model="query"
            placeholder="Salaire, livret, loyer…"
        /></label>
        <div class="sections">
          <button
            v-for="(topic, i) of topics"
            :aria-pressed="!query && section === i"
            @click="
              section = i;
              query = '';
            "
          >
            <Icon :name="topic.icon" />{{ topic.title }}
          </button>
        </div>
      </div>
      <div class="answers">
        <h2>{{ query ? "Résultats" : topics[section].title }}</h2>
        <p v-if="!results.length">Aucun résultat. Essaie un mot plus court ou choisis un thème.</p>
        <details v-for="(a, i) in results" :key="a.q" :open="i === 0">
          <summary>{{ a.q }}<Icon name="ChevronDown" /></summary>
          <ol>
            <li v-for="line of a.steps">{{ line }}</li>
          </ol>
          <button class="text" @click="go(a.page)">
            Ouvrir · {{ labels[a.page] }}<Icon name="ChevronRight" />
          </button>
        </details>
      </div>
    </section>
    <div class="foot">
      <button class="text" @click="tab = help ? 0 : 2">
        {{ help ? "Revoir le tutoriel" : "Toutes les questions du mode d’emploi"
        }}<Icon name="ChevronRight" />
      </button>
      <button v-if="mode === 'demo' && (tab !== 1 || !complete)" class="outline" @click="startPersonal">
        Passer à mon budget
      </button>
      <button v-else-if="mode !== 'demo'" class="outline" @click="go(0)">Retour à l’accueil</button>
    </div>
  </div>
</template>
<style scoped>
.guide {
  max-width: 1120px;
  margin: 32px auto;
}
.top,
.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px;
  margin: 26px 0;
}
.guide-heading {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.skip-guide {
  min-height: 40px;
  font-size: 15px;
}
.guide-description {
  flex: 1 1 310px;
}
.top h1 {
  font-size: clamp(28px, 4vw, 48px);
}
.top p {
  margin: 8px 0 0;
}
.tabs {
  display: flex;
  border: 1px solid var(--line);
  border-radius: 26px;
  padding: 4px;
  max-width: 100%;
}
.tabs button {
  padding: 10px 18px;
  font-size: 15px;
  border-radius: 22px;
}
.tabs [aria-pressed="true"] {
  color: #161615;
  background: var(--grad);
}
.manual {
  display: grid;
  grid-template-columns: minmax(240px, 30%) 1fr;
  gap: clamp(24px, 5vw, 70px);
}
.sections {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 18px;
}
.sections button {
  padding: 14px;
  gap: 10px;
  justify-content: flex-start;
  border-radius: 14px;
  font-size: 16px;
}
.sections [aria-pressed="true"] {
  background: #ffce6214;
  color: #ffce62;
}
.answers {
  min-width: 0;
}
.answers details {
  border-bottom: 1px solid var(--line);
  padding: 4px 0;
}
.answers summary {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--ink);
  font-weight: 500;
  line-height: 1.45;
}
summary::-webkit-details-marker {
  display: none;
}
.answers details[open] summary {
  color: var(--lime);
}
details[open] summary svg {
  transform: rotate(180deg);
}
.answers ol {
  padding-left: 22px;
  line-height: 1.55;
  margin-top: 0;
  color: #dddcd3;
}
li {
  margin: 10px 0;
  padding-left: 4px;
}
li::marker {
  color: #ffce62;
}
.answers button {
  margin: 0 0 16px;
}
.guide svg {
  width: 18px;
  flex-shrink: 0;
}
@media (max-width: 760px) {
  .manual {
    grid-template-columns: 100%;
  }
  .sections {
    flex-direction: row;
    flex-wrap: wrap;
  }
  .sections button {
    font-size: 14px;
    gap: 6px;
    padding: 9px;
    background: #ffffff06;
  }
  .guide {
    margin: 12px auto;
  }
  .top {
    margin: 10px 0 15px;
  }
  .tabs button {
    padding: 10px 14px;
  }
}
@media (max-width: 480px) {
  .tabs {
    width: 100%;
    justify-content: space-between;
  }
  .tabs button {
    padding: 10px 7px;
    font-size: 13px;
  }
}
</style>
