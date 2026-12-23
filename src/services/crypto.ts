const encode = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(Array.from(new Uint8Array(bytes), (b) => String.fromCharCode(b)).join(""));
const decode = (s: string) => Uint8Array.from(atob(s), (x) => x.charCodeAt(0));
const rand = (n: number) => crypto.getRandomValues(new Uint8Array(n));
export interface Secret {
  key: CryptoKey;
  salt: string;
}
export interface Envelope {
  encrypted: 2;
  salt: string;
  iv: string;
  data: string;
}
export async function derive(pass: string, salt = encode(rand(16))): Promise<Secret> {
  if (pass.length < 10) throw Error("Choisis au moins 10 caractères.");
  const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, [
    "deriveKey",
  ]);
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: decode(salt), hash: "SHA-256", iterations: 600000 },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  return { key, salt };
}
export async function seal(value: unknown, secret: Secret): Promise<Envelope> {
  const iv = rand(12);
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    secret.key,
    new TextEncoder().encode(JSON.stringify(value)),
  );
  return { encrypted: 2, salt: secret.salt, iv: encode(iv), data: encode(data) };
}
export async function openBox(box: Envelope, password: string) {
  try {
    if (box.encrypted !== 2 || decode(box.salt).length !== 16 || decode(box.iv).length !== 12)
      throw Error();
    const secret = await derive(password, box.salt);
    const plain = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: decode(box.iv) },
      secret.key,
      decode(box.data),
    );
    return { value: JSON.parse(new TextDecoder().decode(plain)), secret };
  } catch {
    throw Error("Mot de passe incorrect ou fichier chiffré endommagé.");
  }
}
