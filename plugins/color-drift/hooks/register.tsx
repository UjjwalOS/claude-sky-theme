import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Cool neutral panels under the glow.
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
const GLOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="none">
<style>
.bg{fill:#ebeaeb}
.g{transform-box:view-box;transform-origin:50% 100%;animation:breathe 12s ease-in-out infinite alternate}
.h{transform-box:view-box;transform-origin:50% 100%;animation:roll 23s ease-in-out infinite alternate}
.r{animation:rays 30s ease-in-out infinite alternate}
@keyframes breathe{0%{transform:scale(1,.85)}50%{transform:scale(1.03,1.12)}100%{transform:scale(.99,.95)}}
@keyframes roll{0%{transform:translate(-110px,0)}50%{transform:translate(100px,-25px)}100%{transform:translate(-50px,10px)}}
@keyframes rays{0%{opacity:.45}100%{opacity:.85}}
@media (prefers-color-scheme: dark){.bg{fill:#17151a}.g,.h{opacity:.6}.r{display:none}}
</style>
<defs>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#f2d3da" stop-opacity="0"/>
<stop offset=".35" stop-color="#f2cdd6" stop-opacity=".75"/>
<stop offset=".7" stop-color="#eeb6c3"/>
<stop offset="1" stop-color="#e49aae"/>
</linearGradient>
<filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="60"/></filter>
<filter id="s" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="24"/></filter>
</defs>
<rect class="bg" width="1600" height="1000"/>
<g class="r" filter="url(#s)" fill="#ffffff">
<path d="M-100 90 L1700 -40 L1700 20 L-100 170 Z" opacity=".55"/>
<path d="M-100 240 L1700 90 L1700 130 L-100 300 Z" opacity=".35"/>
</g>
<g class="g">
<rect y="480" width="1600" height="520" fill="url(#fade)"/>
<g filter="url(#f)">
<ellipse cx="80" cy="1010" rx="420" ry="230" fill="#d58ea2"/>
<ellipse cx="1520" cy="1010" rx="420" ry="230" fill="#d993a6"/>
</g>
</g>
<g class="h" filter="url(#f)">
<ellipse cx="900" cy="1000" rx="520" ry="200" fill="#f6b3b8"/>
<ellipse cx="620" cy="1030" rx="380" ry="150" fill="#f0a1ae"/>
<ellipse cx="1150" cy="1020" rx="300" ry="130" fill="#f7c0b4"/>
</g>
</svg>`


const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'glow', glass: { blur: 28, opacity: 0.45 } },
}

// Borrowed from the reference's chat: serif words, the person's messages on
// white rounded cards, replies with no bubble.
const STYLE: ThemeSetArgs['style'] = {
  Text: { fontFamily: ['serif'], fontSize: 17, lineHeight: 26 },
  UserMessage: {
    backgroundColor: '#ffffff',
    color: '#1c1b22',
    radius: 22,
    paddingX: 16,
    paddingY: 12,
    shadow: { y: 2, blur: 10, color: '#00000014' },
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    let set
    try {
      set = await $.theme.set({ ...LOOK, style: STYLE })
    } catch (error) {
      // An app build without message styles still gets the background.
      $.ui.log(String(error))
      set = await $.theme.set(LOOK)
    }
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
        <Svg source={GLOW} alt="A calm grey ground with a soft rose glow breathing along the bottom" />
      </Shader>
    )
  })
}
