const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '..', 'public', 'images');
fs.mkdirSync(outDir, { recursive: true });

// High-craft studio electric scooter SVG generator with distinct colorways & angles
function makeScooterSVG({
  width = 1200,
  height = 800,
  bodyLight = '#E4EAE7',
  bodyMid = '#B2BEB8',
  bodyDark = '#6B7771',
  accent = '#C7F000',
  seatColor = '#171C1B',
  bgStart = '#061B17',
  bgEnd = '#134238',
  isLightBg = false,
  angle = '34',
  withMist = true,
  pedestal = true,
  label = ''
}) {
  const mist = withMist
    ? `<path d="M-80 ${height * 0.72} C ${width * 0.22} ${height * 0.35}, ${width * 0.45} ${height * 0.92}, ${width * 0.75} ${height * 0.4} S ${width * 1.1} ${height * 0.2}, ${width + 120} ${height * 0.55}" fill="none" stroke="${isLightBg ? '#C8D3CC' : '#7BC4B1'}" stroke-opacity="${isLightBg ? '0.28' : '0.16'}" stroke-width="95" filter="url(#blurLg)"/>
       <path d="M-40 ${height * 0.85} C ${width * 0.3} ${height * 0.58}, ${width * 0.65} ${height * 0.22}, ${width + 80} ${height * 0.68}" fill="none" stroke="${accent}" stroke-opacity="${isLightBg ? '0.06' : '0.12'}" stroke-width="50" filter="url(#blurLg)"/>`
    : '';

  const stone = pedestal
    ? `<g transform="translate(${width * 0.5}, ${height * 0.81})">
         <ellipse cx="0" cy="48" rx="${width * 0.31}" ry="42" fill="#000000" fill-opacity="${isLightBg ? '0.16' : '0.52'}" filter="url(#blurMd)"/>
         <path d="M-${width * 0.27} 10 L-${width * 0.24} -18 L${width * 0.24} -18 L${width * 0.28} 12 L${width * 0.22} 50 L-${width * 0.23} 52 Z" fill="url(#stoneGrad)"/>
         <ellipse cx="0" cy="-18" rx="${width * 0.255}" ry="24" fill="${isLightBg ? '#D7D2C6' : '#3C4744'}"/>
         <ellipse cx="0" cy="-18" rx="${width * 0.22}" ry="18" fill="${isLightBg ? '#E6E1D6' : '#2E3835'}" opacity="0.7"/>
       </g>`
    : '';

  const tx = angle === 'hero' ? width * 0.66 : width * 0.5;
  const ty = angle === 'hero' ? height * 0.52 : height * 0.50;
  const scale = angle === 'hero' ? 1.15 : 1.05;
  const flip = angle === 'rear' ? -1 : 1;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <radialGradient id="bg" cx="${angle === 'hero' ? '72%' : '52%'}" cy="38%" r="72%">
      <stop offset="0%" stop-color="${bgEnd}"/>
      <stop offset="100%" stop-color="${bgStart}"/>
    </radialGradient>
    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${bodyLight}"/>
      <stop offset="48%" stop-color="${bodyMid}"/>
      <stop offset="100%" stop-color="${bodyDark}"/>
    </linearGradient>
    <linearGradient id="bodySide" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${bodyLight}"/>
      <stop offset="65%" stop-color="${bodyDark}"/>
      <stop offset="100%" stop-color="#1E2624"/>
    </linearGradient>
    <linearGradient id="stoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isLightBg ? '#C8C1B3' : '#3E4845'}"/>
      <stop offset="50%" stop-color="${isLightBg ? '#B3AB9C' : '#222A28'}"/>
      <stop offset="100%" stop-color="${isLightBg ? '#999081' : '#101614'}"/>
    </linearGradient>
    <linearGradient id="chrome" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="50%" stop-color="#8A9490"/>
      <stop offset="100%" stop-color="#222927"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${accent}" stop-opacity="0.9"/>
      <stop offset="55%" stop-color="${accent}" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <filter id="blurLg" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="34"/>
    </filter>
    <filter id="blurMd" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  ${mist}
  <!-- Ambient studio halo behind vehicle -->
  <ellipse cx="${tx}" cy="${ty - 20}" rx="340" ry="220" fill="${isLightBg ? '#FFFFFF' : '#2E7262'}" opacity="${isLightBg ? '0.6' : '0.28'}" filter="url(#blurLg)"/>
  ${stone}
  <g transform="translate(${tx}, ${ty}) scale(${scale * flip}, ${scale})">
    <!-- Contact shadow -->
    <ellipse cx="0" cy="205" rx="235" ry="22" fill="#000" opacity="${isLightBg ? '0.22' : '0.6'}" filter="url(#blurMd)"/>
    <!-- Rear Wheel -->
    <g transform="translate(-148, 128)">
      <circle cx="0" cy="0" r="78" fill="#121615"/>
      <circle cx="0" cy="0" r="62" fill="#1B211F" stroke="#2D3633" stroke-width="4"/>
      <circle cx="0" cy="0" r="46" fill="#0D1110"/>
      <circle cx="0" cy="0" r="38" fill="none" stroke="${bodyMid}" stroke-width="3" stroke-dasharray="14 10"/>
      <circle cx="0" cy="0" r="24" fill="url(#chrome)"/>
      <circle cx="0" cy="0" r="10" fill="#111514"/>
    </g>
    <!-- Front Wheel -->
    <g transform="translate(158, 130)">
      <circle cx="0" cy="0" r="80" fill="#121615"/>
      <circle cx="0" cy="0" r="64" fill="#1B211F" stroke="#2F3835" stroke-width="4"/>
      <circle cx="0" cy="0" r="48" fill="#0D1110"/>
      <circle cx="0" cy="0" r="36" fill="none" stroke="#B7C0BC" stroke-width="3"/>
      <circle cx="0" cy="0" r="22" fill="url(#chrome)"/>
      <!-- Disc caliper -->
      <rect x="-24" y="-32" width="16" height="22" rx="4" fill="${accent}"/>
      <circle cx="0" cy="0" r="9" fill="#111514"/>
    </g>
    <!-- Rear swingarm & hub -->
    <path d="M-150 128 L-55 118 L-45 142 L-145 146 Z" fill="#232B28"/>
    <!-- Underbody battery floorboard -->
    <path d="M-95 102 L100 104 L126 130 L-100 130 Z" fill="#151B19"/>
    <path d="M-86 112 L94 114" stroke="${accent}" stroke-width="3" opacity="0.65"/>
    <!-- Front suspension fork -->
    <path d="M110 -56 L154 128 L168 125 L128 -58 Z" fill="url(#chrome)"/>
    <!-- Front fender -->
    <path d="M98 86 C122 44, 186 40, 224 78 C206 86, 178 68, 128 88 Z" fill="url(#bodyGrad)"/>
    <!-- Sculpted rear body panel -->
    <path d="M-212 36 C-198 -24, -138 -36, -64 -24 L20 -10 C42 22, 16 84, -30 108 L-168 102 C-206 94, -220 68, -212 36 Z" fill="url(#bodySide)"/>
    <path d="M-205 28 C-170 -14, -95 -20, -10 -4 C12 22, -6 56, -42 66 L-172 64 C-198 56, -210 42, -205 28 Z" fill="url(#bodyGrad)" opacity="0.92"/>
    <!-- Seat -->
    <path d="M-180 -20 C-152 -42, -88 -42, -28 -26 C-6 -20, 8 -8, 10 4 L-164 4 C-178 2, -188 -8, -180 -20 Z" fill="${seatColor}"/>
    <path d="M-168 -18 C-138 -34, -85 -34, -36 -20" fill="none" stroke="#36403D" stroke-width="2"/>
    <!-- Rear tail grab rail & LED tail lamp -->
    <path d="M-218 -14 L-176 -20 L-176 -10 L-212 -4 Z" fill="#1C2220"/>
    <path d="M-214 26 L-190 22" stroke="#FF4A3D" stroke-width="6" stroke-linecap="round"/>
    <!-- Step-through floorboard -->
    <path d="M-40 102 L92 104 L106 86 L-18 82 Z" fill="#1D2422"/>
    <!-- Front apron / fairing -->
    <path d="M74 96 L92 -92 C110 -122, 166 -126, 178 -90 L166 56 C158 92, 118 106, 74 96 Z" fill="url(#bodyGrad)"/>
    <path d="M98 -82 C122 -104, 160 -100, 166 -68 L158 46 C140 60, 114 58, 98 46 Z" fill="${bodyLight}" opacity="0.35"/>
    <!-- Signature LED front lightbar -->
    <ellipse cx="164" cy="-34" rx="48" ry="22" fill="url(#glow)"/>
    <rect x="130" y="-40" width="48" height="10" rx="5" fill="#F6FFE0"/>
    <rect x="136" y="-37" width="36" height="4" rx="2" fill="${accent}"/>
    <!-- Accent side pinstripe -->
    <path d="M-164 46 L-28 46 C-12 46, -2 40, 4 32" fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
    <!-- Handlebar & TFT cockpit -->
    <path d="M78 -108 L138 -116 L148 -144 L96 -140 Z" fill="#18201E"/>
    <rect x="92" y="-140" width="42" height="14" rx="4" fill="#0B2924" stroke="${accent}" stroke-width="1.5"/>
    <path d="M84 -128 L52 -124" stroke="#18201E" stroke-width="10" stroke-linecap="round"/>
    <!-- Mirrors -->
    <path d="M96 -138 L86 -184" stroke="#222B28" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="78" cy="-188" rx="18" ry="10" transform="rotate(-18 78 -188)" fill="#18201E" stroke="#6E7B76" stroke-width="2"/>
    <path d="M132 -140 L148 -186" stroke="#222B28" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="158" cy="-190" rx="18" ry="10" transform="rotate(14 158 -190)" fill="#18201E" stroke="#6E7B76" stroke-width="2"/>
    <!-- Side stand -->
    <path d="M-24 128 L-48 192" stroke="#2A3330" stroke-width="6" stroke-linecap="round"/>
  </g>
  ${label ? `<text x="64" y="${height - 54}" font-family="Georgia, serif" font-size="22" letter-spacing="4" fill="${isLightBg ? '#123B32' : '#FFFFFF'}" opacity="0.28">${label}</text>` : ''}
</svg>`;
}

function makeThreeWheelerSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <defs>
    <radialGradient id="bg3" cx="55%" cy="35%" r="70%">
      <stop offset="0%" stop-color="#194B40"/>
      <stop offset="100%" stop-color="#071D19"/>
    </radialGradient>
    <linearGradient id="cab" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F5F2E9"/>
      <stop offset="100%" stop-color="#C8C3B5"/>
    </linearGradient>
    <linearGradient id="greenBody" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1E6A58"/>
      <stop offset="100%" stop-color="#0A2822"/>
    </linearGradient>
    <filter id="b3"><feGaussianBlur stdDeviation="20"/></filter>
  </defs>
  <rect width="1200" height="800" fill="url(#bg3)"/>
  <ellipse cx="600" cy="640" rx="400" ry="38" fill="#000" opacity="0.55" filter="url(#b3)"/>
  <g transform="translate(600, 440)">
    <!-- Roof -->
    <path d="M-240 -190 C-210 -222, 110 -226, 200 -184 L225 -40 L-230 -40 Z" fill="url(#cab)"/>
    <!-- Pillars & windows -->
    <path d="M-212 -166 L-120 -166 L-114 -38 L-216 -38 Z" fill="#0D221E" opacity="0.88"/>
    <path d="M-100 -166 L70 -166 L76 -38 L-96 -38 Z" fill="#13332C" opacity="0.82"/>
    <path d="M92 -166 L186 -164 L208 -38 L96 -38 Z" fill="#1B463C" opacity="0.85"/>
    <!-- Main body -->
    <path d="M-244 -42 L226 -42 C258 -38, 272 20, 268 118 L-248 118 C-262 60, -258 -6, -244 -42 Z" fill="url(#greenBody)"/>
    <path d="M-248 28 L266 28" stroke="#C7F000" stroke-width="5"/>
    <!-- LED Headlight bar -->
    <rect x="218" y="46" width="46" height="14" rx="7" fill="#F5FFE0"/>
    <!-- Passenger bench -->
    <rect x="-190" y="-12" width="120" height="58" rx="10" fill="#141A18"/>
    <!-- Wheels -->
    <g transform="translate(-165, 128)"><circle r="68" fill="#111615"/><circle r="40" fill="#2A3330"/><circle r="18" fill="#C7F000"/></g>
    <g transform="translate(185, 134)"><circle r="64" fill="#111615"/><circle r="38" fill="#2A3330"/><circle r="16" fill="#C7F000"/></g>
  </g>
</svg>`;
}

function makeBatterySVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <defs>
    <radialGradient id="bgb" cx="50%" cy="42%" r="72%">
      <stop offset="0%" stop-color="#1A4F43"/>
      <stop offset="100%" stop-color="#061915"/>
    </radialGradient>
    <linearGradient id="pack" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#3B4542"/>
      <stop offset="50%" stop-color="#1E2523"/>
      <stop offset="100%" stop-color="#0D1211"/>
    </linearGradient>
    <filter id="bb"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1200" height="800" fill="url(#bgb)"/>
  <ellipse cx="600" cy="650" rx="280" ry="34" fill="#000" opacity="0.58" filter="url(#bb)"/>
  <ellipse cx="600" cy="390" rx="240" ry="200" fill="#C7F000" opacity="0.08" filter="url(#bb)"/>
  <g transform="translate(600, 410)">
    <!-- Handle -->
    <path d="M-95 -200 L-95 -244 C-95 -264, -78 -276, -58 -276 L58 -276 C78 -276, 95 -264, 95 -244 L95 -200" fill="none" stroke="#9AA5A0" stroke-width="24" stroke-linecap="round"/>
    <!-- Case -->
    <rect x="-155" y="-200" width="310" height="390" rx="34" fill="url(#pack)" stroke="#53615C" stroke-width="3"/>
    <rect x="-125" y="-168" width="250" height="326" rx="22" fill="#141B19"/>
    <!-- Cooling ribs -->
    ${Array.from({ length: 8 }).map((_, i) => `<rect x="-102" y="${-60 + i * 24}" width="204" height="8" rx="4" fill="#26312E"/>`).join('')}
    <!-- Charge LED indicator strip -->
    <rect x="-64" y="-134" width="128" height="14" rx="7" fill="#0B2924"/>
    <rect x="-58" y="-131" width="96" height="8" rx="4" fill="#C7F000"/>
    <!-- Terminal plug -->
    <circle cx="0" cy="-200" r="18" fill="#111"/>
    <circle cx="0" cy="-200" r="8" fill="#C7F000"/>
    <text x="0" y="142" text-anchor="middle" font-family="sans-serif" font-size="16" letter-spacing="6" fill="#A4ACA7">LFP · SMART BMS</text>
  </g>
</svg>`;
}

function makeChargingSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <defs>
    <radialGradient id="bgc" cx="45%" cy="45%" r="70%">
      <stop offset="0%" stop-color="#1E5B4D"/>
      <stop offset="100%" stop-color="#051612"/>
    </radialGradient>
    <filter id="bc"><feGaussianBlur stdDeviation="20"/></filter>
  </defs>
  <rect width="1200" height="800" fill="url(#bgc)"/>
  <!-- Charger Body -->
  <path d="M560 0 L920 0 L920 800 L480 800 C430 620, 460 280, 560 0 Z" fill="#E3E8E5"/>
  <path d="M560 0 L680 0 C610 260, 590 560, 620 800 L480 800 C430 620, 460 280, 560 0 Z" fill="#B6C2BC"/>
  <!-- Glowing charging port ring -->
  <circle cx="520" cy="400" r="110" fill="#C7F000" opacity="0.2" filter="url(#bc)"/>
  <circle cx="520" cy="400" r="76" fill="#121A18" stroke="#C7F000" stroke-width="6"/>
  <!-- Cable & plug -->
  <path d="M-40 520 C 160 520, 260 400, 445 400" fill="none" stroke="#18201E" stroke-width="58" stroke-linecap="round"/>
  <path d="M-40 510 C 160 510, 260 390, 445 390" fill="none" stroke="#313D39" stroke-width="10" stroke-linecap="round"/>
  <rect x="380" y="344" width="142" height="112" rx="22" fill="#192220" stroke="#4D5C57" stroke-width="3"/>
  <rect x="415" y="388" width="54" height="18" rx="9" fill="#C7F000"/>
  <text x="64" y="96" font-family="Georgia, serif" font-size="38" fill="#FFFFFF" opacity="0.88">0–80% Smart Fast Charging</text>
</svg>`;
}

function makeShowroomSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 840" width="1400" height="840">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#071C18"/>
      <stop offset="65%" stop-color="#134237"/>
      <stop offset="100%" stop-color="#225B4E"/>
    </linearGradient>
    <linearGradient id="glass" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F5F2E9" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#A8D1C4" stop-opacity="0.06"/>
    </linearGradient>
    <filter id="bs"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1400" height="840" fill="url(#sky)"/>
  <!-- Architectural curved showroom roof -->
  <path d="M-40 240 Q 560 40, 1440 210 L1440 620 L-40 620 Z" fill="#102C26"/>
  <path d="M-40 260 Q 560 80, 1440 230 L1440 270 Q 560 120, -40 300 Z" fill="#D8D2C5"/>
  <!-- Glowing warm showroom interior -->
  <rect x="110" y="250" width="1180" height="390" rx="18" fill="#E8E1D3" opacity="0.16"/>
  <ellipse cx="420" cy="360" rx="210" ry="110" fill="#FFECC0" opacity="0.22" filter="url(#bs)"/>
  <ellipse cx="960" cy="360" rx="250" ry="110" fill="#C7F000" opacity="0.1" filter="url(#bs)"/>
  <!-- Glass facade mullions -->
  ${Array.from({ length: 7 }).map((_, i) => `<rect x="${180 + i * 170}" y="220" width="8" height="420" fill="#0B2924" opacity="0.7"/>`).join('')}
  <rect x="110" y="220" width="1180" height="420" fill="url(#glass)"/>
  <!-- Floor reflection -->
  <rect x="0" y="620" width="1400" height="220" fill="#091E1A"/>
  <rect x="0" y="620" width="1400" height="4" fill="#C7F000" opacity="0.35"/>
  <!-- Display plinths -->
  <ellipse cx="380" cy="642" rx="160" ry="18" fill="#31413C"/>
  <ellipse cx="700" cy="650" rx="190" ry="22" fill="#3A4B46"/>
  <ellipse cx="1040" cy="642" rx="160" ry="18" fill="#31413C"/>
  <!-- Minimalist silhouette scooters on plinths -->
  <g fill="#E6ECE9" opacity="0.88">
    <circle cx="620" cy="614" r="34"/><circle cx="780" cy="614" r="34"/>
    <path d="M585 570 C620 532, 700 540, 740 520 L768 468 L792 478 L774 584 L596 588 Z"/>
  </g>
  <g fill="#7EA89A" opacity="0.72">
    <circle cx="320" cy="610" r="28"/><circle cx="445" cy="610" r="28"/>
    <path d="M294 574 C322 544, 388 552, 420 536 L440 492 L458 500 L444 586 L300 588 Z"/>
  </g>
  <g fill="#A8C4BA" opacity="0.65">
    <circle cx="975" cy="610" r="28"/><circle cx="1105" cy="610" r="28"/>
    <path d="M950 574 C980 544, 1044 552, 1076 536 L1098 492 L1116 500 L1100 586 L956 588 Z"/>
  </g>
</svg>`;
}

function makeCockpitSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <defs>
    <radialGradient id="bgk" cx="50%" cy="48%" r="68%">
      <stop offset="0%" stop-color="#194B40"/>
      <stop offset="100%" stop-color="#061814"/>
    </radialGradient>
    <filter id="bk"><feGaussianBlur stdDeviation="16"/></filter>
  </defs>
  <rect width="1200" height="800" fill="url(#bgk)"/>
  <g transform="translate(600, 400)">
    <!-- Handlebar arms -->
    <rect x="-460" y="-28" width="920" height="56" rx="28" fill="#17201E"/>
    <rect x="-470" y="-36" width="160" height="72" rx="34" fill="#0E1413"/>
    <rect x="310" y="-36" width="160" height="72" rx="34" fill="#0E1413"/>
    <!-- Central smart TFT console -->
    <rect x="-240" y="-145" width="480" height="290" rx="44" fill="#0C1311" stroke="#4D625C" stroke-width="5"/>
    <rect x="-214" y="-120" width="428" height="240" rx="30" fill="#0A211C"/>
    <circle cx="0" cy="-10" r="110" fill="#C7F000" opacity="0.08" filter="url(#bk)"/>
    <text x="-170" y="-68" font-family="sans-serif" font-size="18" fill="#89A59D" letter-spacing="3">READY · ECO MODE</text>
    <text x="-170" y="34" font-family="Georgia, serif" font-size="96" fill="#FFFFFF">68</text>
    <text x="-45" y="34" font-family="sans-serif" font-size="22" fill="#A4ACA7">km/h</text>
    <rect x="-170" y="64" width="340" height="10" rx="5" fill="#15352E"/>
    <rect x="-170" y="64" width="272" height="10" rx="5" fill="#C7F000"/>
    <text x="170" y="-68" text-anchor="end" font-family="sans-serif" font-size="22" fill="#C7F000">84%</text>
    <text x="-170" y="96" font-family="sans-serif" font-size="15" fill="#89A59D">EST. RANGE</text>
    <text x="170" y="96" text-anchor="end" font-family="sans-serif" font-size="15" fill="#FFFFFF">CONNECTED · GPS</text>
  </g>
</svg>`;
}

function makeElectricBikeSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">
  <defs>
    <radialGradient id="bge" cx="55%" cy="40%" r="72%">
      <stop offset="0%" stop-color="#1A5446"/>
      <stop offset="100%" stop-color="#071915"/>
    </radialGradient>
    <linearGradient id="frame" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#DCE4E0"/>
      <stop offset="100%" stop-color="#53625C"/>
    </linearGradient>
    <filter id="be"><feGaussianBlur stdDeviation="20"/></filter>
  </defs>
  <rect width="1200" height="800" fill="url(#bge)"/>
  <ellipse cx="600" cy="645" rx="380" ry="32" fill="#000" opacity="0.58" filter="url(#be)"/>
  <g transform="translate(600, 440)">
    <g transform="translate(-225, 110)"><circle r="96" fill="#111615"/><circle r="76" fill="#1E2523"/><circle r="54" fill="none" stroke="#9AA5A0" stroke-width="4" stroke-dasharray="10 10"/><circle r="20" fill="#C7F000"/></g>
    <g transform="translate(230, 110)"><circle r="96" fill="#111615"/><circle r="76" fill="#1E2523"/><circle r="54" fill="none" stroke="#9AA5A0" stroke-width="4" stroke-dasharray="10 10"/><circle r="20" fill="#E3EAE7"/></g>
    <!-- Sport frame -->
    <path d="M-190 -40 L-60 -68 L135 -108 L220 -18 L85 95 L-110 88 Z" fill="url(#frame)"/>
    <path d="M-210 110 L-75 76 L-75 94 L-210 124 Z" fill="#27312E"/>
    <path d="M135 -108 L230 110" stroke="#CBD5D0" stroke-width="18" stroke-linecap="round"/>
    <!-- Battery core -->
    <rect x="-78" y="-22" width="150" height="106" rx="18" fill="#121817" stroke="#C7F000" stroke-width="2.5"/>
    <!-- Seat -->
    <path d="M-220 -34 L-40 -58 L-28 -36 L-208 -18 Z" fill="#151B19"/>
    <!-- Headlamp -->
    <circle cx="195" cy="-70" r="18" fill="#C7F000" opacity="0.25" filter="url(#be)"/>
    <rect x="176" y="-82" width="38" height="12" rx="6" fill="#F4FFE0"/>
  </g>
