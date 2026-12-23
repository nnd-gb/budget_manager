import { seal } from "../services/crypto";
import { pack } from "../services/backup";
import { defineStore } from "pinia";
import { computed, ref, shallowRef } from "vue";
import { read, write } from "../database/repository";
import { blank, type Book, type Entry, type Project } from "../models/book";
import { now, limit, shift, iso } from "../utils/date";
import {
  summary,
  balance,
  sum,
  change,
  schedule,
  plansFor,
  progress,
  project,
  stats,
  actual,
  out,
  availableAccountIds,
  availableChange,
} from "../services/finance";
import { unit, cats, catIcons } from "../models/catalog";
import type { Secret } from "../services/crypto";
export const useBudget = defineStore("budget", () => {
  const db = shallowRef<Book>(blank()),
    mode = ref("demo"),
    month = ref(now),
    masked = ref(false),
    locked = ref(true),
    protectedSpace = ref(false),
    busy = ref(false),
    message = ref(""),
    day = ref(0);
  let revision = 0,
    secret: Secret | undefined,
    timer: ReturnType<typeof setTimeout>,
    epoch = 0;
  function notify(s: string) {
    message.value = s;
    clearTimeout(timer);
    timer = setTimeout(() => (message.value = ""), 5000);
  }
  function lock() {
    epoch++;
    locked.value = true;
    secret = undefined;
    db.value = blank();
    message.value = "";
    protectedSpace.value = false;
  }
  async function load(id: string, password = "") {
    if (busy.value) return;
    lock();
    const ticket = epoch;
    mode.value = id;
    const result = await read(id, password);
    if (!result || ticket !== epoch) return;
    secret = result.secret;
    protectedSpace.value = !!secret;
    db.value = result.data;
    revision = result.revision;
    month.value = now;
    day.value = 0;
    locked.value = false;
    localStorage.setItem("fpMode", id);
    if (result.imported) notify("Anciennes données importées et soldes vérifiés. Original conservé.");
  }
  async function commit(data: Book, key: Secret | null | undefined = secret) {
    if (locked.value || busy.value) throw Error("Espace indisponible.");
    busy.value = true;
    const ticket = epoch;
    try {
      revision = await write(mode.value, data, revision, key ?? undefined);
      if (ticket !== epoch) return;
      secret = key ?? undefined;
      protectedSpace.value = !!secret;
      db.value = data;
      notify("Enregistré · " + (mode.value === "demo" ? "démo" : "mon budget"));
    } finally {
      busy.value = false;
    }
  }
  const dateLimit = computed(() => limit(month.value));
  const accounts = computed(() =>
    db.value.accounts.map((a) => {
      const upcoming = sum(plans.value, (p) => {
        const target = p.goal ? db.value.goals.find((g) => g.id === p.goal)?.account : "";
        return (
          (p.account === a.id ? (p.kind === 1 ? 1 : -1) * p.remaining : 0) +
          (target === a.id && p.account ? p.remaining : 0)
        );
      });
      const pending = sum(
        db.value.tx.filter((t) => t.wait && t.date.slice(0, 7) <= month.value),
        (t) => change(t, a.id),
      );
      return { ...a, upcoming, balance: balance(db.value, a, dateLimit.value), pending };
    }),
  );
  const availableIds = computed(() => availableAccountIds(db.value));
  const availableAccounts = computed(() => accounts.value.filter((a) => availableIds.value.has(a.id)));
  const total = computed(() => summaryNow.value.balance);
  const aname = (id: string) => accounts.value.find((a) => a.id === id)?.name || "";
  const money = (n: number) =>
    masked.value
      ? "••••"
      : (n / unit(db.value.currency)).toLocaleString("fr-FR", {
          style: "currency",
          currency: db.value.currency,
        });
  const splitBalance = computed(() => money(total.value).split(","));
  const plans = computed(() => plansFor(db.value, month.value));
  const scheduled = computed(() => schedule(db.value, month.value));
  const summaryNow = computed(() => summary(db.value, month.value));
  const annual = computed(() =>
    Array.from({ length: 12 }, (_, i) => summary(db.value, shift(month.value.slice(0, 4) + "-01", i))),
  );
  const allCats = computed(() => [...cats, ...db.value.custom]);
  function iconFor(t: { cat: string; kind: number }) {
    return (
      db.value.tags.find((c) => c.name === t.cat)?.icon ||
      [
        catIcons[cats.indexOf(t.cat)] || "ShoppingBag",
        "Banknote",
        "ArrowLeftRight",
        "PiggyBank",
        "Landmark",
        "RotateCcw",
        "Wallet",
      ][t.kind]
    );
  }
  const filter = ref({
    q: "",
    cat: "",
    account: "",
    type: "" as number | string,
    sort: "recent",
    all: false,
    year: "",
  });
  const rows = computed(() =>
    db.value.tx
      .slice()
      .reverse()
      .sort((a, b) => b.date.localeCompare(a.date)),
  );
  const transactions = computed(() =>
    rows.value
      .filter((t) => {
        const f = filter.value;
        return (
          (f.all ? t.m.startsWith(f.year) : t.m === month.value) &&
          (!f.account || [t.to, t.account].includes(f.account)) &&
          (!f.cat || f.cat === t.cat) &&
          (f.type === "" || t.kind === f.type || (f.type === "wait" && t.wait)) &&
          [t.name, t.cat, t.sub, t.notes, aname(t.account), aname(t.to)]
            .join(" ")
            .toLowerCase()
            .includes(f.q.toLowerCase())
        );
      })
      .sort((a, b) =>
        filter.value.sort === "amount"
          ? b.value - a.value
          : filter.value.sort === "old"
            ? a.date.localeCompare(b.date)
            : 0,
      ),
  );
  const visibleAtHome = (t: Entry) =>
    availableIds.value.has(t.account) && (!t.to || availableIds.value.has(t.to)) && !t.goal;
  const recent = computed(() =>
    rows.value.filter((t) => t.m === month.value && visibleAtHome(t)).slice(0, 5),
  );
  const homeStats = (m: string) => stats(actual(db.value, m).filter(visibleAtHome));
  const homeStatsNow = computed(() => homeStats(month.value));
  const history = (id: string) => rows.value.filter((t) => t.goal === id || t.debt === id);
  const detail = (g: Project) => project(db.value, g, dateLimit.value);
  const achieved = (g: Project) => progress(db.value, g, dateLimit.value);
  const group = (fn: (t: Entry) => number, m = month.value) => {
    const entries = db.value.tx.filter((t) => !t.wait && t.m.startsWith(m) && fn(t));
    return [...new Set(entries.map((t) => t.cat))]
      .map((cat) => ({
        cat,
        value: sum(
          entries.filter((t) => t.cat === cat),
          fn,
        ),
      }))
      .sort((a, b) => b.value - a.value);
  };
  const categories = computed(() => group(out));
  const partners = computed(() =>
    [db.value.profile, db.value.partner, "Commun"].map((name, index) => ({
      name,
      ...stats(
        actual(db.value, month.value).filter(
          (t) => (db.value.accounts.find((a) => a.id === t.account)?.owner ?? 0) === index,
        ),
      ),
    })),
  );
  const period = ref(6);
  const curve = computed(() => {
    const first = shift(month.value, 1 - period.value) + "-01",
      values: number[] = [];
    const changes = new Map<string, number>();
    let current = 0;
    function apply(date: string, value: number) {
      if (date < first) current += value;
      else changes.set(date, (changes.get(date) || 0) + value);
    }
    for (const a of db.value.accounts)
      if (availableIds.value.has(a.id)) apply(a.begin || db.value.start, a.start);
    for (const t of db.value.tx) if (!t.wait) apply(t.date, availableChange(t, availableIds.value));
    for (const dt = new Date(first + "T12:00"); iso(dt) <= dateLimit.value; dt.setDate(dt.getDate() + 1)) {
      current += changes.get(iso(dt)) || 0;
      values.push(current);
    }
    if (!values.length) values.push(total.value);
    const lo = Math.min(...values),
      hi = Math.max(...values);
    return {
      first,
      start: values[0],
      points: values
        .map((v, i) =>
          [
            (i * 640) / Math.max(1, values.length - 1),
            lo === hi ? 80 : 150 - (140 * (v - lo)) / (hi - lo),
          ].join(","),
        )
        .join(" "),
    };
  });
  function line(key: "i" | "e") {
    const a = Array.from({ length: 6 }, (_, i) => homeStats(shift(month.value, i - 5))[key]);
    const lo = Math.min(...a),
      span = Math.max(...a) - lo;
    return a.map((n, i) => [i * 22, span ? 31 - ((n - lo) * 27) / span : 17].join(",")).join(" ");
  }
  const backup = async () => (secret ? seal(pack(db.value), secret) : pack(db.value));
  return {
    backup,
    db,
    mode,
    month,
    masked,
    locked,
    protectedSpace,
    busy,
    message,
    day,
    notify,
    lock,
    load,
    commit,
    dateLimit,
    accounts,
    availableAccounts,
    availableIds,
    homeStatsNow,
    total,
    aname,
    money,
    splitBalance,
    plans,
    scheduled,
    summaryNow,
    annual,
    allCats,
    iconFor,
    filter,
    transactions,
    recent,
    history,
    detail,
    progress: achieved,
    group,
    categories,
    partners,
    period,
    curve,
    line,
  };
});
