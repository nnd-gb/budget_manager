<script setup lang="ts">
import { ref } from "vue";
import { useUI } from "../composables/ui";
import { derive, openBox, seal } from "../services/crypto";
import { pack, unpack, csv, download } from "../services/backup";
const { s, db, protectedSpace, mode, go } = useUI();
const password = ref(""),
  confirmation = ref(""),
  timeout = ref(Number(localStorage.getItem("fpTimeout") || 5)),
  file = ref<HTMLInputElement>(),
  error = ref("");
async function run(action: string) {
  error.value = "";
  try {
    const snapshot = pack(db.value);
    if (["lock", "encrypted"].includes(action) && password.value !== confirmation.value)
      throw Error("Les mots de passe diffèrent.");
    if (action === "lock") {
      const secret = await derive(password.value);
      await s.commit(db.value, secret);
      s.lock();
    } else if (action === "import") {
      const f = file.value?.files?.[0];
      if (!f) return;
      const raw = JSON.parse(await f.text());
      const data = unpack(raw.encrypted ? (await openBox(raw, password.value)).value : raw);
      if (
        !confirm(
          "Remplacer cet espace par " +
            data.profile +
            " (" +
            data.currency +
            "), " +
            data.accounts.length +
            " comptes, " +
            data.tx.length +
            " opérations, " +
            data.plans.length +
            " prévisions, " +
            data.goals.length +
            " objectifs et " +
            data.debts.length +
            " dettes ? Une copie de l’espace actuel sera téléchargée avant remplacement.",
        )
      )
        return;
      download(await s.backup(), "avant-restauration");
      if (!confirm("Vérifie que la copie a été téléchargée. Confirmer le remplacement ?")) return;
      await s.commit(data);
      go(0);
    } else if (action === "csv") download(csv(db.value), mode.value, true);
    else {
      download(
        action === "encrypted" ? await seal(snapshot, await derive(password.value)) : snapshot,
        mode.value + "-" + action,
      );
      if (mode.value === "own") localStorage.setItem("fpBackup", String(Date.now()));
    }
  } catch (e) {
    error.value = String(e);
  } finally {
    password.value = confirmation.value = "";
    if (file.value) file.value.value = "";
  }
}
function changeTimeout() {
  localStorage.setItem("fpTimeout", String(timeout.value));
  window.dispatchEvent(new Event("pointerdown"));
}
</script>
<template>
  <article class="panel">
    <h2>Sauvegarde et confidentialité</h2>
    <p>
      JSON et CSV simples sont lisibles en clair. Enregistre une copie JSON avant de changer d’appareil. Le
      masquage du solde reste visuel.
    </p>
    <div class="tools">
      <button class="outline" @click="run('json')">Exporter JSON</button
      ><button class="outline" @click="run('csv')">Transactions CSV</button>
    </div>
    <p>
      Pour restaurer une copie chiffrée, saisis son mot de passe avant de choisir le fichier. Pour créer une
      protection, confirme aussi le mot de passe. Sans lui, aucune récupération possible.
    </p>
    <div class="two">
      <label
        >Mot de passe<input
          type="password"
          autocomplete="off"
          placeholder="10 caractères minimum"
          v-model="password"
      /></label>
      <label>Confirmation<input type="password" autocomplete="off" v-model="confirmation" /></label>
    </div>
    <div class="tools">
      <button class="primary" @click="run('encrypted')">Exporter chiffré</button
      ><button class="outline" @click="file?.click()">Restaurer JSON</button>
      <input hidden ref="file" type="file" accept=".json" @change="run('import')" />
    </div>
    <template v-if="mode === 'own'">
      <p>
        {{ protectedSpace ? "Espace chiffré · AES-256-GCM" : "Données locales en clair" }}. Les anciennes
        copies et données v1 ne sont pas chiffrées rétroactivement.
      </p>
      <label
        >Verrouillage après inactivité<select v-model="timeout" @change="changeTimeout">
          <option v-for="n in [1, 5, 15, 30, 60]" :value="n">{{ n }} min</option>
        </select></label
      >
      <div class="tools">
        <button class="outline" @click="run('lock')">
          {{ protectedSpace ? "Changer le mot de passe" : "Chiffrer mon espace" }}</button
        ><button class="text" v-if="protectedSpace" @click="s.lock()">Verrouiller</button>
      </div></template
    >
    <p role="alert" v-if="error">{{ error }}</p>
  </article>
</template>
