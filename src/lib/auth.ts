export const AUTH_COOKIE = "universe_auth";

export async function makeToken(password: string) {
  const data = new TextEncoder().encode(`my-little-universe:${password}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
