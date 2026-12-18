declare global {
  interface Window {
    __CASA__?: Record<string, string>
  }
}
/** The same URLs run on HTTP or in the self-contained portable edition. */
export function asset(key: string): string {
  return window.__CASA__?.[key] ?? './' + key
}
export async function getBytes(key: string) {
  const r = await fetch(asset(key))
  if (!r.ok) throw new Error(key + ' ' + r.status)
  return r.arrayBuffer()
}
export async function getJSON<T>(key: string): Promise<T> {
  return JSON.parse(new TextDecoder().decode(await getBytes(key))) as T
}
export async function getImage(key: string) {
  const img = new Image()
  img.src = asset(key)
  await img.decode()
  return img
}
