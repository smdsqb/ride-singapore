// The few helpers the interface needs instead of a framework.
type Kid = Node | string | null | undefined | false
type Props = Record<string, any>
export const stat = { writes: 0 }
/** h('p.where', { onclick }, 'text', child) */
export function h<T extends HTMLElement = HTMLElement>(sel: string, props?: Props | Kid, ...kids: Kid[]): T {
  const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div') as unknown as T; if (cls.length) e.className = cls.join(' ')
  if (props && (typeof props === 'string' || props instanceof Node)) kids.unshift(props); else if (props) for (const k in props as Props) { const v = (props as Props)[k]; if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) (e as any)[k] = v; else if (k === 'value' || k === 'checked' || k === 'htmlFor') (e as any)[k] = v; else e.setAttribute(k, v === true ? '' : String(v)) }
  for (const k of kids) if (k) e.append(k); return e
}
export const svg = (markup: string, cls = '') => { const t = document.createElement('template'); t.innerHTML = markup.trim(); const e = t.content.firstElementChild as SVGElement; if (cls) e.setAttribute('class', cls); e.setAttribute('aria-hidden', 'true'); return e }
/** Text that touches the page only when it changes. */
export class Txt { private was: string | null = null; readonly el: HTMLElement; constructor(el: HTMLElement) { this.el = el } set(s: string) { if (s === this.was) return false; this.was = s; this.el.textContent = s; stat.writes++; return true } }
/** A class or attribute that touches the page only when it changes. */
export class Flag { private was: boolean | null = null; private el: HTMLElement; private c: string; constructor(el: HTMLElement, c: string) { this.el = el; this.c = c } set(v: boolean) { if (v === this.was) return false; this.was = v; this.el.classList.toggle(this.c, v); stat.writes++; return true } }
/** Telugu, Hindi or Urdu? For the lang attribute, so that the right shapes and the right voice are used. */
export const langOf = (s: string) => /[\u0C00-\u0C7F]/.test(s) ? 'te' : /[\u0900-\u097F]/.test(s) ? 'hi' : /[\u0600-\u06FF]/.test(s) ? 'ur' : 'en'
export const dist = (m: number, mi = false) => mi ? (m < 160 ? `${Math.round(m * 3.28084 / 10) * 10} ft` : `${(m / 1609.344).toFixed(1)} mi`) : m < 950 ? `${m < 100 ? Math.round(m / 5) * 5 : Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`
export const clock = (hour: number, h24 = false) => { const t = Math.floor(((hour % 24) + 24) % 24 * 60 + 1e-6), H = Math.floor(t / 60), M = String(t % 60).padStart(2, '0'); return h24 ? `${H}:${M}` : `${H % 12 || 12}:${M} ${H < 12 ? 'am' : 'pm'}` }
export const mmss = (s: number) => { const t = Math.max(0, Math.round(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }
const WIND = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']
export const facing = (deg: number) => WIND[Math.round(((deg % 360) + 360) % 360 / 45) % 8]
