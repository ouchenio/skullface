// Skull Face — animated glyphs for the Ascension scrolls. Pure SVG (SMIL), run offline, 200×140.
const E = '#E5532F', G = '#D4AF63', BN = '#EDE6DA', DIM = '#3A2A22';
const R = 'repeatCount="indefinite"';
let n = 0;

const G_ = {
  flame: id => `<defs><radialGradient id="fl${id}" cx="50%" cy="75%" r="70%"><stop offset="0" stop-color="#FFE2A8"/><stop offset=".45" stop-color="${E}"/><stop offset="1" stop-color="#5A1A0C"/></radialGradient></defs>
    <ellipse cx="100" cy="126" rx="40" ry="5" fill="#000" opacity=".5"/>
    <path fill="url(#fl${id})"><animate attributeName="d" dur="1.4s" ${R} values="M100 18C118 50 134 62 132 90C130 112 116 124 100 124C84 124 70 112 68 90C66 62 86 52 100 18Z;M102 24C124 52 136 66 130 92C126 114 114 124 100 124C86 124 72 114 70 92C68 64 82 50 102 24Z;M98 16C114 48 132 60 132 90C132 112 116 124 100 124C84 124 68 112 68 90C68 60 88 50 98 16Z;M100 18C118 50 134 62 132 90C130 112 116 124 100 124C84 124 70 112 68 90C66 62 86 52 100 18Z"/></path>
    <path fill="#FFE9C0" opacity=".9"><animate attributeName="d" dur="1.1s" ${R} values="M100 64C108 80 114 88 112 102C110 114 106 120 100 120C94 120 90 114 88 102C86 88 94 80 100 64Z;M101 70C110 84 114 92 112 104C110 114 106 120 100 120C94 120 90 114 89 104C88 92 94 82 101 70Z;M100 64C108 80 114 88 112 102C110 114 106 120 100 120C94 120 90 114 88 102C86 88 94 80 100 64Z"/></path>
    ${[0, .5, .9, 1.3].map((d, i) => `<circle r="2" fill="${G}" cx="${86 + i * 9}"><animate attributeName="cy" from="110" to="8" dur="1.8s" begin="${d}s" ${R}/><animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${d}s" ${R}/></circle>`).join('')}`,

  wave: id => `<defs><clipPath id="wc${id}"><rect x="0" y="0" width="200" height="140"/></clipPath></defs>
    <g clip-path="url(#wc${id})"><path d="M-200 112 C-160 112 -140 40 -100 40 S-40 112 0 112 C40 112 60 40 100 40 S160 112 200 112 C240 112 260 40 300 40 S360 112 400 112 V140 H-200Z" fill="${E}" opacity=".22" stroke="${E}" stroke-width="2"><animateTransform attributeName="transform" type="translate" from="0 0" to="200 0" dur="5s" ${R}/></path></g>
    <line x1="0" y1="116" x2="200" y2="116" stroke="${G}" stroke-width="1" stroke-dasharray="3 5" opacity=".6"/>
    <g transform="translate(150 70)"><circle cx="0" cy="-12" r="7" fill="${BN}"/><path d="M0 -4V26M0 4l-10 10M0 4l10 10M0 26l-8 18M0 26l8 18" stroke="${BN}" stroke-width="3.5" stroke-linecap="round"/></g>
    <text x="40" y="28" fill="${G}" font-family="Anton,Impact,sans-serif" font-size="13" letter-spacing="2" opacity=".8">IT PASSES<animate attributeName="opacity" values=".2;.9;.2" dur="5s" ${R}/></text>`,

  identity: id => `<g opacity=".35"><circle cx="70" cy="50" r="10" fill="${DIM}"/><path d="M70 60v34M70 70l-12 14M70 70l12 14M70 94l-10 26M70 94l10 26" stroke="${DIM}" stroke-width="5" stroke-linecap="round"/><animate attributeName="opacity" values=".5;.12;.5" dur="4s" ${R}/></g>
    <g><circle cx="128" cy="44" r="12" fill="${BN}"/><circle cx="132" cy="43" r="2.4" fill="${E}"/><path d="M128 56v38M128 66l-16 6M128 66l16-12M128 94l-12 26M128 94l12 26" stroke="${BN}" stroke-width="6" stroke-linecap="round"/>
      <animateTransform attributeName="transform" type="scale" values="1 1;1.04 1.04;1 1" dur="4s" ${R} additive="sum"/></g>
    <path d="M90 84 l14 0 m-5 -5 l5 5 -5 5" stroke="${G}" stroke-width="2" fill="none"><animate attributeName="opacity" values="0;1;0" dur="2s" ${R}/></path>
    <text x="100" y="134" text-anchor="middle" fill="${G}" font-family="Cinzel,serif" font-weight="700" font-size="12" letter-spacing="3">I AM</text>`,

  stairs: id => `${[0, 1, 2, 3, 4].map(i => `<rect x="${20 + i * 34}" y="${110 - i * 20}" width="34" height="${20 + i * 20}" fill="${DIM}" stroke="#5A4034"><animate attributeName="fill" values="${DIM};${i === 4 ? G : E};${DIM}" keyTimes="0;.${2 + i};1" dur="5s" begin="${i * 0}s" ${R}/></rect>`).join('')}
    <circle r="7" fill="${BN}"><animateMotion dur="5s" ${R} path="M37 104 L37 104 L71 84 L105 64 L139 44 L173 24" keyPoints="0;0;.25;.5;.75;1" keyTimes="0;.1;.3;.5;.7;1" calcMode="linear"/></circle>`,

  focus: id => `${[56, 40, 24].map((r, i) => `<circle cx="100" cy="70" r="${r}" fill="none" stroke="${i === 2 ? E : DIM}" stroke-width="${i === 2 ? 2.5 : 1.5}"><animate attributeName="r" values="${r};${r * .86};${r}" dur="3s" ${R}/></circle>`).join('')}
    ${[[20, 20], [180, 26], [30, 120], [170, 118], [100, 8], [10, 70], [190, 74]].map(([x, y], i) => `<circle r="3" fill="${G}"><animate attributeName="cx" values="${x};100;${x}" keyTimes="0;.6;1" dur="3s" begin="${i * .2}s" ${R}/><animate attributeName="cy" values="${y};70;${y}" keyTimes="0;.6;1" dur="3s" begin="${i * .2}s" ${R}/><animate attributeName="opacity" values="1;0;0" keyTimes="0;.62;1" dur="3s" begin="${i * .2}s" ${R}/></circle>`).join('')}
    <circle cx="100" cy="70" r="6" fill="${E}"><animate attributeName="r" values="5;8;5" dur="1.5s" ${R}/></circle>`,

  shield: id => `<path d="M100 22 L138 34 V68 C138 96 120 114 100 122 C80 114 62 96 62 68 V34Z" fill="#1E1614" stroke="${G}" stroke-width="3"/>
    <path d="M100 40 L120 48 V68 C120 86 110 98 100 104 C90 98 80 86 80 68 V48Z" fill="none" stroke="${E}" stroke-width="2"><animate attributeName="opacity" values=".4;1;.4" dur="1.5s" ${R}/></path>
    ${[0, .5, 1].map((d, i) => `<g><path d="M0 0 h-26 M0 0 l-7 -5 M0 0 l-7 5" stroke="${BN}" stroke-width="2.4" fill="none" stroke-linecap="round"/><animateTransform attributeName="transform" type="translate" values="-30 ${48 + i * 22};58 ${48 + i * 22};52 ${110 + i * 8}" keyTimes="0;.45;1" dur="1.5s" begin="${d}s" ${R}/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.6;1" dur="1.5s" begin="${d}s" ${R}/></g>`).join('')}`,

  control: id => `<circle cx="100" cy="70" r="58" fill="none" stroke="${DIM}" stroke-width="2" stroke-dasharray="4 8"><animateTransform attributeName="transform" type="rotate" from="0 100 70" to="360 100 70" dur="20s" ${R}/></circle>
    ${['WEATHER', 'OTHERS', 'THE PAST', 'LUCK'].map((t, i) => `<text x="${[100, 170, 100, 30][i]}" y="${[10, 74, 136, 74][i]}" text-anchor="middle" fill="#6B5A50" font-family="Barlow Condensed,sans-serif" font-size="10" letter-spacing="1.5">${t}<animate attributeName="opacity" values=".3;.8;.3" dur="4s" begin="${i}s" ${R}/></text>`).join('')}
    <circle cx="100" cy="70" r="30" fill="#2A1A12" stroke="${G}" stroke-width="2.5"><animate attributeName="r" values="28;32;28" dur="3s" ${R}/></circle>
    <text x="100" y="66" text-anchor="middle" fill="${G}" font-family="Anton,Impact,sans-serif" font-size="11" letter-spacing="1">EFFORT</text><text x="100" y="80" text-anchor="middle" fill="${E}" font-family="Anton,Impact,sans-serif" font-size="11" letter-spacing="1">ANSWER</text>`,

  breath: id => `<rect x="60" y="30" width="80" height="80" fill="none" stroke="${DIM}" stroke-width="2"/>
    <circle cx="100" cy="70" r="20" fill="${E}" opacity=".18"><animate attributeName="r" values="16;34;34;16;16" keyTimes="0;.25;.5;.75;1" dur="16s" ${R}/></circle>
    <circle r="6" fill="${G}"><animateMotion dur="16s" ${R} path="M60 110 V30 H140 V110 H60"/></circle>
    <text x="100" y="74" text-anchor="middle" fill="${BN}" font-family="Anton,Impact,sans-serif" font-size="12" letter-spacing="2"><tspan>IN<animate attributeName="opacity" values="1;0;0;0;1" keyTimes="0;.25;.5;.75;1" calcMode="discrete" dur="16s" ${R}/></tspan></text>
    <text x="100" y="74" text-anchor="middle" fill="${BN}" font-family="Anton,Impact,sans-serif" font-size="12" letter-spacing="2" opacity="0">HOLD<animate attributeName="opacity" values="0;1;0;1;0" keyTimes="0;.25;.5;.75;1" calcMode="discrete" dur="16s" ${R}/></text>
    <text x="100" y="74" text-anchor="middle" fill="${BN}" font-family="Anton,Impact,sans-serif" font-size="12" letter-spacing="2" opacity="0">OUT<animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.25;.5;.75;1" calcMode="discrete" dur="16s" ${R}/></text>`,

  hourglass: id => `<path d="M70 14 H130 M70 126 H130" stroke="${G}" stroke-width="4" stroke-linecap="round"/>
    <path d="M74 16 C74 48 96 58 96 70 C96 82 74 92 74 124 H126 C126 92 104 82 104 70 C104 58 126 48 126 16Z" fill="none" stroke="${BN}" stroke-width="2" opacity=".7"/>
    <path fill="${E}"><animate attributeName="d" dur="6s" ${R} values="M78 22 H122 C120 44 104 56 100 64 C96 56 80 44 78 22Z;M92 52 H108 C106 58 102 62 100 66 C98 62 94 58 92 52Z;M78 22 H122 C120 44 104 56 100 64 C96 56 80 44 78 22Z" keyTimes="0;.95;1"/></path>
    <line x1="100" y1="66" x2="100" y2="120" stroke="${E}" stroke-width="2" stroke-dasharray="2 4"><animate attributeName="stroke-dashoffset" from="0" to="-12" dur=".4s" ${R}/></line>
    <path fill="${E}"><animate attributeName="d" dur="6s" ${R} values="M96 122 Q100 120 104 122Z;M78 122 Q100 88 122 122Z;M96 122 Q100 120 104 122Z" keyTimes="0;.95;1"/></path>`,

  anvil: id => `<path d="M50 96 H150 L140 106 H118 L124 126 H76 L82 106 H60Z M46 86 H156 V96 H46Z" fill="#2A2220" stroke="#5A4A40"/>
    <rect x="80" y="78" width="42" height="8" fill="${E}"><animate attributeName="fill" values="${E};#FFB070;${E}" dur="1.2s" ${R}/></rect>
    <g><rect x="118" y="18" width="10" height="56" rx="3" fill="#6B5040"/><rect x="104" y="12" width="40" height="16" rx="2" fill="${BN}"/>
      <animateTransform attributeName="transform" type="rotate" values="-38 123 72;10 123 72;-38 123 72" keyTimes="0;.18;1" dur="1.2s" ${R}/></g>
    ${[-50, -20, 20, 50, -80].map((a, i) => `<circle r="2" fill="${G}" cx="100" cy="76"><animate attributeName="cx" values="100;${100 + a}" dur="1.2s" ${R}/><animate attributeName="cy" values="76;${40 + i * 6}" dur="1.2s" ${R}/><animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.17;.25;1" dur="1.2s" ${R}/></circle>`).join('')}`,

  compound: id => `<path d="M24 120 H184 M24 120 V14" stroke="${DIM}" stroke-width="2"/>
    <path d="M24 118 C80 116 120 108 146 82 S176 30 184 14" fill="none" stroke="${G}" stroke-width="3" stroke-dasharray="230" stroke-dashoffset="230"><animate attributeName="stroke-dashoffset" values="230;0;0" keyTimes="0;.7;1" dur="4.5s" ${R}/></path>
    <path d="M24 118 L184 112" stroke="${E}" stroke-width="1.5" stroke-dasharray="3 4" opacity=".6"/>
    <text x="150" y="32" fill="${G}" font-family="Anton,Impact,sans-serif" font-size="14">+1%<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.6;.75;1" dur="4.5s" ${R}/></text>
    <text x="120" y="132" fill="${E}" font-family="Barlow Condensed,sans-serif" font-size="10" letter-spacing="1">ONE DAY</text>`,

  moon: id => `<defs><radialGradient id="mg${id}"><stop offset="0" stop-color="${G}" stop-opacity=".4"/><stop offset="1" stop-color="${G}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="100" cy="66" r="56" fill="url(#mg${id})"><animate attributeName="r" values="50;60;50" dur="5s" ${R}/></circle>
    <path d="M112 30 A38 38 0 1 0 128 96 A30 30 0 1 1 112 30Z" fill="${BN}"/>
    ${[[30, 26], [170, 30], [160, 110], [40, 104], [150, 64], [60, 60]].map(([x, y], i) => `<path d="M${x} ${y - 4}L${x + 1} ${y - 1}L${x + 4} ${y}L${x + 1} ${y + 1}L${x} ${y + 4}L${x - 1} ${y + 1}L${x - 4} ${y}L${x - 1} ${y - 1}Z" fill="${G}"><animate attributeName="opacity" values=".1;1;.1" dur="${2 + i * .4}s" ${R}/></path>`).join('')}`,

  tree: id => `<path d="M100 128 V60 M100 92 L76 70 M100 80 L126 58 M100 64 L88 44" stroke="#8C6A50" stroke-width="5" stroke-linecap="round" stroke-dasharray="120" stroke-dashoffset="120"><animate attributeName="stroke-dashoffset" values="120;0;0;120" keyTimes="0;.35;.9;1" dur="6s" ${R}/></path>
    ${[[76, 64, 14], [128, 52, 16], [88, 40, 12], [104, 30, 14], [114, 70, 10], [70, 80, 9]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="0" fill="${i % 2 ? G : E}" opacity=".85"><animate attributeName="r" values="0;0;${r};${r};0" keyTimes="0;${(.35 + i * .06).toFixed(2)};${(.45 + i * .06).toFixed(2)};.9;1" dur="6s" ${R}/></circle>`).join('')}
    <ellipse cx="100" cy="130" rx="40" ry="4" fill="#2A1A12"/>`,

  blocks: id => `<rect x="20" y="40" width="70" height="80" fill="#3A2A22" stroke="${E}" stroke-width="2"><animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.35;.5;.9;1" dur="4s" ${R}/></rect>
    <g><rect x="20" y="40" width="34" height="80" fill="#3A2A22" stroke="${E}" stroke-width="2"/><animateTransform attributeName="transform" type="translate" values="0 0;0 0;-14 40" keyTimes="0;.35;.7" dur="4s" ${R}/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.34;.36;.7;1" dur="4s" ${R}/></g>
    <g><rect x="56" y="40" width="34" height="80" fill="#3A2A22" stroke="${E}" stroke-width="2"/><animateTransform attributeName="transform" type="translate" values="0 0;0 0;14 40" keyTimes="0;.35;.7" dur="4s" ${R}/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.34;.36;.7;1" dur="4s" ${R}/></g>
    <rect x="104" y="76" width="40" height="44" fill="#2A2220" stroke="#5A4A40"/><rect x="154" y="98" width="26" height="22" fill="#2A2220" stroke="#5A4A40"/>
    <line x1="10" y1="20" x2="100" y2="130" stroke="#FFF2DC" stroke-width="3"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.3;.34;.4;1" dur="4s" ${R}/></line>
    <text x="55" y="32" text-anchor="middle" fill="${G}" font-family="Anton,Impact,sans-serif" font-size="11" letter-spacing="2">HARDEST</text>`,

  timer2: id => `<circle cx="100" cy="68" r="44" fill="none" stroke="${DIM}" stroke-width="8"/>
    <circle cx="100" cy="68" r="44" fill="none" stroke="${E}" stroke-width="8" stroke-linecap="round" transform="rotate(-90 100 68)" stroke-dasharray="0 277"><animate attributeName="stroke-dasharray" values="0 277;277 277;277 277" keyTimes="0;.7;1" dur="4s" ${R}/></circle>
    <text x="100" y="76" text-anchor="middle" fill="${BN}" font-family="Anton,Impact,sans-serif" font-size="24">2:00<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.68;.72;1" dur="4s" ${R}/></text>
    <text x="100" y="76" text-anchor="middle" fill="${G}" font-family="Anton,Impact,sans-serif" font-size="20" letter-spacing="2" opacity="0">GO<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;.7;.74;1" dur="4s" ${R}/></text>
    <text x="100" y="134" text-anchor="middle" fill="#8A7A70" font-family="Barlow Condensed,sans-serif" font-size="11" letter-spacing="2">JUST START</text>`,

  sword: id => `<defs><linearGradient id="sw${id}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="swc${id}"><path d="M30 76 L160 62 L178 70 L160 78 Z"/></clipPath></defs>
    <path d="M30 76 L160 62 L178 70 L160 78 Z" fill="#B8B0A4"/><path d="M30 76 L178 70" stroke="#6B6258" stroke-width="1"/>
    <rect x="14" y="58" width="8" height="34" fill="${G}"/><rect x="-8" y="70" width="24" height="10" rx="3" fill="#5A3A2A"/>
    <g clip-path="url(#swc${id})"><rect x="0" y="50" width="40" height="40" fill="url(#sw${id})"><animate attributeName="x" values="10;190" dur="2.2s" ${R}/></rect></g>
    <g><path d="M70 96 h60 v10 h-60z" fill="#3A3230" stroke="#5A4A40"/><animateTransform attributeName="transform" type="translate" values="-20 0;20 0;-20 0" dur="1.1s" ${R}/></g>
    ${[0, .3, .6].map(d => `<circle r="1.6" fill="${G}" cx="100" cy="90"><animate attributeName="cy" values="90;120" dur=".9s" begin="${d}s" ${R}/><animate attributeName="opacity" values="1;0" dur=".9s" begin="${d}s" ${R}/></circle>`).join('')}`,

  coins: id => `${[0, 1, 2, 3, 4, 5].map(i => `<g><ellipse cx="100" cy="0" rx="30" ry="8" fill="${G}" stroke="#8C6A2A"/><rect x="70" y="0" width="60" height="7" fill="#B8913E"/><ellipse cx="100" cy="0" rx="30" ry="8" fill="${G}" stroke="#8C6A2A" transform="translate(0 -1)"/><animateTransform attributeName="transform" type="translate" values="0 -20;0 -20;0 ${120 - i * 12};0 ${120 - i * 12}" keyTimes="0;${(i * .12).toFixed(2)};${(i * .12 + .1).toFixed(2)};1" dur="6s" ${R}/><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${(i * .12).toFixed(2)};${(i * .12 + .02).toFixed(2)};.94;1" dur="6s" ${R}/></g>`).join('')}
    <text x="100" y="22" text-anchor="middle" fill="${E}" font-family="Anton,Impact,sans-serif" font-size="13" letter-spacing="2">PAY YOURSELF FIRST</text>`,

  chain: id => `${[0, 1, 3, 4].map(i => `<ellipse cx="${36 + i * 32}" cy="70" rx="20" ry="12" fill="none" stroke="#7A6A5E" stroke-width="6"/>`).join('')}
    <g><path d="M100 58 A20 12 0 0 0 80 70 A20 12 0 0 0 96 81.6" fill="none" stroke="${E}" stroke-width="6"/><animateTransform attributeName="transform" type="rotate" values="0 90 70;0 90 70;-24 90 70;0 90 70" keyTimes="0;.4;.6;1" dur="3s" ${R}/></g>
    <g><path d="M104 58.4 A20 12 0 0 1 120 70 A20 12 0 0 1 100 82" fill="none" stroke="${E}" stroke-width="6"/><animateTransform attributeName="transform" type="rotate" values="0 110 70;0 110 70;24 110 70;0 110 70" keyTimes="0;.4;.6;1" dur="3s" ${R}/></g>
    <text x="100" y="118" text-anchor="middle" fill="${G}" font-family="Anton,Impact,sans-serif" font-size="12" letter-spacing="2">NEVER MISS TWICE</text>`,

  ripple: id => `${[0, 1, 2].map(i => `<ellipse cx="100" cy="92" rx="0" ry="0" fill="none" stroke="${G}" stroke-width="1.6"><animate attributeName="rx" values="0;90" dur="4.5s" begin="${i * 1.5}s" ${R}/><animate attributeName="ry" values="0;22" dur="4.5s" begin="${i * 1.5}s" ${R}/><animate attributeName="opacity" values="1;0" dur="4.5s" begin="${i * 1.5}s" ${R}/></ellipse>`).join('')}
    <circle cx="100" r="4" fill="${BN}"><animate attributeName="cy" values="10;92;92" keyTimes="0;.33;1" dur="4.5s" ${R}/><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.32;.34;1" dur="4.5s" ${R}/></circle>
    <line x1="10" y1="92" x2="190" y2="92" stroke="${DIM}" stroke-width="1"/>`,

  compass: id => `<circle cx="100" cy="70" r="52" fill="#15100E" stroke="${G}" stroke-width="2.5"/>
    ${[0, 90, 180, 270].map(a => `<line x1="100" y1="22" x2="100" y2="30" stroke="${G}" stroke-width="2" transform="rotate(${a} 100 70)"/>`).join('')}
    <text x="100" y="16" text-anchor="middle" fill="${E}" font-family="Anton,Impact,sans-serif" font-size="12">WHY</text>
    <g><path d="M100 28 L108 70 L100 112 L92 70Z" fill="${BN}"/><path d="M100 28 L108 70 L92 70Z" fill="${E}"/><circle cx="100" cy="70" r="4" fill="${G}"/>
      <animateTransform attributeName="transform" type="rotate" values="0 100 70;80 100 70;-50 100 70;20 100 70;-8 100 70;0 100 70;0 100 70" keyTimes="0;.15;.3;.45;.58;.7;1" dur="5s" ${R}/></g>`,

  people: id => `${[[100, 20], [152, 46], [152, 100], [100, 124], [48, 100], [48, 46]].map(([x, y], i) => { const good = i % 3 !== 2; return `<line x1="100" y1="72" x2="${x}" y2="${y}" stroke="${good ? G : '#4A3E3A'}" stroke-width="1.6"><animate attributeName="opacity" values="${good ? '.4;1;.4' : '1;1;0;0;1'}" ${good ? '' : 'keyTimes="0;.3;.5;.9;1"'} dur="4s" begin="${good ? i * .5 : 0}s" ${R}/></line><circle cx="${x}" cy="${y}" r="9" fill="${good ? G : '#3A3030'}"><animate attributeName="opacity" values="${good ? '1;1' : '1;1;.15;.15;1'}" ${good ? '' : 'keyTimes="0;.3;.5;.9;1"'} dur="4s" ${R}/></circle>`; }).join('')}
    <circle cx="100" cy="72" r="13" fill="${E}"/><circle cx="100" cy="72" r="13" fill="none" stroke="${E}"><animate attributeName="r" values="13;26" dur="2s" ${R}/><animate attributeName="opacity" values="1;0" dur="2s" ${R}/></circle>`,

  skull: id => `<path d="M100 20 C70 20 54 42 56 66 C57 80 64 86 66 94 L68 108 H82 L84 116 H116 L118 108 H132 L134 94 C136 86 143 80 144 66 C146 42 130 20 100 20Z" fill="${BN}"/>
    <path d="M78 60 Q88 54 94 64 Q90 76 80 74 Q74 68 78 60Z M122 60 Q112 54 106 64 Q110 76 120 74 Q126 68 122 60Z" fill="#120C0A"/>
    <circle cx="86" cy="66" r="4" fill="${E}"><animate attributeName="r" values="3;5;3" dur="2s" ${R}/></circle><circle cx="114" cy="66" r="4" fill="${E}"><animate attributeName="r" values="3;5;3" dur="2s" ${R}/></circle>
    <path d="M100 76 L95 90 H105Z" fill="#120C0A"/><path d="M84 104 V114 M92 104 V116 M100 104 V116 M108 104 V116 M116 104 V114" stroke="#120C0A" stroke-width="2"/>
    <text x="100" y="134" text-anchor="middle" fill="${G}" font-family="Cinzel,serif" font-weight="700" font-size="10" letter-spacing="3">MEMENTO MORI</text>`
};

export const glyph = (name, cls = '') => `<svg viewBox="0 0 200 140" class="glyph ${cls}" aria-hidden="true">${(G_[name] || G_.flame)('g' + (n++))}</svg>`;
export const GLYPHS = Object.keys(G_);
