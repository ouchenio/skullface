// Skull Face — the art. Hand-built SVG: lit bone texture, living fire, burned sigil, broken halo.
const SKULL = 'M195 60 C265 60 304 108 304 168 C304 200 296 222 284 238 C292 250 293 264 285 274 C277 284 264 286 256 292 L248 322 C246 330 238 334 228 334 L162 334 C152 334 144 330 142 322 L134 292 C126 286 113 284 105 274 C97 264 98 250 106 238 C94 222 86 200 86 168 C86 108 125 60 195 60 Z';
const SCAR = 'M124 116 L136 140 L129 152 L143 170 M150 228 L145 242 L160 260 L155 274';

// Close-up portrait. p = unique id prefix. accent = eye/fire colour. talk = jaw class.
export function portrait({ p = 'pt', accent = '#E5532F', core = '#FFE2C8', vb = '0 0 390 430', talk = 'talk', hood = true, bg = true, label = 'Skull Face' } = {}) {
  const id = s => p + s;
  return `<svg viewBox="${vb}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid slice">
<defs>
<radialGradient id="${id('bg')}" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#3A140D"/><stop offset=".5" stop-color="#140A08"/><stop offset="1" stop-color="#070505"/></radialGradient>
<radialGradient id="${id('bone')}" cx=".4" cy=".28" r=".75"><stop offset="0" stop-color="#FFF8EA"/><stop offset=".45" stop-color="#E9DCC4"/><stop offset=".8" stop-color="#B09A7C"/><stop offset="1" stop-color="#6E5B47"/></radialGradient>
<linearGradient id="${id('jaw')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDBDA2"/><stop offset="1" stop-color="#6A5644"/></linearGradient>
<linearGradient id="${id('horn')}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#241C18"/><stop offset=".65" stop-color="#6E6255"/><stop offset="1" stop-color="#CBBEA8"/></linearGradient>
<linearGradient id="${id('hood')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33261F"/><stop offset=".5" stop-color="#1A1310"/><stop offset="1" stop-color="#080606"/></linearGradient>
<radialGradient id="${id('hin')}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="#050303"/><stop offset="1" stop-color="#050303" stop-opacity="0"/></radialGradient>
<radialGradient id="${id('sock')}" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#000"/><stop offset=".65" stop-color="#0C0605"/><stop offset="1" stop-color="#3A2A20"/></radialGradient>
<linearGradient id="${id('tooth')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B8A78C"/><stop offset=".35" stop-color="#F2E9D8"/><stop offset="1" stop-color="#9C8A70"/></linearGradient>
<linearGradient id="${id('rim')}" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="${accent}" stop-opacity="0"/><stop offset=".6" stop-color="${accent}" stop-opacity=".15"/><stop offset="1" stop-color="${accent}" stop-opacity=".9"/></linearGradient>
<linearGradient id="${id('gold')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBEBB8"/><stop offset=".5" stop-color="#D4AF63"/><stop offset="1" stop-color="#8C6A2B"/></linearGradient>
<clipPath id="${id('clip')}"><path d="${SKULL}"/></clipPath>
<filter id="${id('tex')}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" seed="11" result="n"/>
 <feDiffuseLighting in="n" surfaceScale="2.6" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="52"/></feDiffuseLighting>
 <feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1.18" k2="0" k3="0" k4="0" result="lit"/>
 <feComposite in="lit" in2="SourceAlpha" operator="in"/>
</filter>
<filter id="${id('soft')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="${id('softS')}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="${id('glow')}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="7"/></filter>
<filter id="${id('rough')}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="turbulence" baseFrequency="0.09" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="4"/></filter>
<filter id="${id('fire')}" x="-60%" y="-80%" width="220%" height="260%">
 <feTurbulence type="fractalNoise" baseFrequency="0.035 0.09" numOctaves="2" seed="2" result="t"><animate attributeName="baseFrequency" dur="2.4s" values="0.035 0.09;0.045 0.12;0.03 0.08;0.035 0.09" repeatCount="indefinite"/></feTurbulence>
 <feDisplacementMap in="SourceGraphic" in2="t" scale="16" result="d"/><feGaussianBlur in="d" stdDeviation="1.2"/>
</filter>
</defs>
${bg ? `<rect x="-200" y="-200" width="800" height="900" fill="url(#${id('bg')})"/>` : ''}
${hood ? `<g class="halo" style="transform-origin:195px 160px"><circle cx="195" cy="160" r="172" fill="none" stroke="url(#${id('gold')})" opacity=".8" stroke-width="3" stroke-dasharray="120 18 60 26 180 14 90 172.7"/><circle cx="195" cy="160" r="182" fill="none" stroke="#D4AF63" opacity=".35" stroke-width="1" stroke-dasharray="2 7"/></g>` : ''}
<g class="breathe">
${hood ? `<path d="M118 92 C96 70 84 44 90 10 C102 40 116 60 140 78 Z" fill="url(#${id('horn')})" filter="url(#${id('tex')})"/>
<path d="M272 92 C294 70 306 44 300 10 C288 40 274 60 250 78 Z" fill="url(#${id('horn')})" filter="url(#${id('tex')})"/>
<path d="M195 24 C292 32 352 112 360 222 C366 300 352 380 334 440 L56 440 C38 380 24 300 30 222 C38 112 98 32 195 24 Z" fill="url(#${id('hood')})"/>
<path d="M100 70 C150 34 240 34 290 70" fill="none" stroke="#D4AF63" opacity=".35" filter="url(#${id('softS')})" stroke-width="3"/>
<g fill="none" stroke="#050303" opacity=".75" filter="url(#${id('rough')})" stroke-width="3"><path d="M62 250 C70 320 78 380 74 440"/><path d="M328 250 C320 320 312 380 316 440"/><path d="M92 150 C80 200 78 250 86 300"/><path d="M298 150 C310 200 312 250 304 300"/></g>
<ellipse cx="195" cy="230" rx="150" ry="190" fill="url(#${id('hin')})"/>` : ''}
<g class="${talk}" data-jaw>
 <path d="M140 300 L150 300 L156 338 L234 338 L240 300 L250 300 C254 330 256 356 250 374 C242 396 218 408 195 408 C172 408 148 396 140 374 C134 356 136 330 140 300 Z" fill="url(#${id('jaw')})" filter="url(#${id('tex')})"/>
 <rect x="161" y="337" width="68" height="22" rx="3" fill="#120A08"/>
 <g fill="url(#${id('tooth')})">${[163, 171.2, 179.4, 187.6, 195.8, 204, 212.2, 220.4].map((x, i) => `<rect x="${x}" y="340" width="7" height="${[16, 17, 18, 18, 18, 18, 17, 16][i]}" rx="2.5"/>`).join('')}</g>
 <path d="M150 374 C170 392 220 392 240 374" fill="none" stroke="${accent}" opacity=".35" filter="url(#${id('softS')})" stroke-width="4"/>
</g>
<path d="${SKULL}" fill="url(#${id('bone')})" filter="url(#${id('tex')})"/>
<g clip-path="url(#${id('clip')})">
 <ellipse cx="94" cy="190" rx="26" ry="64" fill="#2A1C14" opacity=".6" filter="url(#${id('soft')})"/>
 <ellipse cx="296" cy="190" rx="26" ry="64" fill="#2A1C14" opacity=".75" filter="url(#${id('soft')})"/>
 <ellipse cx="128" cy="292" rx="24" ry="20" fill="#2A1C14" opacity=".7" filter="url(#${id('soft')})"/>
 <ellipse cx="262" cy="292" rx="24" ry="20" fill="#2A1C14" opacity=".8" filter="url(#${id('soft')})"/>
 <ellipse cx="149" cy="164" rx="42" ry="14" fill="#3A2818" opacity=".55" filter="url(#${id('soft')})"/>
 <ellipse cx="241" cy="164" rx="42" ry="14" fill="#3A2818" opacity=".6" filter="url(#${id('soft')})"/>
 <rect x="130" y="300" width="130" height="40" fill="#2A1C14" opacity=".5" filter="url(#${id('soft')})"/>
 <ellipse cx="168" cy="98" rx="62" ry="28" fill="#FFF8EC" opacity=".45" filter="url(#${id('soft')})"/>
 <g class="pulse" style="mix-blend-mode:screen">
  <ellipse cx="149" cy="240" rx="40" ry="22" fill="${accent}" opacity=".45" filter="url(#${id('soft')})"/>
  <ellipse cx="241" cy="240" rx="40" ry="22" fill="${accent}" opacity=".5" filter="url(#${id('soft')})"/>
  <ellipse cx="195" cy="150" rx="70" ry="18" fill="${accent}" opacity=".22" filter="url(#${id('soft')})"/>
 </g>
 <path d="M195 60 C265 60 304 108 304 168 C304 200 296 222 284 238 C292 250 293 264 285 274 C277 284 264 286 256 292 L248 322" fill="none" stroke="url(#${id('rim')})" filter="url(#${id('softS')})" stroke-width="8"/>
</g>
<g fill="none" filter="url(#${id('rough')})" stroke-linejoin="round" stroke-linecap="round">
 <path d="M160 64 L155 82 L166 96 L158 118 L164 134 M158 118 L146 106" stroke="#22140E" stroke-width="2.6"/>
 <path d="M161.2 65.2 L156.2 83.2 L167.2 97.2 L159.2 119.2 L165.2 135.2" stroke="#FFF6E4" opacity=".5" stroke-width="1"/>
 <path d="M264 92 L255 110 L263 124 L252 146 L258 160" stroke="#22140E" stroke-width="2.6"/>
 <path d="M265.2 93.2 L256.2 111.2 L264.2 125.2 L253.2 147.2" stroke="#FFF6E4" opacity=".5" stroke-width="1"/>
</g>
<g filter="url(#${id('rough')})" stroke-linecap="round" stroke-linejoin="round" fill="none">
 <path d="${SCAR}" stroke="#120805" stroke-width="8"/>
 <path class="pulse" d="${SCAR}" stroke="#E5532F" filter="url(#${id('glow')})" stroke-width="6"/>
 <path d="${SCAR}" stroke="#F07A55" stroke-width="3.2"/>
 <path d="${SCAR}" stroke="#FFE0C4" stroke-width="1.1"/>
</g>
<g fill="none">
 <circle cx="195" cy="102" r="12" stroke="#1A0D08" opacity=".65" filter="url(#${id('softS')})" stroke-width="9"/>
 <circle cx="195" cy="130" r="14" stroke="#1A0D08" opacity=".65" filter="url(#${id('softS')})" stroke-width="9"/>
 <g class="pulse"><circle cx="195" cy="102" r="12" stroke="${accent}" filter="url(#${id('glow')})" stroke-width="6"/><circle cx="195" cy="130" r="14" stroke="${accent}" filter="url(#${id('glow')})" stroke-width="6"/></g>
 <g filter="url(#${id('rough')})"><circle cx="195" cy="102" r="12" stroke="#F07A55" stroke-width="3"/><circle cx="195" cy="130" r="14" stroke="#F07A55" stroke-width="3"/><circle cx="195" cy="102" r="12" stroke="#FFE0C4" stroke-width="1"/><circle cx="195" cy="130" r="14" stroke="#FFE0C4" stroke-width="1"/></g>
</g>
<path d="M118 176 C130 160 158 158 180 172 C184 190 180 212 168 222 C150 228 130 224 120 210 C114 200 114 186 118 176 Z" fill="url(#${id('sock')})"/>
<path d="M272 176 C260 160 232 158 210 172 C206 190 210 212 222 222 C240 228 260 224 270 210 C276 200 276 186 272 176 Z" fill="url(#${id('sock')})"/>
<path d="M116 172 C132 154 162 152 184 168 M274 172 C258 154 228 152 206 168" fill="none" stroke="#FFF6E6" opacity=".55" filter="url(#${id('softS')})" stroke-width="2.5"/>
<path d="M195 232 C186 244 180 262 184 276 C188 280 193 276 195 270 C197 276 202 280 206 276 C210 262 204 244 195 232 Z" fill="#0A0505"/>
<rect x="158" y="306" width="74" height="30" rx="4" fill="#150D0A"/>
<g fill="url(#${id('tooth')})">${[160.6, 169.4, 178.1, 186.9, 195.6, 204.4, 213.1, 221.9].map((x, i) => `<rect x="${x}" y="309" width="7.6" height="${[20, 22, 23, 24, 24, 23, 22, 20][i]}" rx="3"/>`).join('')}</g>
<g filter="url(#${id('fire')})">
 <path d="M140 204 C130 182 148 168 140 140 C162 162 166 184 162 204 Z" fill="${accent}" opacity=".9"/>
 <path d="M250 204 C260 182 242 168 250 140 C228 162 224 184 228 204 Z" fill="${accent}" opacity=".9"/>
 <path d="M146 204 C142 190 152 180 148 164 C160 178 160 192 158 204 Z" fill="${core}"/>
 <path d="M244 204 C248 190 238 180 242 164 C230 178 230 192 232 204 Z" fill="${core}"/>
</g>
<g class="flick"><ellipse cx="151" cy="198" rx="24" ry="16" fill="${accent}" opacity=".8" filter="url(#${id('glow')})"/><ellipse cx="239" cy="198" rx="24" ry="16" fill="${accent}" opacity=".8" filter="url(#${id('glow')})"/></g>
<ellipse cx="151" cy="198" rx="7.5" ry="4.5" fill="${core}"/><ellipse cx="239" cy="198" rx="7.5" ry="4.5" fill="${core}"/>
</g>
</svg>`;
}

