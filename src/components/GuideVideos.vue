<script setup lang="ts">
import { computed, ref, onBeforeUnmount, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { videos, videoRoot } from "../models/videos";
const route = useRoute(),
  router = useRouter();
const chosen = computed(() => videos.find((v) => v.id === route.query.video));
const player = ref<HTMLVideoElement>();
const current = ref(0),
  error = ref(false),
  link = ref("");
const key = (id: string) => "gbudget:guide:" + id;
const resume = ref<Record<string, number>>({});
for (const v of videos) {
  try {
    const n = Number(localStorage.getItem(key(v.id)));
    if (n > 0 && n < v.duration - 1) resume.value[v.id] = n;
  } catch {}
}
const clock = (s: number) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const active = computed(() => chosen.value?.chapters.filter((c) => c.time <= current.value + 0.05).at(-1));
function open(id: string) {
  router.push({ name: "10", query: { video: id } });
}
function save() {
  const el = player.value;
  if (!el || !el.dataset.id || !el.readyState) return;
  const id = el.dataset.id;
  const t = el.ended || el.duration - el.currentTime < 1 ? 0 : el.currentTime;
  resume.value[id] = t;
  try {
    localStorage.setItem(key(id), String(t));
  } catch {}
}
function tick() {
  const t = player.value?.currentTime ?? 0;
  if (Math.floor(t) !== Math.floor(current.value)) save();
  current.value = t;
}
function jump(t: number) {
  const el = player.value;
  if (!el) return;
  el.currentTime = t;
  current.value = t;
  link.value = "";
  el.play().catch(() => {});
}
function start() {
  const v = chosen.value;
  if (!v) return;
  const time = Number(route.query.t);
  const t = Number.isFinite(time) && time >= 0 && time < v.duration ? time : resume.value[v.id] || 0;
  jump(t);
}
watch(
  () => route.query.video,
  () => {
    save();
    current.value = 0;
    error.value = false;
    link.value = "";
  },
  { flush: "pre" },
);
watch(
  () => route.query.t,
  () => {
    if (player.value?.readyState) start();
  },
);
onBeforeUnmount(save);
async function share() {
  const href = router.resolve({
    name: "10",
    query: { video: chosen.value?.id, t: Math.round(current.value * 1000) / 1000 },
  }).href;
  const url = new URL(href, location.href).href;
  try {
    await navigator.clipboard.writeText(url);
    link.value = "Lien copié";
  } catch {
    link.value = url;
  }
}
</script>
<template>
  <div v-if="!chosen" class="gallery">
    <article v-for="(v, i) in videos" :key="v.id">
      <button class="episode" @click="open(v.id)" :aria-label="'Lire la vidéo ' + (i + 1) + ' · ' + v.title">
        <img :src="videoRoot + v.poster" alt="" width="640" height="360" />
        <span class="caption"
          ><span class="play" aria-hidden="true">▶</span>
          <span
            >{{ v.title
            }}<small
              >{{ resume[v.id] ? "Reprendre à " + clock(resume[v.id]) + " · " : ""
              }}{{ clock(Math.round(v.duration)) }} · {{ v.chapters.length }} étapes</small
            ></span
          ></span
        >
        <progress
          v-if="resume[v.id]"
          :max="v.duration"
          :value="resume[v.id]"
          aria-label="Progression"
        ></progress>
      </button>
    </article>
  </div>
  <div v-else class="watch">
    <div class="video-head">
      <button class="text" @click="open('tous')"><Icon name="ChevronLeft" />Toutes les vidéos</button>
      <button class="text" @click="share">Copier le lien à {{ clock(current) }}</button>
    </div>
    <p v-if="link" role="status">{{ link }}</p>
    <div class="screen" :key="chosen.id">
      <div>
        <video
          :key="chosen.id"
          ref="player"
          :data-id="chosen.id"
          :aria-label="chosen.title"
          playsinline
          controls
          :src="videoRoot + chosen.id + '.mp4'"
          :poster="videoRoot + chosen.poster"
          preload="auto"
          @loadedmetadata="start"
          @timeupdate="tick"
          @pause="save"
          @ended="save"
          @error="error = true"
        >
          <track kind="subtitles" srclang="fr" label="Français" :src="videoRoot + chosen.id + '.vtt'" />
        </video>
        <p v-if="error" role="alert">
          Vidéo indisponible. Vérifie ta connexion puis
          <button
            class="text"
            @click="
              error = false;
              player?.load();
            "
          >
            réessaie</button
          >.
        </p>
        <h2>{{ chosen.title }}</h2>
        <p>{{ active?.description }}</p>
      </div>
      <aside class="panel">
        <h3>Dans cet épisode</h3>
        <button
          v-for="c in chosen.chapters"
          :key="c.time"
          :aria-current="active === c ? 'step' : undefined"
          @click="jump(c.time)"
        >
          <time>{{ clock(c.time) }}</time> {{ c.title }}
        </button>
      </aside>
    </div>
  </div>
</template>
<style scoped>
.gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}
.episode {
  display: block;
  width: 100%;
  height: 100%;
  text-align: left;
  background: #232420;
  border: 1px solid var(--line);
  border-radius: 22px;
  overflow: hidden;
}
.episode:hover {
  border-color: var(--lime);
}
img,
video {
  width: 100%;
  height: auto;
  aspect-ratio: 16/9;
  display: block;
  object-fit: cover;
}
video {
  border-radius: 18px;
  background: #000;
  object-fit: contain;
}
.caption {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px;
  font-size: 18px;
  font-weight: 650;
}
.play {
  display: grid;
  place-items: center;
  flex: none;
  border-radius: 50%;
  background: var(--grad);
  color: #161615;
  width: 38px;
  height: 38px;
  font-size: 14px;
  padding-left: 2px;
}
progress {
  display: block;
  margin: 0;
  height: 4px;
}
.video-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.screen {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 295px;
  gap: 20px;
  margin-top: 16px;
}
.watch {
  overflow-wrap: anywhere;
}
.panel {
  padding: 18px;
  max-height: 520px;
  overflow: auto;
}
h2 {
  margin-top: 16px;
}
h3 {
  margin: 0 6px 12px;
}
aside button {
  display: flex;
  align-items: baseline;
  text-align: left;
  justify-content: start;
  padding: 11px 8px;
  gap: 12px;
  width: 100%;
  border-radius: 10px;
  font-size: 15px;
}
time {
  font-variant-numeric: tabular-nums;
  color: #8de0cd;
}
[aria-current] {
  background: #c2ec8f12;
  color: var(--lime);
}
@media (max-width: 850px) {
  .screen {
    grid-template-columns: 100%;
  }
  .panel {
    max-height: none;
  }
}
@media (max-width: 640px) {
  .gallery {
    grid-template-columns: 100%;
    gap: 16px;
  }
  .caption {
    font-size: 16px;
    padding: 14px;
  }
}
</style>
