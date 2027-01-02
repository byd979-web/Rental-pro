// SHA-256 of owner and sorted target set; no endpoint URLs in logs.
export async function targetKey(uid:string, urls:readonly string[]) {
  const bytes = new TextEncoder().encode(JSON.stringify([uid, [...urls].sort()]));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
}
