/** Building ids drawn by src/towers (docs/TOWERS.md): keys of an object, or `id` fields of a list. */
export function towerIds(j: any): Set<string> {
  const o = new Set<string>(), t = j?.towers ?? j?.buildings ?? j; if (!t) return o
  if (Array.isArray(t)) { for (const e of t) if (typeof e === 'string') o.add(e); else if (e?.id) o.add(e.id) } else for (const [k, v] of Object.entries<any>(t)) if (v && typeof v === 'object') o.add(v.id ?? k)
  return o
}
