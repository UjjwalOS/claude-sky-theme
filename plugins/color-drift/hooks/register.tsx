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
        'surface-0': '#151216',
        'surface-1': '#1c181d',
        'surface-2': '#231f25',
        'surface-3': '#29242b',
        'text-primary': '#f2edf1',
        'text-secondary': '#cdc5cc',
        'text-muted': '#a89fa8',
      },
    },
  },
})

// Matched to the new.computer/dot video: cool grey, a dusty rose glow breathing at the bottom.
const GLOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="none">
<style>
.bg{fill:#ebeaeb}
.a0{stop-color:#f2dadf}.a1{stop-color:#ecc6cf}
.p0{stop-color:#f7cbc2}.m0{stop-color:#dba9b8}
.g{transform-box:view-box;transform-origin:50% 100%;animation:breathe 9s ease-in-out infinite alternate}
.h{transform-box:view-box;transform-origin:50% 100%;animation:roll 13s ease-in-out infinite alternate}
.k{transform-box:view-box;transform-origin:50% 100%;animation:roll 17s ease-in-out infinite alternate-reverse}
@keyframes breathe{0%{transform:scale(1,.7)}100%{transform:scale(1,1.25)}}
@keyframes roll{0%{transform:translate(-260px,10px) scale(1,.8)}100%{transform:translate(260px,-10px) scale(1,1.2)}}
@media (prefers-color-scheme: dark){
.bg{fill:#18161a}
.a0{stop-color:#3b2c33}.a1{stop-color:#5e434d}
.p0{stop-color:#9a7272}.m0{stop-color:#5c4450}
.h{opacity:.55}.k{opacity:.7}
}
</style>
<defs>
<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
<stop class="a0" offset="0" stop-opacity="0"/>
<stop class="a0" offset=".5" stop-opacity=".6"/>
<stop class="a1" offset="1"/>
</linearGradient>
<radialGradient id="p"><stop class="p0" offset="0" stop-opacity=".9"/><stop class="p0" offset="1" stop-opacity="0"/></radialGradient>
<radialGradient id="m"><stop class="m0" offset="0" stop-opacity=".8"/><stop class="m0" offset="1" stop-opacity="0"/></radialGradient>
</defs>
<rect class="bg" width="1600" height="1000"/>
<rect class="g" y="700" width="1600" height="300" fill="url(#fade)"/>
<ellipse class="h" cx="800" cy="1020" rx="620" ry="210" fill="url(#p)"/>
<ellipse class="k" cx="300" cy="1030" rx="520" ry="200" fill="url(#m)"/>
<ellipse class="k" cx="1350" cy="1030" rx="520" ry="200" fill="url(#m)"/>
</svg>`


// The person's message card: white by day, a soft plum-grey by night.
const colors = {
  ...theme,
  inputs: {
    ...theme.inputs,
    light: { ...theme.inputs.light, 'bg-user-message': '#ffffff' as const, 'text-user-message': '#1c1b22' as const },
    dark: { ...theme.inputs.dark, 'bg-user-message': '#2e2831' as const, 'text-user-message': '#f2edf1' as const },
  },
}

const LOOK: ThemeSetArgs = {
  colors,
  backdrop: { scene: 'glow', glass: { blur: 28, opacity: 0.6 } },
}

// Borrowed from the reference's chat: replies in serif with no bubble, the
// person's messages in sans on white rounded cards.
const STYLE: ThemeSetArgs['style'] = {
  AssistantMessage: { fontFamily: ['serif'], fontSize: 16, lineHeight: 28, paddingX: 0, paddingY: 4 },
  Heading: { fontFamily: ['serif'] },
  UserMessage: {
    fontFamily: ['sans'],
    fontSize: 16,
    lineHeight: 26,
    backgroundColor: 'bg-user-message',
    color: 'text-user-message',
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