const FB = ['M173.9 260.8 L147.1 115.5 L125.4 61.5 L127.5 119.7 L162.1 263.2 Z', 'M173.4 259.4 L105.0 110.1 L68.1 57.1 L87.0 118.8 L162.6 264.6 Z', 'M172.6 258.1 L65.5 124.3 L15.0 79.7 L50.2 137.2 L163.4 265.9 Z', 'M171.5 257.1 L38.7 155.7 L-19.7 125.6 L27.0 171.9 L164.5 266.9 Z', 'M170.2 256.4 L28.9 195.0 L-30.4 181.8 L21.4 213.6 L165.8 267.6 Z', 'M168.8 256.1 L36.8 233.5 L-16.2 236.1 L34.0 253.3 L167.2 267.9 Z', 'M167.4 256.0 L59.5 263.3 L18.8 277.7 L61.6 283.2 L168.6 268.0 Z'];
const FF = ['M174.6 259.6 L143.4 159.2 L116.7 121.0 L120.8 167.4 L161.4 264.4 Z', 'M173.8 258.1 L111.4 156.6 L72.9 121.1 L91.5 170.1 L162.2 265.9 Z', 'M172.7 256.8 L84.5 170.6 L37.2 144.2 L68.4 188.5 L163.3 267.2 Z', 'M171.3 255.8 L69.8 196.2 L19.7 183.1 L58.5 217.4 L164.7 268.2 Z', 'M169.7 255.2 L69.0 225.0 L22.5 225.7 L63.2 248.2 L166.3 268.8 Z', 'M168.0 255.0 L81.2 250.0 L44.0 262.0 L81.2 274.0 L168.0 269.0 Z', 'M166.3 255.2 L99.9 266.6 L74.9 285.2 L105.7 289.9 L169.7 268.8 Z'];
const VEINS = 'M161.2 243.2 L122.9 138.0 M156.8 245.4 L84.3 138.0 M153.1 248.6 L52.9 158.4 M150.3 252.6 L37.5 192.6 M148.6 257.2 L39.9 230.1 M148.0 262.0 L58.9 262.0 M148.6 266.8 L86.0 282.4';
const wing = () => `<g class="rv-wing"><g class="flap-back"><g fill="url(#smFB)" stroke="#4A2418" stroke-width=".8">${FB.map(d => `<path d="${d}"/>`).join('')}</g></g><g class="flap"><g fill="url(#smFF)" stroke="#7A3A22" stroke-width="1">${FF.map(d => `<path d="${d}"/>`).join('')}</g><path d="${VEINS}" fill="none" stroke="#8C6A2B" opacity=".7" stroke-width=".8"/></g></g>`;

