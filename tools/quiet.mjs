// Is a frame-time run measuring right now? It is once one living process holds the gate and every graphics slot (tools/heavy.mjs).
import { readFileSync } from 'node:fs'
export const GPU_SLOTS = 3
const pidIn = d => { try { return +readFileSync(d + '/pid', 'utf8') } catch { return 0 } }
const alive = pid => { try { process.kill(pid, 0); return true } catch { return false } }
export const measuring = () => { const g = pidIn('.run/lock-perf-gate'); if (!g || g === process.pid || !alive(g)) return false; for (let i = 0; i < GPU_SLOTS; i++) if (pidIn(`.run/lock-gpu-${i}`) !== g) return false; return true }
