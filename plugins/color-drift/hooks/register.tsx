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
const GLOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1600" preserveAspectRatio="xMidYMid slice">
<style>
.bg{fill:#ebeaeb}
.g{transform-box:view-box;transform-origin:50% 100%;animation:breathe 12s ease-in-out infinite alternate}
.h{transform-box:view-box;transform-origin:50% 100%;animation:roll 23s ease-in-out infinite alternate}
.r{transform-box:view-box;transform-origin:0 0;animation:rays 30s ease-in-out infinite alternate}
@keyframes breathe{0%{transform:scale(1,.75)}50%{transform:scale(1.04,1.18)}100%{transform:scale(.98,.92)}}
@keyframes roll{0%{transform:translate(-70px,0)}50%{transform:translate(60px,-30px)}100%{transform:translate(-30px,10px)}}
@keyframes rays{0%{transform:rotate(0deg);opacity:.5}100%{transform:rotate(3deg);opacity:.9}}
@media (prefers-color-scheme: dark){.bg{fill:#17151a}.g,.h{opacity:.5}.r{display:none}}
</style>
<defs>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#f2dadf" stop-opacity="0"/>
<stop offset=".45" stop-color="#f2dadf" stop-opacity=".8"/>
<stop offset=".75" stop-color="#f0cfd5"/>
<stop offset="1" stop-color="#e3bcc5"/>
</linearGradient>
<filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="70"/></filter>
<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="28"/></filter>
</defs>
<rect class="bg" width="1000" height="1600"/>
<g class="r" filter="url(#s)" fill="#ffffff">
<path d="M-100 120 L1100 -60 L1100 10 L-100 210 Z" opacity=".55"/>
<path d="M-100 330 L1100 120 L1100 170 L-100 400 Z" opacity=".35"/>
</g>
<g class="g">
<rect y="1000" width="1000" height="600" fill="url(#fade)"/>
<g filter="url(#f)">
<ellipse cx="60" cy="1620" rx="320" ry="220" fill="#c9a5aa"/>
<ellipse cx="960" cy="1620" rx="320" ry="220" fill="#cda6ac"/>
</g>
</g>
<g class="h" filter="url(#f)">
<ellipse cx="560" cy="1600" rx="360" ry="170" fill="#f8d0c5"/>
<ellipse cx="400" cy="1640" rx="260" ry="120" fill="#f2b7ae"/>
</g>
</svg>`


const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'glow', glass: { blur: 28, opacity: 0.6 } },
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
