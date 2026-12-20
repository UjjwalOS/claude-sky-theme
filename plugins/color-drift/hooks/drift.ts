import {
  buffer, picture, shader, scene, pointers, size, time, dt, still,
  exp, sin, cos, length, max, min, clamp, vec2, vec3, vec4,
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
    vx = vx + vel.x * w * 0.06
    vy = vy + vel.y * w * 0.06
    g = g + w * clamp(length(vel) * 0.04, 0, 1) * 0.12
  }
  return vec4(clamp(vx, -90, 90), clamp(vy, -90, 90), min(g, 1), 1)
})

const look = picture(p => {
  const t = time * (1 - still)
  const s = trail.sample(p.uv)
  const span = max(size, vec2(1, 1))

  // Slow liquid drift of the whole scene.
  const flow = vec2(
    sin(p.uv.y * 3.1 + t * 0.13) + sin(p.uv.y * 5.3 - t * 0.07) * 0.5,
    cos(p.uv.x * 2.7 + t * 0.11) + cos(p.uv.x * 4.9 + t * 0.09) * 0.5,
  ) * 0.045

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
      pushX = pushX + (off.x / max(d, 1)) * k * 14
      pushY = pushY + (off.y / max(d, 1)) * k * 14
      ring = ring + k
    }
  }

  const uv = p.uv + flow - s.xy / span - vec2(pushX, pushY) / span
  const base = scene.sample(uv).rgb
  const col = base + vec3(1, 0.88, 0.92) * s.z * 0.22 + vec3(1, 0.85, 0.65) * min(ring, 1) * 0.1
  return vec4(clamp(col, vec3(0, 0, 0), vec3(1, 1, 1)), 1)
})

export default shader({ fps: 60, passes: [trail, look] })
