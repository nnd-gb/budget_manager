export const uid = () => crypto.randomUUID(),
  pad = (n: number) => ("0" + n).slice(-2),
  iso = (d: Date) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const today = iso(new Date()),
  now = today.slice(0, 7);
export const shift = (m: string, n: number) =>
    iso(new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)).slice(0, 7),
  monthText = (m: string) =>
    new Date(m + "-01T12:00")
      .toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
      .replace(/^./, (x) => x.toUpperCase()),
  short = (d: string) =>
    new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
  last = (m: string) => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate();
export const end = (m: string) => m + "-" + pad(last(m));
export const limit = (m: string) => (end(m) > today ? today : end(m));
export const months = (a: string, b: string) =>
  12 * (+b.slice(0, 4) - +a.slice(0, 4)) + (+b.slice(5, 7) - +a.slice(5, 7));
