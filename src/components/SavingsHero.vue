<script setup lang="ts">
import { computed } from "vue";
import { useUI } from "../composables/ui";

const { db, month, monthText, edit, move, money, masked, sum, progress } = useUI();
const image = import.meta.env.BASE_URL + "voyage.webp";
const amount = computed(() => money(sum(db.value.goals, progress)).split(","));
const target = computed(() => sum(db.value.goals, (g) => g.target));
</script>

<template>
  <section class="hero voyage" aria-labelledby="savings-heading">
    <img :src="image" alt="" class="portrait" loading="lazy" />
    <div class="intro">
      <div class="months">
        <button class="period" @click="edit('month')">
          <Icon name="CalendarDays" />
          {{ monthText(month) }}
          <Icon name="ChevronDown" />
        </button>
        <button aria-label="Mois précédent" @click="move(-1)"><Icon name="ChevronLeft" /></button>
        <button aria-label="Mois suivant" @click="move(1)"><Icon name="ChevronRight" /></button>
      </div>
      <h1 id="savings-heading">
        Épargne et investissements
        <button @click="masked = !masked" aria-label="Masquer ou afficher les montants">
          <Icon :name="masked ? 'EyeOff' : 'Eye'" />
        </button>
      </h1>
      <div class="amount" :class="{ long: amount[0].length > 7 }">
        {{ amount[0] }}<span v-if="amount[1]">,{{ amount[1] }}</span>
      </div>
      <p v-if="target">
        sur un objectif de <b>{{ money(target) }}</b>
      </p>
      <small class="scope">Montants affectés aux objectifs uniquement.</small>
      <div class="ctas">
        <button class="primary" @click="edit('goals')"><Icon name="Plus" />Nouvel objectif</button>
        <button v-if="db.goals.length" class="outline" @click="edit('tx', null, { kind: 3 })">
          <Icon name="PiggyBank" />Verser
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.voyage {
  min-width: 0;
}
.voyage .portrait {
  width: 68%;
  top: 50%;
  transform: translateY(-50%);
  right: -5%;
  mask-image:
    radial-gradient(ellipse 50% 55% at 50% 50%, black 47%, #000b 70%, transparent 98%),
    linear-gradient(transparent, black 16%, black 82%, transparent);
  mask-composite: intersect;
}
.months {
  display: flex;
  align-items: center;
  margin-bottom: 26px;
}
.months .period {
  margin: 0 12px 0 0;
}
.months button:not(.period) {
  width: 34px;
  height: 40px;
  justify-content: center;
  color: var(--muted);
}
.months button:not(.period) svg {
  width: 18px;
}
.voyage p {
  margin: 8px 0 0;
  color: var(--muted);
}
.voyage b {
  font-weight: 500;
  color: var(--ink);
}
.voyage .scope {
  display: block;
  max-width: 28ch;
  margin-top: 6px;
  line-height: 1.35;
  text-shadow: 0 1px 5px #000;
}
@media (max-width: 560px) {
  .voyage .scope {
    max-width: 54%;
    font-size: 13px;
  }
}
.voyage .intro {
  min-width: 0;
}
.voyage .amount.long {
  white-space: normal;
}
@media (max-width: 960px) {
  .voyage .portrait {
    width: 73%;
    mask-image:
      linear-gradient(90deg, transparent 6%, black 49%, black 80%, transparent),
      linear-gradient(transparent, black 17%, black 81%, transparent);
  }
}
@media (max-width: 560px) {
  .voyage .portrait {
    width: 100%;
    height: 100%;
    object-position: 28% center;
    mask-image:
      linear-gradient(90deg, transparent 5%, #0002 38%, black 69%, black 90%, transparent),
      linear-gradient(transparent, black 24%, black 70%, transparent);
  }
  .voyage h1 {
    max-width: 56%;
    gap: 8px;
    text-shadow: 0 1px 6px #000;
  }
  .voyage p {
    font-size: 14px;
    text-shadow: 0 1px 5px #000;
  }
  .voyage .ctas {
    margin-top: clamp(42px, 13vw, 78px);
  }
  .voyage .primary {
    flex: 1 0 auto;
  }
  .months button:not(.period),
  .voyage h1 button {
    color: var(--ink);
    filter: drop-shadow(0 1px 3px #161615);
  }
}
@media (max-width: 360px) {
  .months .period {
    margin-right: 2px;
    gap: 6px;
  }
  .months button:not(.period) {
    width: 30px;
  }
  .voyage .portrait {
    object-position: 32% center;
  }
}
</style>
