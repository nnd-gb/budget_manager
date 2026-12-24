import { reviseAmount, resetPlans } from "../services/planning";
import { userName, partnerName } from "../models/profile";
import { initializeAccount, canInitializeBook } from "../services/setup";
import { computed, ref, nextTick } from "vue";
import { storeToRefs } from "pinia";
import { router } from "../router";
import { useBudget } from "../stores/budget";
import { uid, today, now, pad, monthText, shift, short, last } from "../utils/date";
import { cents, sum, percent, inc, out } from "../services/finance";
import { labels, symbols, types, cats, unit } from "../models/catalog";
const assistantEnabled = ref(localStorage.getItem("gbudget:assistant") !== "off");
function toggleAssistant() {
  assistantEnabled.value = !assistantEnabled.value;
  localStorage.setItem("gbudget:assistant", assistantEnabled.value ? "on" : "off");
}
const menu = ref(false),
  mobile = ref(false),
  modal = ref<HTMLDialogElement>(),
  error = ref(""),
  kind = ref(""),
  form = ref<any>({});
type Collection = "accounts" | "goals" | "debts" | "reminders" | "tx" | "plans";
const metrics = [
  ["Revenus", "ArrowDownLeft", "i", "#b9ed91"],
  ["Dépenses", "ArrowUpRight", "e", "#ffbd81"],
  ["Épargne", "PiggyBank", "s", "#81d5c9"],
] as const;
const titles: Record<string, string> = {
  accounts: "compte",
  tx: "transaction",
  plans: "prévision",
  goals: "objectif",
  debts: "dette",
  month: "Choisir la période",
  revision: "Changer le montant mensuel",
  resetPlans: "Réinitialiser le budget",
  category: "Catégorie",
  space: "Choisir mon espace",
  reminders: "rappel",
};
export function useUI() {
  const s = useBudget();
  const page = computed(() => Number(router.currentRoute.value.name || 0));
  function close() {
    modal.value?.close();
    kind.value = "";
    error.value = "";
    form.value = {};
  }
  function go(i: number, replace = false) {
    menu.value = mobile.value = false;
    close();
    s.day = 0;
    s.filter = { q: "", cat: "", account: "", type: "", sort: "recent", all: false, year: "" };
    return router.push({ name: String(i), replace });
  }
  function listFor(v: Partial<typeof s.filter>) {
    go(1);
    Object.assign(s.filter, v);
  }
  function move(n: number) {
    s.month = shift(s.month, n);
    s.day = 0;
  }
  const active = computed(() =>
    s.accounts.filter((a) => !a.archived || [form.value.account, form.value.to].includes(a.id)),
  );
  const isTransfer = computed(() => [2, 3, 6].includes(form.value.kind));
  function syncGoal() {
    const f = form.value,
      a = s.db.goals.find((g) => g.id === f.goal)?.account;
    if (!a) return;
    const other = active.value.find((b) => b.id !== a)?.id;
    if (f.kind === 6) {
      f.account = a;
      if (f.to === a) f.to = other;
    } else {
      f.to = a;
      if (f.account === a) f.account = other;
    }
  }
  function changeType() {
    const f = form.value;
    if (kind.value === "tx") {
      if (f.name === f.sub) f.name = "";
      f.fixed = f.pleasure = false;
    }
    f.sub = "";
    f.interest = "0";
    f.cat = [cats[0], "Salaire", "Transfert", "Épargne", "Crédits", cats[0], "Épargne"][f.kind];
    f.goal = kind.value === "tx" && [3, 6].includes(f.kind) ? s.db.goals[0]?.id || "" : "";
    f.debt = f.kind === 4 ? s.db.debts[0]?.id : "";
    f.to = isTransfer.value ? active.value.find((a) => a.id !== f.account)?.id : "";
    syncGoal();
  }
  function edit(k: string, row: any = null, override: any = {}) {
    menu.value = mobile.value = false;
    error.value = "";
    const first = s.availableAccounts.find((a) => !a.archived) ?? s.accounts.find((a) => !a.archived);
    if (k === "tx" && !first && !row) {
      k = "accounts";
      override = {};
    }
    const dt = s.day ? s.month + "-" + pad(s.day) : s.month === now ? today : s.month + "-01";
    kind.value = k;
    form.value = {
      name: "",
      m: s.month,
      date: ["tx", "reminders"].includes(k) ? dt : "",
      begin: s.db.start > dt ? s.db.start : dt,
      account: ["tx", "plans"].includes(k) ? first?.id || "" : "",
      kind: 0,
      color: s.accounts.length % 5,
      owner: 0,
      cat: cats[0],
      icon: "Shapes",
      wait: dt > today,
      start: 0,
      interest: 0,
      monthly: 0,
      rate: 0,
      ...row,
      ...override,
    };
    const f = form.value;
    if (k === "accounts" && !row) {
      f.start = "";
      f.currency = s.db.currency;
      f.couple = s.db.couple;
      f.profile = userName(s.db.profile);
      f.partner = partnerName(s.db.partner);
      f.begin = canInitializeBook(s.db) && s.db.start <= today ? s.db.start : today;
    }
    if (k === "goals" || k === "debts") f.begin = row?.begin || s.db.start;
    if (k === "plans") f.goal = f.goal || "";
    if (!row && k === "tx") {
      changeType();
      Object.assign(f, override);
      if ([0, 1, 5].includes(f.kind) && !override.cat) f.cat = "";
      syncGoal();
      if (f.to === f.account) f.to = active.value.find((a) => a.id !== f.account)?.id;
    }
    for (const prop of ["start", "value", "target", "interest", "monthly"])
      if (Number.isInteger(f[prop])) f[prop] = String(f[prop] / unit(s.db.currency)).replace(".", ",");
    if (!f.day) f.day = "";
    nextTick(() => {
      if (modal.value) {
        modal.value.showModal();
        modal.value.scrollTop = 0;
      }
    });
  }
  function settle(p: Record<string, any>, month = s.month) {
    const dt = p.day
      ? month + "-" + pad(Math.min(p.day, last(month)))
      : month > now
        ? month + "-01"
        : s.dateLimit;
    edit("tx", null, {
      m: month,
      value: p.remaining ?? p.value,
      kind: p.kind,
      cat: p.cat,
      sub: p.sub || "",
      name: p.sub || p.name || "",
      date: dt,
      wait: dt > today,
      fixed: !!p.fixed,
      ...(p.account ? { account: p.account } : {}),
      ...(p.goal ? { goal: p.goal } : {}),
      ...(p.debt ? { debt: p.debt } : {}),
    });
  }
  async function openSpace(id: "own" | "demo") {
    if (s.busy) return;
    try {
      // Quitter le guide avant de monter le formulaire dans l’espace choisi.
      await go(0, true);
      if (s.mode !== id) await s.load(id);
      await nextTick();
      window.scrollTo(0, 0);
      if (id === "own" && s.mode === "own" && !s.locked && !s.accounts.some((a) => !a.archived))
        edit("accounts");
    } catch (e) {
      s.notify(String(e));
    }
  }
  function switchMode() {
    return openSpace(s.mode === "demo" ? "own" : "demo");
  }
  function startPersonal() {
    return openSpace("own");
  }
  async function save() {
    try {
      const f = form.value,
        k = kind.value,
        d = structuredClone(s.db),
        amount = (n: string, positive = true) => cents(n, positive, unit(d.currency));
      if (k === "month") {
        s.month = f.m;
        s.day = 0;
        close();
        return;
      }
      if (k === "revision" || k === "resetPlans") {
        const reset = k === "resetPlans";
        const updated = reset ? resetPlans(d, f.m) : reviseAmount(d, f.planId, f.m, amount(f.value));
        if (
          reset &&
          !confirm(
            "Supprimer toutes les prévisions à partir de " +
              monthText(f.m).toLowerCase() +
              " inclus ? Cette action est définitive. Les transactions et les comptes sont conservés.",
          )
        )
          return;
        await s.commit(updated);
        s.month = f.m;
        s.day = 0;
        close();
        s.notify(
          reset
            ? "Budget réinitialisé. Ajoute tes nouvelles prévisions."
            : "Nouveau montant appliqué à partir de " + monthText(f.m).toLowerCase() + ".",
        );
        return;
      }
      const x: any = { id: f.id || uid(), name: f.name.trim() };
      if (k === "category") {
        if (!x.name || (!f.original && [...s.allCats, "Aides", "Salaire", "Freelance"].includes(x.name)))
          throw Error("Choisis un nom unique.");
        if (!f.original) d.custom.push(x.name);
        d.tags = d.tags.filter((t) => t.name !== x.name);
        d.tags.push({
          name: x.name,
          icon: f.icon,
          subs: [
            ...new Set<string>(
              (f.subs || "")
                .split(",")
                .map((x: string) => x.trim())
                .filter(Boolean),
            ),
          ],
        });
      } else {
        if (k === "accounts" && !f.id) {
          if (canInitializeBook(d)) {
            d.couple = f.couple;
            d.profile = f.profile.trim() || "Moi";
            d.partner = f.partner.trim() || "Partenaire";
            if (!f.couple) f.owner = 0;
          }
          initializeAccount(d, f);
        }
        if (k === "accounts")
          Object.assign(x, {
            bank: f.bank || "",
            start: amount(f.start, false),
            color: f.color,
            begin: f.begin,
            owner: f.owner,
            exclude: !!f.exclude,
            archived: !!f.archived,
          });
        if (k === "reminders")
          Object.assign(x, { date: f.date, value: amount(f.value || 0, false), done: !!f.done });
        if (["goals", "debts"].includes(k))
          Object.assign(x, {
            begin: f.begin,
            date: f.date,
            target: amount(f.target),
            start: amount(f.start, false),
            account: f.account,
            investment: !!f.investment,
            rate: +f.rate,
            monthly: amount(f.monthly || 0, false),
            day: +f.day || 1,
          });
        if (["plans", "tx"].includes(k) && f.kind === 1 && f.cat === null && !f.sourceName?.trim())
          throw Error("Indique le nom de la source de revenus.");
        if (["plans", "tx"].includes(k))
          Object.assign(x, {
            kind: f.kind,
            cat: f.cat ?? f.sourceName.trim(),
            m: f.m,
            value: amount(f.value),
            fixed: !!f.fixed,
            account: f.account || "",
          });
        if (k === "plans")
          Object.assign(x, {
            ...(f.kind === 0 && f.sub?.trim() ? { sub: f.sub.trim() } : {}),
            rec: !!f.rec,
            day: +f.day || 0,
            until: f.rec ? f.until || "" : "",
            goal: f.kind === 3 ? f.goal || "" : "",
          });
        if (k === "tx") {
          const stamp = new Date().toISOString();
          Object.assign(x, {
            date: f.date,
            goal: isTransfer.value ? f.goal || "" : "",
            debt: f.kind === 4 ? f.debt || "" : "",
            interest: f.kind === 4 ? amount(f.interest || 0, false) : 0,
            to: isTransfer.value ? f.to || "" : "",
            sub: f.sub || "",
            notes: f.notes || "",
            wait: !!f.wait,
            pleasure: !!f.pleasure,
            created: f.created || stamp,
            updated: stamp,
          });
          if (x.kind === 2) x.cat = x.goal ? "Épargne" : "Transfert";
          if (
            !f.id &&
            d.tx.some(
              (t) =>
                t.account === x.account &&
                t.date === x.date &&
                t.kind === x.kind &&
                t.value === x.value &&
                t.cat === x.cat,
            ) &&
            !confirm("Opération similaire déjà présente. Enregistrer quand même ?")
          )
            return;
        }
        const list = d[k as Collection] as { id: string }[];
        const i = list.findIndex((r) => r.id === x.id);
        if (i < 0) list.push(x);
        else list[i] = x;
      }
      await s.commit(d);
      if (k === "tx" || k === "plans") s.month = f.m;
      const accountCreated = k === "accounts" && !f.id;
      if (accountCreated) s.month = now;
      close();
      if (accountCreated && d.accounts.length === 1 && s.mode === "own" && page.value !== 11) {
        localStorage.removeItem("fpWelcome-own");
        s.message = "";
        await go(0, true);
      } else if (accountCreated) {
        s.notify("Compte créé. Modifiable dans Comptes avec le crayon.");
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e);
    }
  }
  async function remove() {
    if (!confirm("Supprimer cet élément et ses éventuelles récurrences ?")) return;
    const d = structuredClone(s.db),
      k = kind.value;
    const list = d[k as Collection];
    const index = list.findIndex((x) => x.id === form.value.id);
    if (index < 0) return;
    list.splice(index, 1);
    try {
      await s.commit(d);
      close();
    } catch (e) {
      error.value = "Suppression refusée. " + String(e);
    }
  }
  return {
    ...storeToRefs(s),
    s,
    page,
    menu,
    assistantEnabled,
    toggleAssistant,
    mobile,
    modal,
    kind,
    form,
    error,
    active,
    isTransfer,
    titles,
    metrics,
    labels,
    symbols,
    types,
    edit,
    remove,
    settle,
    save,
    changeType,
    syncGoal,
    close,
    go,
    listFor,
    move,
    switchMode,
    startPersonal,
    monthText,
    shift,
    short,
    last,
    now,
    today,
    sum,
    percent,
    inc,
    out,
    money: s.money,
    aname: s.aname,
    iconFor: s.iconFor,
    line: s.line,
    progress: s.progress,
    detail: s.detail,
    history: s.history,
  };
}
