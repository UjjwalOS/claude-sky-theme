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
.g{transform-box:view-box;transform-origin:50% 100%;animation:breathe 14s ease-in-out infinite alternate}
.h{transform-box:view-box;transform-origin:50% 100%;animation:roll 24s ease-in-out infinite alternate}
@keyframes breathe{0%{transform:scale(1,.8)}50%{transform:scale(1.02,1.15)}100%{transform:scale(1,.95)}}
@keyframes roll{0%{transform:translate(-140px,0)}50%{transform:translate(120px,-12px)}100%{transform:translate(-60px,6px)}}
@media (prefers-color-scheme: dark){.bg{fill:#17151a}.g,.h{opacity:.4}.r{display:none}}
</style>
<defs>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#f2dadf" stop-opacity="0"/>
<stop offset=".5" stop-color="#f2dadf" stop-opacity=".6"/>
<stop offset="1" stop-color="#ecc6cf"/>
</linearGradient>
<filter id="f" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="55"/></filter>
<filter id="s" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="24"/></filter>
</defs>
<rect class="bg" width="1600" height="1000"/>
<g class="r" filter="url(#s)" fill="#ffffff" opacity=".5">
<path d="M-100 90 L1700 -40 L1700 20 L-100 170 Z" opacity=".5"/>
<path d="M-100 240 L1700 90 L1700 130 L-100 300 Z" opacity=".3"/>
</g>
<g class="g">
<rect y="700" width="1600" height="300" fill="url(#fade)"/>
<g filter="url(#f)" opacity=".7">
<ellipse cx="60" cy="1040" rx="380" ry="110" fill="#d9b0bc"/>
<ellipse cx="1540" cy="1040" rx="380" ry="110" fill="#dbb3be"/>
</g>
</g>
<g class="h" filter="url(#f)" opacity=".8">
<ellipse cx="880" cy="1040" rx="460" ry="100" fill="#f7cfc6"/>
<ellipse cx="560" cy="1050" rx="320" ry="80" fill="#f3c2c4"/>
</g>
</svg>`


// Reply words: a lighter grey than the theme's own text steps, per mode.
const colors = {
  ...theme,
  inputs: {
    ...theme.inputs,
    light: { ...theme.inputs.light, 'text-assistant-message': '#6f6c79' as const },
    dark: { ...theme.inputs.dark, 'text-assistant-message': '#b3b0bc' as const },
  },
}

const LOOK: ThemeSetArgs = {
  colors,
  backdrop: { scene: 'glow', glass: { blur: 28, opacity: 0.6 } },
}

// Borrowed from the reference's chat: replies in serif with no bubble, the
// person's messages in sans on white rounded cards.
const STYLE: ThemeSetArgs['style'] = {
  AssistantMessage: { fontFamily: ['serif'], fontSize: 16, lineHeight: 28, paddingX: 0, paddingY: 4, color: 'text-assistant-message' },
  Heading: { fontFamily: ['serif'], color: 'text-primary' },
  UserMessage: {
    fontFamily: ['sans'],
    fontSize: 16,
    lineHeight: 26,
    backgroundColor: '#ffffff',
    color: '#1c1b22',
    radius: 22,
    paddingX: 18,
    paddingY: 14,
    shadow: { y: 6, blur: 28, color: '#0000000d' },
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