// The full guardian, for the summoning. Uses the animation classes in summoning CSS.
export function summoningFigure() {
  return `<svg viewBox="0 0 390 600" role="img" aria-label="Skull Face, a hooded guardian with a skull face, a broken gold halo and wings of blades, both hands on a greatsword" preserveAspectRatio="xMidYMid meet">
<style>
.rv-moon{animation:rvf 2.2s ease-out both,moon 7s ease-in-out 2.2s infinite}
.rv-body{animation:rvr 1.6s cubic-bezier(.2,.8,.2,1) .2s both}.rv-sword{animation:rvr 1.4s cubic-bezier(.2,.8,.2,1) 1s both}
.rv-sigil{animation:ign .9s ease-out .9s both}.rv-eyes{animation:ign 1s ease-out 1.3s both}.eyes-live{animation:flick 2.8s linear 2.4s infinite}
.rv-wing{transform-origin:168px 262px;animation:unf 1.4s cubic-bezier(.2,.9,.25,1) 1.7s both}
.flap{transform-origin:168px 262px;animation:flp 5.5s ease-in-out 3.1s infinite}.flap-back{transform-origin:168px 262px;animation:flp 5.5s ease-in-out 3.35s infinite}
.rv-halo{transform-origin:195px 150px;animation:hal 1.4s cubic-bezier(.2,.9,.2,1) 2.3s both}
.sp{transform-origin:195px 150px;animation:spin 42s linear infinite}.spr{transform-origin:195px 150px;animation:spin 26s linear infinite reverse}
.shock{transform-origin:195px 190px;animation:shk 1.3s ease-out 2.3s both}.shard{animation:shd 3.4s ease-in-out infinite}
.cloak{transform-origin:195px 272px;animation:sway 6.5s ease-in-out infinite}.br{animation:breathe 4.8s ease-in-out infinite}
.sjaw{animation:jaw .5s ease-in-out 4.1s 4}.gem{animation:pulse 2.6s ease-in-out infinite}
.rune{opacity:.12;animation:ron .45s ease-out both,rpl 2.4s ease-in-out infinite}.fog{animation:fog 14s ease-in-out infinite}
@keyframes rvf{from{opacity:0}}@keyframes rvr{from{opacity:0;transform:translateY(40px)}}
@keyframes ign{0%{opacity:0}30%{opacity:1}42%{opacity:.15}55%{opacity:1}68%{opacity:.5}100%{opacity:1}}
@keyframes unf{0%{opacity:0;transform:rotate(-38deg) scale(.2)}65%{opacity:1;transform:rotate(5deg) scale(1.04)}100%{opacity:1;transform:none}}
@keyframes flp{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}
@keyframes hal{0%{opacity:0;transform:scale(1.8)}60%{opacity:1;transform:scale(.96)}100%{opacity:1;transform:none}}
@keyframes shk{0%{opacity:.9;transform:scale(.2)}100%{opacity:0;transform:scale(2.6)}}
@keyframes moon{0%,100%{opacity:.82}50%{opacity:1}}@keyframes shd{0%,100%{transform:none}50%{transform:translate(4px,-5px)}}
@keyframes sway{0%,100%{transform:skewX(-1.2deg)}50%{transform:skewX(1.2deg)}}
@keyframes ron{from{opacity:.12}to{opacity:1}}@keyframes rpl{0%,100%{opacity:1}50%{opacity:.4}}
@keyframes fog{0%,100%{transform:translateX(-36px)}50%{transform:translateX(36px)}}
</style>
<defs>
<radialGradient id="smMoon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6A1E14" stop-opacity=".9"/><stop offset=".55" stop-color="#3A110C" stop-opacity=".6"/><stop offset="1" stop-color="#0A0807" stop-opacity="0"/></radialGradient>
<linearGradient id="smGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBEBB8"/><stop offset=".5" stop-color="#D4AF63"/><stop offset="1" stop-color="#8C6A2B"/></linearGradient>
<linearGradient id="smMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E443D"/><stop offset="1" stop-color="#16110F"/></linearGradient>
<linearGradient id="smCloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A201C"/><stop offset="1" stop-color="#070505"/></linearGradient>
<linearGradient id="smHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A2D27"/><stop offset="1" stop-color="#120D0B"/></linearGradient>
<radialGradient id="smHin" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#000"/><stop offset=".75" stop-color="#060404"/><stop offset="1" stop-color="#1E1612"/></radialGradient>
<linearGradient id="smHorn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2A221E"/><stop offset=".7" stop-color="#6E6255"/><stop offset="1" stop-color="#B7AA96"/></linearGradient>
<linearGradient id="smFB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1C1513"/><stop offset="1" stop-color="#0A0707"/></linearGradient>
<linearGradient id="smFF" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#33271F"/><stop offset="1" stop-color="#120D0B"/></linearGradient>
<linearGradient id="smBlade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ECE6DC"/><stop offset=".5" stop-color="#B3ADA4"/><stop offset="1" stop-color="#5E5852"/></linearGradient>
<linearGradient id="smBone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1EADC"/><stop offset=".6" stop-color="#D8CCB8"/><stop offset="1" stop-color="#8F806B"/></linearGradient>
<filter id="smGlow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="smFogF" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="16"/></filter>
</defs>
<g class="rv-moon"><circle cx="195" cy="190" r="170" fill="url(#smMoon)"/><circle cx="195" cy="190" r="132" fill="none" stroke="#7A2A1C" opacity=".35"/></g>
<g class="rv-halo"><g class="sp"><circle cx="195" cy="150" r="84" fill="none" stroke="url(#smGold)" stroke-width="5" stroke-dasharray="70 10 40 14 90 8 30 18 110 12 60 65.8"/><circle cx="195" cy="150" r="93" fill="none" stroke="#D4AF63" opacity=".6" stroke-dasharray="2 6"/>
<g class="shard"><path d="M262 102 L273 96 L268 111 Z" fill="#D4AF63"/><path d="M277 117 L288 114 L281 126 Z" fill="#D4AF63" opacity=".8"/><path d="M269 128 L276 123 L276 135 Z" fill="#E8C677" opacity=".7"/></g></g>
<g class="spr"><circle cx="195" cy="150" r="74" fill="none" stroke="#E5532F" opacity=".45" stroke-width="1.5" stroke-dasharray="3 6 22 6"/></g></g>
<circle class="shock" cx="195" cy="190" r="80" fill="none" stroke="#FBEBB8" stroke-width="2"/>
<g class="br">
${wing()}<g transform="translate(390 0) scale(-1 1)">${wing()}</g>
<g class="rv-body">
<g class="cloak"><path d="M150 272 C128 320 108 410 84 560 L118 548 L136 578 L164 552 L182 590 L195 562 L208 590 L226 552 L254 578 L272 548 L306 560 C282 410 262 320 240 272 Z" fill="url(#smCloak)" stroke="#3A1A12" stroke-width="1.5"/><path d="M176 300 C170 380 160 460 150 556 M214 300 C220 380 230 460 240 556 M195 300 L195 400" fill="none" stroke="#050404" opacity=".7" stroke-width="3"/></g>
<path d="M150 288 C148 312 160 336 178 350 L182 334 C170 322 162 308 160 292 Z" fill="#140F0D"/><path d="M240 288 C242 312 230 336 212 350 L208 334 C220 322 228 308 230 292 Z" fill="#140F0D"/>
<path d="M140 292 Q195 336 250 292" fill="none" stroke="#8C6A2B" stroke-width="3" stroke-dasharray="5 3"/>
<path d="M170 158 C152 146 134 126 132 96 C142 116 160 132 180 148 Z" fill="url(#smHorn)"/><path d="M220 158 C238 146 256 126 258 96 C248 116 230 132 210 148 Z" fill="url(#smHorn)"/>
<path d="M195 136 C234 144 254 178 256 214 C258 244 252 262 242 278 L148 278 C138 262 132 244 134 214 C136 178 156 144 195 136 Z" fill="url(#smHood)" stroke="#4A3A30"/>
<ellipse cx="195" cy="212" rx="44" ry="56" fill="url(#smHin)"/>
<g><path d="M152 268 C128 266 110 280 104 302 L122 298 L114 316 L136 304 L132 322 L156 300 L172 284 Z" fill="url(#smMetal)" stroke="#8C6A2B"/><path d="M118 284 L96 250 L130 276 Z M134 276 L122 242 L146 270 Z" fill="#2A221E" stroke="#8C6A2B"/></g>
<g transform="translate(390 0) scale(-1 1)"><path d="M152 268 C128 266 110 280 104 302 L122 298 L114 316 L136 304 L132 322 L156 300 L172 284 Z" fill="url(#smMetal)" stroke="#8C6A2B"/><path d="M118 284 L96 250 L130 276 Z M134 276 L122 242 L146 270 Z" fill="#2A221E" stroke="#8C6A2B"/></g>
<path d="M168 258 L222 258 L216 288 L195 302 L174 288 Z" fill="url(#smMetal)" stroke="#8C6A2B"/>
<g class="gem"><path d="M195 268 L202 278 L195 288 L188 278 Z" fill="#E5532F" filter="url(#smGlow)"/><path d="M195 270 L200 278 L195 286 L190 278 Z" fill="#F07A55"/></g>
<svg x="160" y="168" width="70" height="84" viewBox="0 0 200 240" overflow="visible">
<path d="M100 12 C150 12 184 46 184 96 C184 126 174 146 161 158 L159 184 C159 194 151 200 143 200 L57 200 C49 200 41 194 41 184 L39 158 C26 146 16 126 16 96 C16 46 50 12 100 12 Z" fill="url(#smBone)"/>
<path d="M44 150 C52 168 60 176 72 180 L62 156 Z M156 150 C148 168 140 176 128 180 L138 156 Z" fill="#2A1F1A" opacity=".55"/>
<path d="M152 36 L142 52 L148 64" fill="none" stroke="#1A1412" stroke-width="3"/>
<path d="M40 100 L92 118 L86 146 L52 142 Z" fill="#050404"/><path d="M160 100 L108 118 L114 146 L148 142 Z" fill="#050404"/>
<g class="rv-sigil"><g fill="none" stroke="#F07A55" filter="url(#smGlow)" stroke-width="6"><circle cx="100" cy="44" r="9"/><circle cx="100" cy="67" r="11"/></g><g fill="none" stroke="#FFD2BC" stroke-width="2.5"><circle cx="100" cy="44" r="9"/><circle cx="100" cy="67" r="11"/><path d="M72 56 L84 56 M116 56 L128 56"/></g></g>
<g class="rv-eyes"><g class="eyes-live"><ellipse cx="68" cy="128" rx="20" ry="14" fill="#E5532F" filter="url(#smGlow)"/><ellipse cx="132" cy="128" rx="20" ry="14" fill="#E5532F" filter="url(#smGlow)"/>
<path class="flame" d="M60 126 C52 104 70 94 62 70 C80 90 84 106 78 126 Z" fill="#E5532F" opacity=".85" filter="url(#smGlow)"/><path class="flame" d="M122 126 C114 104 132 94 124 70 C142 90 146 106 140 126 Z" fill="#E5532F" opacity=".85" filter="url(#smGlow)" style="animation-delay:-.4s"/>
<ellipse cx="68" cy="128" rx="10" ry="6" fill="#F07A55"/><ellipse cx="132" cy="128" rx="10" ry="6" fill="#F07A55"/><ellipse cx="68" cy="128" rx="4" ry="2.5" fill="#FFE2D2"/><ellipse cx="132" cy="128" rx="4" ry="2.5" fill="#FFE2D2"/></g></g>
<path d="M100 150 L91 172 L109 172 Z" fill="#050404"/>
<g class="sjaw"><path d="M64 200 L136 200 L132 226 Q100 238 68 226 Z" fill="url(#smBone)"/><path d="M62 200 H138" stroke="#050404" stroke-width="4"/><path d="M78 200 V230 M92 200 V233 M108 200 V233 M122 200 V230" stroke="#050404" stroke-width="3"/></g>
<path d="M80 198 L85 216 L90 198 Z M110 198 L115 216 L120 198 Z" fill="#EFE7D8" stroke="#050404" stroke-width="1.5"/>
<path d="M48 84 L80 162" stroke="#E5532F" filter="url(#smGlow)" stroke-width="9" stroke-linecap="round"/><path d="M48 84 L80 162" stroke="#F07A55" stroke-width="5" stroke-linecap="round"/>
</svg></g>
<g class="rv-sword">
<ellipse cx="195" cy="588" rx="64" ry="7" fill="#E5532F" opacity=".55" filter="url(#smGlow)"/>
<path d="M187 368 L203 368 L201 560 L195 586 L189 560 Z" fill="url(#smBlade)" stroke="#2A2420"/><path d="M195 374 L195 556" stroke="#3A3430" stroke-width="2"/>
<g fill="none" stroke="#F07A55" stroke-width="2" stroke-linecap="round">${[[545, 'M191 545 L199 551 M199 545 L191 551'], [510, 'M195 510 L195 520 M191 514 L199 514'], [480, 'M191 480 L195 486 L199 480 M195 486 L195 491'], [446, 'M191 446 L199 452 M199 446 L191 452'], [412, 'M195 412 L195 422 M191 418 L199 418'], [382, 'M191 382 L195 388 L199 382 M195 388 L195 393']].map(([, d], i) => `<path class="rune" d="${d}" style="animation-delay:${(2.6 + i * .12).toFixed(2)}s,${(3.6 + i * .12).toFixed(2)}s"/>`).join('')}</g>
<path d="M146 362 C160 354 178 356 195 358 C212 356 230 354 244 362 L240 369 C226 364 210 366 195 369 C180 366 164 364 150 369 Z" fill="url(#smGold)" stroke="#5A4420"/>
<path d="M195 354 L201 363 L195 372 L189 363 Z" fill="#E5532F"/><rect x="190" y="324" width="10" height="32" fill="#2A1A14"/>
<circle cx="195" cy="318" r="7.5" fill="url(#smGold)" stroke="#5A4420"/><circle cx="195" cy="318" r="3" fill="#F07A55"/>
<path d="M176 326 C169 331 169 348 178 355 L195 357 L195 325 Z" fill="url(#smMetal)" stroke="#8C6A2B"/><path d="M214 326 C221 331 221 348 212 355 L195 357 L195 325 Z" fill="url(#smMetal)" stroke="#8C6A2B"/>
</g></g>
<g class="fog" opacity=".6"><ellipse cx="90" cy="586" rx="110" ry="18" fill="#3A2E29" filter="url(#smFogF)"/><ellipse cx="300" cy="592" rx="120" ry="16" fill="#3A2E29" filter="url(#smFogF)"/></g>
</svg>`;
}