</svg>`;
}

const files = {
  'hero-scooter.svg': makeScooterSVG({
    width: 1440, height: 840, angle: 'hero',
    bodyLight: '#EEF2F0', bodyMid: '#BCC7C2', bodyDark: '#5A6863', accent: '#C7F000',
    bgStart: '#061A16', bgEnd: '#1A5446'
  }),
  'scooter-silver.svg': makeScooterSVG({
    bodyLight: '#F0F4F2', bodyMid: '#B9C4BF', bodyDark: '#63706B', accent: '#C7F000',
    bgStart: '#071D18', bgEnd: '#194E41', label: 'LUNAR SILVER'
  }),
  'scooter-emerald.svg': makeScooterSVG({
    bodyLight: '#5C9885', bodyMid: '#265E4E', bodyDark: '#0D2B23', accent: '#C7F000',
    bgStart: '#051512', bgEnd: '#17493D', label: 'FOREST EMERALD'
  }),
  'scooter-obsidian.svg': makeScooterSVG({
    bodyLight: '#495250', bodyMid: '#232928', bodyDark: '#0E1211', accent: '#E5484D',
    bgStart: '#071A17', bgEnd: '#1A3E36', label: 'OBSIDIAN BLACK'
  }),
  'scooter-pearl.svg': makeScooterSVG({
    bodyLight: '#FFFFFF', bodyMid: '#ECE7DC', bodyDark: '#BEB7A8', accent: '#123B32',
    bgStart: '#EDE8DC', bgEnd: '#FAF8F3', isLightBg: true, label: 'PEARL IVORY'
  }),
  'scooter-blue.svg': makeScooterSVG({
    bodyLight: '#7BA5C9', bodyMid: '#376187', bodyDark: '#173047', accent: '#C7F000',
    bgStart: '#081C24', bgEnd: '#144454', label: 'NORDIC BLUE'
  }),
  'scooter-rear.svg': makeScooterSVG({
    angle: 'rear',
    bodyLight: '#E8ECEA', bodyMid: '#B2BEB8', bodyDark: '#596661', accent: '#C7F000',
    bgStart: '#071C17', bgEnd: '#18493D', label: 'REAR PROFILE'
  }),
  'cat-three-wheeler.svg': makeThreeWheelerSVG(),
  'cat-battery.svg': makeBatterySVG(),
  'cat-charging.svg': makeChargingSVG(),
  'cat-bike.svg': makeElectricBikeSVG(),
  'showroom.svg': makeShowroomSVG(),
  'cockpit.svg': makeCockpitSVG()
};

for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(outDir, name), content, 'utf8');
}
console.log(`Generated ${Object.keys(files).length} bespoke SVG visual assets in ${outDir}`);
