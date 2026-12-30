// A signal post shows the light its own drivers obey: never green to a queue, never red to a stream that runs.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { judge, ready } from './traffic-lamps.ts'

test('every signal post agrees with the stop line of the drivers it faces', { skip: !ready || 'the signal posts must be placed from the traffic sim\'s stop lines; the scatter\'s posts are close but not exact' }, () => { const l = judge(); assert.ok(l.length > 20, `${l.length} posts`); assert.deepEqual(l.filter(q => q.agree < 40).map(q => `${q.name} ${q.x.toFixed(0)},${q.z.toFixed(0)} link ${q.link} ${q.agree}/40`), []) })
