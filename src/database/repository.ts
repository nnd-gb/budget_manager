import Dexie from "dexie";
import { pack, unpack, legacy } from "../services/backup";
import { seal, openBox, type Secret } from "../services/crypto";
import { validate } from "../services/validate";
import { blank, type Book } from "../models/book";
import { example } from "../models/demo";
// Conserver la base historique après le changement de nom pour retrouver les budgets existants.
const db = new Dexie("FinPilotDB");
db.version(1).stores({ spaces: "id" });
const spaces = db.table("spaces");
export async function write(id: string, data: Book, revision: number, secret?: Secret) {
  const snapshot = pack(validate(data));
  const content = secret ? await seal(snapshot, secret) : snapshot;
  return db.transaction("rw", spaces, async () => {
    const current = await spaces.get(id);
    if ((current?.revision ?? 0) !== revision)
      throw Error("Espace modifié dans un autre onglet. Recharge la page.");
    await spaces.put({ id, revision: revision + 1, content });
    return revision + 1;
  });
}
export async function read(id: string, password = "") {
  const row = await spaces.get(id);
  if (!row) {
    const existing = legacy(id);
    const data = existing ?? (id === "demo" ? example() : blank());
    const revision = await write(id, data, 0);
    return { data, revision, imported: !!existing, secret: undefined };
  }
  if (row.content.encrypted && !password) return null;
  const { value, secret } = row.content.encrypted
    ? await openBox(row.content, password)
    : { value: row.content, secret: undefined };
  return { data: unpack(value), revision: row.revision, secret, imported: false };
}
