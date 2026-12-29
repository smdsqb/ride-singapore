import { test } from 'node:test'
import assert from 'node:assert/strict'
import { WEAVES, cover, dress, onCloth } from '../src/people/looks.ts'
import { ROLE } from '../src/people/day.ts'

test('patterns keep their mean colour far away and stay between 0 and 1', () => {
  for (let id = 1; id < WEAVES.length; id++) {
    let near = 0, n = 0, far = 0, seen = 0
    for (let u = 0; u < 0.36; u += 0.0011) for (let v = 1; v < 1.36; v += 0.0011) { const c = cover(id, u, v); assert.ok(c >= 0 && c <= 1); near += c; n++; if (c > 0.05) seen++ }
    for (let k = 0; k < 40; k++) far += cover(id, 0.18 + k * 0.0007, 1.18 + k * 0.0007, 0.36) / 40
    assert.ok(seen > n * 0.01, `pattern ${id} shows`); assert.ok(Math.abs(near / n - far) < 0.09, `pattern ${id}: near ${(near / n).toFixed(3)}, far ${far.toFixed(3)}`)
  }
})

test('about half of the office shirts are patterned, never with an unknown number, and nothing else changes its opacity', () => {
  const pal = new Uint8Array(64); let worn = 0, n = 0
  for (const [body, fem, role] of [['office_m', false, ROLE.OFFICE], ['tee_jeans', false, ROLE.STUDENT], ['kurti', true, ROLE.SHOPPER], ['saree_silk', true, ROLE.FAMILY], ['vendor', false, ROLE.VENDOR], ['guard', false, ROLE.GUARD]] as const) for (let s = 1; s < 500; s++) {
    pal.fill(255); dress(pal, 0, role, fem, Math.imul(s, 2654435761) >>> 0, body, null)
    for (let k = 0; k < 16; k++) { const a = 255 - pal[k * 4 + 3]; if (k === 2 || k === 6) assert.ok(a < WEAVES.length, `${body}: ${a}`); else assert.equal(a, 0, `${body}, colour ${k}`) }
    if (body === 'office_m') { n++; if (pal[11] < 255) worn++ } else if (/saree|guard/.test(body)) assert.equal(pal[11], 255, body)
  }
  assert.ok(worn / n > 0.4 && worn / n < 0.65, `${worn} of ${n}`)
})

test('stripes run on without a jump up the trunk and along the arm', () => {
  let u0 = onCloth(0.05, 1.1, -0.12, false, 0.18, 1.36)[0]
  for (let a = 0.4; a < 1.5; a += 0.01) { const [u] = onCloth(Math.sin(a) * 0.13, 1.1, -Math.cos(a) * 0.13, false, 0.18, 1.36); assert.ok(Math.abs(u - u0) < 0.02 || a < 0.41); u0 = u }
  const p = onCloth(0.2, 1.3, -0.04, true, 0.18, 1.36), q = onCloth(0.24, 1.18, -0.04, true, 0.18, 1.36); assert.ok(q[1] - p[1] > 0.1 && q[1] - p[1] < 0.14)
})
test('gown, school uniform and children\'s clothes keep the colours their maker gave them, whatever the role; skin and hair still vary', () => {
  const row = Array.from({ length: 16 }, (_, k) => 0x102030 + k * 0x050403), enc = (v: number) => { const c = v / 255, l = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; return Math.sqrt(l) * 255 }, out = new Uint8Array(64)
  for (const body of ['abaya', 'school_b', 'casual_g', 'tee_jeans']) { let other = 0; const skins = new Set<number>(); for (const role of [ROLE.CHILD, ROLE.FAMILY, ROLE.SHOPPER, ROLE.STUDENT, ROLE.OFFICE]) for (let s = 1; s < 60; s++) { dress(out, 0, role, true, s * 7919, body, row); skins.add(out[0] << 8 | out[1]); for (const z of [1, 2, 3, 5, 6]) for (let q = 0; q < 2; q++) { const c = row[z * 2 + q], o = (z * 2 + q) * 4; if ([c >> 16 & 255, c >> 8 & 255, c & 255].some((v, k) => Math.abs(out[o + k] - enc(v)) > 2)) other++ } }
    assert.ok(skins.size >= 5, `${skins.size} skin tones on ${body}`); if (body === 'tee_jeans') assert.ok(other > 100, 'ordinary clothes are chosen from the lists'); else assert.equal(other, 0, `${other} zones of ${body} in another colour`) }
})
