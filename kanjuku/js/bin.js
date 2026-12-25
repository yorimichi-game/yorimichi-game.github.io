// 形のデータを読む。公開リンクでも届くよう、文字（base64）にして .json に入れてある
export async function bin(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); const s = (await r.json()).b64;
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s).buffer;
  const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer;
}
