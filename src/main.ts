import { createApp } from "vue";
import { createPinia } from "pinia";
import { router } from "./router";
import App from "./App.vue";
import Icon from "./components/Icon.vue";
import "./assets/style.css";
import "./assets/extra.css";
createApp(App).use(createPinia()).use(router).component("Icon", Icon).mount("#app");
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker
    .register(import.meta.env.BASE_URL + "sw.js")
    .then((reg) => {
      const update = () => {
        if (
          reg.waiting &&
          navigator.serviceWorker.controller &&
          confirm("Nouvelle version disponible. Recharger FinPilot ?")
        ) {
          navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), {
            once: true,
          });
          reg.waiting.postMessage("update");
        }
      };
      update();
      reg.onupdatefound = () => reg.installing?.addEventListener("statechange", update);
    })
    .catch(console.error);
}
