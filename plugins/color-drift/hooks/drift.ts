import {
  buffer, picture, shader, scene, pointers, size, time, dt, still,
  exp, sin, length, max, min, clamp, vec2, vec3, vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// Pointer trail: xy = drag velocity in points, z = glow. Fades over about a second.
const trail: Buffer = buffer({ scale: 0.25, float: 16 }, p => {
  const prev = trail.sample(p.uv)
  const fade = exp(-dt * 1.6)
  let vx = prev.x * fade
  let vy = prev.y * fade
  let g = prev.z * fade
  for (const q of pointers) {
    const d = length(p.point - q.at)
    const live = q.gone > 0 ? 0 : 1
    const w = exp(-(d * d) / 12000) * live
    const vel = vec2(q.at.x - q.was.x, q.at.y - q.was.y)
    vx = vx + vel.x * w * 0.035
    vy = vy + vel.y * w * 0.035
    g = g + w * clamp(length(vel) * 0.04, 0, 1) * 0.12
  }
  return vec4(clamp(vx, -90, 90), clamp(vy, -90, 90), min(g, 1), 1)
})

const look = picture(p => {
  const t = time * (1 - still)
  const s = trail.sample(p.uv)
  const span = max(size, vec2(1, 1))

  // The glow's top edge rolls like slow waves and breathes up and down.
  const wave =
    sin(p.uv.x * 3.2 + t * 0.55) * 0.035 +
    sin(p.uv.x * 6.1 - t * 0.41) * 0.018 +
    sin(p.uv.x * 1.3 + t * 0.33) * 0.03
  const breathe = 1 + 0.25 * sin(t * 0.45)
  const flow = vec2(sin(p.uv.y * 4 + t * 0.2) * 0.012, p.uv.y * (breathe - 1) + wave * (1 - still))

  // One soft ring per click, gone within a second.
  let pushX = 0
  let pushY = 0
  let ring = 0
  for (const q of pointers) {
    if (q.down > 0.5 && q.age < 0.9) {
      const off = vec2(p.point.x - q.at.x, p.point.y - q.at.y)
      const d = length(off)
      const r = q.age * 650
      const k = exp(-((d - r) * (d - r)) / 500) * (1 - q.age / 0.9)
      pushX = pushX + (off.x / max(d, 1)) * k * 8
      pushY = pushY + (off.y / max(d, 1)) * k * 8
      ring = ring + k
    }
  }

  const uv = p.uv + flow - s.xy / span - vec2(pushX, pushY) / span
  const base = scene.sample(uv).rgb
  const col = base + vec3(1, 0.9, 0.93) * s.z * 0.1 + vec3(1, 0.85, 0.65) * min(ring, 1) * 0.05
  return vec4(clamp(col, vec3(0, 0, 0), vec3(1, 1, 1)), 1)
})

export default shader({ fps: 30, passes: [trail, look] })
