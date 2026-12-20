import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Warm paper by day, lamp-lit paper by night.
const { theme, problems } = makeColors({
  label: 'Sky glow',
  roles: { accent: '#3b5bdb', danger: '#b3392f', success: '#4e7d3a', warning: '#a86f14', pro: '#6d4f94' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f1eff8',
        'surface-1': '#f6f4fb',
        'surface-2': '#fbfaff',
        'text-primary': '#1c1d33',
        'text-secondary': '#44465f',
        'text-muted': '#5d5f78',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#141729',
        'surface-1': '#1b1f33',
        'surface-2': '#22263c',
        'surface-3': '#282c43',
        'text-primary': '#eef0fb',
        'text-secondary': '#c6c9de',
        'text-muted': '#a2a6bf',
      },
    },
  },
})

// Soft colour blobs (radial gradients, no blur filter) that drift slowly.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2000 1250" preserveAspectRatio="xMidYMid slice">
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

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'drift', glass: { blur: 24, opacity: 0.55 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    return (
      <Shader module="./drift.ts">
        <Svg source={SCENE} alt="A blue sky with a glowing white wave over pink and orange" />
      </Shader>
    )
  })
}
