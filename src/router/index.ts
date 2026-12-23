import { createRouter, createWebHashHistory } from "vue-router";
import Home from "../views/Home.vue";
import Ledger from "../views/Ledger.vue";
import Accounts from "../views/Accounts.vue";
import Budget from "../views/Budget.vue";
import Calendar from "../views/Calendar.vue";
import Projects from "../views/Projects.vue";
import Analytics from "../views/Analytics.vue";
import Settings from "../views/Settings.vue";
import Couple from "../views/Couple.vue";
import Guide from "../views/Guide.vue";
import Initialization from "../views/Initialization.vue";
const paths = [
  "",
  "transactions",
  "comptes",
  "budget",
  "calendrier",
  "epargne",
  "dettes",
  "analyses",
  "parametres",
  "couple",
  "guide",
  "initialisation",
];
export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    ...[
      Home,
      Ledger,
      Accounts,
      Budget,
      Calendar,
      Projects,
      Projects,
      Analytics,
      Settings,
      Couple,
      Guide,
      Initialization,
    ].map((component, i) => ({ path: "/" + paths[i], name: String(i), component })),
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});
