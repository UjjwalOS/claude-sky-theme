import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Cool neutral panels that suit both looks.
const { theme, problems } = makeColors({
  label: 'Color drift',
  roles: { accent: '#b4566f', danger: '#b3392f', success: '#4e7d3a', warning: '#a86f14', pro: '#6d4f94' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ebeaee',
        'surface-1': '#f3f2f5',
        'surface-2': '#f9f8fb',
        'text-primary': '#1c1b22',
        'text-secondary': '#45434f',
        'text-muted': '#5e5b69',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#151418',
        'surface-1': '#1c1b20',
        'surface-2': '#232228',
        'surface-3': '#29282f',
        'text-primary': '#efeef3',
        'text-secondary': '#c8c6d0',
        'text-muted': '#a3a0ad',
      },
    },
  },
})

// Matched to the new.computer/dot video: cool grey, a dusty rose glow breathing at the bottom.
const GLOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1600" preserveAspectRatio="xMidYMid slice">
<style>
.bg{fill:#eceaed}
.g{transform-box:view-box;transform-origin:50% 100%;animation:breathe 12s ease-in-out infinite alternate}
.h{transform-box:view-box;transform-origin:50% 100%;animation:roll 23s ease-in-out infinite alternate}
@keyframes breathe{0%{transform:scale(1,.7)}50%{transform:scale(1.05,1.15)}100%{transform:scale(.98,.9)}}
@keyframes roll{0%{transform:translate(-70px,0)}50%{transform:translate(60px,-30px)}100%{transform:translate(-30px,10px)}}
@media (prefers-color-scheme: dark){.bg{fill:#17151a}.g,.h{opacity:.55}}
</style>
<defs>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#e5cbd5" stop-opacity="0"/>
<stop offset=".6" stop-color="#e5cbd5" stop-opacity=".55"/>
<stop offset="1" stop-color="#dfb3c0"/>
</linearGradient>
<filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="70"/></filter>
</defs>
<rect class="bg" width="1000" height="1600"/>
<g class="g">
<rect y="1050" width="1000" height="550" fill="url(#fade)"/>
<g filter="url(#f)">
<ellipse cx="500" cy="1640" rx="720" ry="300" fill="#e4bdca"/>
<ellipse cx="80" cy="1600" rx="300" ry="200" fill="#d8a6b6"/>
<ellipse cx="940" cy="1600" rx="300" ry="200" fill="#dcacbb"/>
</g>
</g>
<g class="h" filter="url(#f)">
<ellipse cx="620" cy="1590" rx="320" ry="140" fill="#f7d4db"/>
<ellipse cx="380" cy="1610" rx="220" ry="110" fill="#f0cdd4"/>
</g>
</svg>`

const SKY = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1250" preserveAspectRatio="xMidYMid slice">
<style>
.w{transform-box:view-box;transform-origin:center;animation:sway 40s ease-in-out infinite alternate}
.n{fill:#0d1330;opacity:0}
@keyframes sway{0%{transform:translate(0,0) scale(1)}50%{transform:translate(-60px,30px) scale(1.04)}100%{transform:translate(50px,-25px) scale(1.02)}}
@media (prefers-color-scheme: dark){.n{opacity:.55}}
</style>
<defs><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="70"/></filter></defs>
<rect width="2000" height="1250" fill="#4262cf"/>
<g filter="url(#f)">
<ellipse cx="850" cy="160" rx="520" ry="330" fill="#1b5c9c"/>
<ellipse cx="1350" cy="150" rx="480" ry="260" fill="#5470dc"/>
<ellipse cx="1950" cy="120" rx="300" ry="250" fill="#1f75c2"/>
<ellipse cx="0" cy="780" rx="320" ry="420" fill="#3a8fdc"/>
<g class="w">
<ellipse cx="720" cy="560" rx="420" ry="200" fill="#8f80d6"/>
<path d="M0 1080 C500 980 1000 760 2000 560 L2000 1250 L0 1250 Z" fill="#f6c3e2"/>
<path d="M-100 1040 C500 900 1000 640 1500 470 C1750 390 1900 380 2100 420" fill="none" stroke="#f4effb" stroke-width="300" stroke-linecap="round"/>
<path d="M0 1250 L0 1140 C600 1060 1200 900 2000 820 L2000 1250 Z" fill="#ff9d5c"/>
<ellipse cx="1750" cy="1080" rx="520" ry="300" fill="#ffbd6c"/>
<ellipse cx="1150" cy="1230" rx="380" ry="160" fill="#ff8344"/>
<ellipse cx="120" cy="1220" rx="420" ry="140" fill="#ffab78"/>
</g>
</g>
<rect class="n" width="2000" height="1250"/>
</svg>`

const SCENES: Record<string, { svg: string; alt: string }> = {
  glow: { svg: GLOW, alt: 'A calm grey ground with a soft rose glow moving along the bottom' },
  sky: { svg: SKY, alt: 'A blue sky with a glowing white wave over pink and orange' },
}
const NAMES = Object.keys(SCENES)

const lookFor = (scene: string): ThemeSetArgs => ({
  colors: theme,
  backdrop: { scene, glass: { blur: 28, opacity: 0.6 } },
})

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await $.command.register({
      name: 'backdrop',
      description: `Switch the background: ${NAMES.join(' or ')}`,
    })
    const saved = await $.store.get('scene')
    const scene = typeof saved === 'string' && saved in SCENES ? saved : 'glow'
    const set = await $.theme.set(lookFor(scene))
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    return next(e)
  })

  on('command.run', { command: 'backdrop' }, async ($, e) => {
    const want = e.args.trim().toLowerCase()
    if (!(want in SCENES)) {
      return { text: `Pick one: /backdrop ${NAMES.join(', /backdrop ')}` }
    }
    await $.store.set('scene', want)
    await $.theme.set(lookFor(want))
    return { text: `Background switched to ${want}.` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const pick = SCENES[e.props.scene] ?? { svg: GLOW, alt: "A calm grey ground with a soft rose glow" }
    const { Shader, Svg } = $.ui.resolve(e)
    return (
      <Shader module="./drift.ts">
        <Svg source={pick.svg} alt={pick.alt} />
      </Shader>
    )
  })
}