// Turntable for War Hymns.
export function deck(accent) {
  const gold = accent === '#D4AF63';
  return `<svg viewBox="0 0 390 300" aria-hidden="true">
<defs>
<radialGradient id="dkGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${accent}" stop-opacity=".35"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
<radialGradient id="dkVinyl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1A1412"/><stop offset=".8" stop-color="#0C0908"/><stop offset="1" stop-color="#050404"/></radialGradient>
<radialGradient id="dkLabel" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${gold ? '#FBEBB8' : '#FFB592'}"/><stop offset=".6" stop-color="${accent}"/><stop offset="1" stop-color="${gold ? '#7A5A22' : '#8E2A14'}"/></radialGradient>
<linearGradient id="dkShine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="dkArm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBEBB8"/><stop offset="1" stop-color="#8C6A2B"/></linearGradient>
<filter id="dkBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
</defs>
<circle class="pulse" cx="180" cy="150" r="150" fill="url(#dkGlow)"/>
<g class="record"><circle cx="180" cy="150" r="122" fill="url(#dkVinyl)" stroke="#2A2320"/>
<g fill="none" stroke="#211A17">${[52, 58, 64, 70, 76, 82, 88, 94, 100, 106, 112, 117].map(r => `<circle cx="180" cy="150" r="${r}"/>`).join('')}</g>
<circle cx="180" cy="150" r="91" fill="none" stroke="#050404" stroke-width="3"/><circle cx="180" cy="150" r="44" fill="url(#dkLabel)"/>
<circle cx="180" cy="150" r="38" fill="none" stroke="#1A0D08" opacity=".4" stroke-dasharray="2 4"/>
<circle cx="180" cy="141" r="8" fill="none" stroke="#1A0D08" stroke-width="3.5"/><circle cx="180" cy="159.5" r="10.5" fill="none" stroke="#1A0D08" stroke-width="3.5"/>
<path d="M150 150 L158 150 M202 150 L210 150" stroke="#1A0D08" stroke-width="2.5"/></g>
<path d="M180 150 L118 46 A122 122 0 0 1 214 33 Z" fill="url(#dkShine)" opacity=".14"/><path d="M180 150 L242 254 A122 122 0 0 1 146 267 Z" fill="url(#dkShine)" opacity=".06"/>
<g class="arm" data-arm><g class="wob"><circle cx="340" cy="48" r="16" fill="#1A1412" stroke="#8C6A2B" stroke-width="1.5"/><circle cx="340" cy="48" r="7" fill="url(#dkArm)"/>
<path d="M340 48 L320 186 L286 210" fill="none" stroke="url(#dkArm)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M296 200 L278 214 L284 222 L302 208 Z" fill="#2A221E" stroke="#D4AF63"/><circle cx="280" cy="218" r="5" fill="${accent}" filter="url(#dkBlur)"/></g></g>
</svg>`;
}
