<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { computed, ref, watch } from "vue";
import MonthWizard from "../components/MonthWizard.vue";
import Practice from "../components/Practice.vue";
import GuideVideos from "../components/GuideVideos.vue";
import { searchGuide } from "../services/guideSearch";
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
const route = useRoute(),
  router = useRouter();
const tab = ref(0),
  complete = ref(false);
watch(
  () => route.query.video,
  (id) => {
    query.value = "";
    tab.value = id ? 2 : route.query.suivre === "1" ? 1 : 0;
  },
  { immediate: true },
);
const searching = computed(() => !!query.value.trim());
const help = computed(() => tab.value === 3 || searching.value);
const matches = computed(() => searchGuide(query.value));
const results = computed(() => (searching.value ? matches.value.answers : topics[section.value].articles));
function choose(i: number) {
  query.value = "";
  tab.value = i;
  if (i === 2 || route.query.video)
    router.replace({ name: "10", query: i === 2 ? { video: "tous" } : {} }).then(() => {
      tab.value = i;
    });
}
function clip(id: string, time: number) {
  query.value = "";
  tab.value = 2;
  router.push({ name: "10", query: { video: id, t: time } });
}
</script>
<template>
  <div class="guide">
    <div class="top">
      <div class="guide-heading">
        <h1>Guide GBudget</h1>
        <button v-if="tab !== 1 || !complete" type="button" class="text skip-guide" @click="startPersonal">
          {{ exitLabel }}<Icon name="ChevronRight" />
        </button>
      </div>
      <div class="guide-description">
        <p>
          {{
            help
              ? "Trouve une réponse et ouvre la bonne rubrique."
              : tab === 2
                ? "Le budget étudiant de Romuald · 4 vidéos en français · 7 min 14 s"
                : "Entraîne-toi avec les exercices ou découvre le budget de Romuald en vidéo."
          }}
        </p>
      </div>
      <div class="tabs">
        <button
          :key="i"
          v-for="(label, i) in ['1. Préparer', '2. Suivre', 'Vidéos', 'Mode d’emploi']"
          :aria-pressed="searching ? i === 3 : tab === i"
          @click="choose(i)"
        >
          {{ label }}
        </button>
      </div>
    </div>
    <div class="search">
      <input
        type="search"
        v-model="query"
        aria-label="Rechercher dans le guide"
        placeholder="Rechercher une question ou une vidéo…"
        maxlength="120"
        @keydown.esc="query = ''"
      />
      <button v-if="searching" class="text" @click="query = ''">Effacer</button>
    </div>
    <MonthWizard v-show="tab === 0 && !searching" practice @follow="follow" />
    <Practice v-show="tab === 1 && !searching" @complete="complete = $event" />
    <GuideVideos v-if="tab === 2 && !searching" />
    <section v-if="help" class="manual">
      <div>
        <div class="sections">
          <button
            v-for="(topic, i) of topics"
            :key="topic.title"
            :aria-pressed="!query && section === i"
            @click="
              section = i;
              choose(3);
            "
          >
            <Icon :name="topic.icon" />{{ topic.title }}
          </button>
        </div>
      </div>
      <div class="answers">
        <h2 aria-live="polite">
          {{
            searching
              ? results.length
                ? results.length + (results.length > 1 ? " réponses" : " réponse")
                : matches.clips.length
                  ? "Chapitres trouvés"
                  : "Aucun résultat"
              : topics[section].title
          }}
        </h2>
        <div v-if="searching && matches.clips.length" class="clips">
          <b>En vidéo</b>
          <button
            v-for="c in matches.clips"
            :key="c.video + c.time"
            class="text"
            @click="clip(c.video, c.time)"
          >
            ▶ {{ c.title }} · {{ Math.floor(c.time / 60) }} min
            {{ String(Math.floor(c.time % 60)).padStart(2, "0") }}
          </button>
        </div>
        <p v-if="!results.length && !matches.clips.length">
          Essaie un autre terme ou choisis un thème.
          <button class="text" v-for="term in ['Salaire', 'Épargne', 'Loyer']" @click="query = term">
            {{ term }}
          </button>
        </p>
        <details v-for="(a, i) in results" :key="a.q" :open="i === 0">
          <summary>{{ a.q }}<Icon name="ChevronDown" /></summary>
          <ol>
            <li v-for="line of a.steps">{{ line }}</li>
          </ol>
          <button class="text" @click="a.page === 10 ? choose(2) : go(a.page)">
            Ouvrir · {{ a.page === 10 ? "Vidéos" : labels[a.page] }}<Icon name="ChevronRight" />
          </button>
        </details>
      </div>
    </section>
    <div class="foot">
      <button class="text" @click="choose(help ? 0 : 3)">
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
.search {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 0 24px;
}
.search input {
  min-width: 0;
  width: 100%;
  background: #242521;
  border-radius: 15px;
  padding-inline: 18px;
  height: 49px;
}
.clips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 18px;
  margin: 18px 0;
}
.answers .clips button,
.answers p button {
  margin: 0;
  padding: 7px 10px;
  background: #b9ed9110;
  border-radius: 12px;
}
.answers p button {
  margin: 8px 5px 0;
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
@media (max-width: 520px) {
  .tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    border-radius: 19px;
    width: 100%;
    justify-content: space-between;
  }
  .tabs button {
    padding: 10px 7px;
    font-size: 13px;
  }
}
</style>
