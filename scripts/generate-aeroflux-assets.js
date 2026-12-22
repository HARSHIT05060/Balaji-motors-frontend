const fs = require('fs');
const path = require('path');
const outDir = path.join(__dirname, '..', 'public', 'images');

// Helper mini scooter silhouette on pedestal for trio lineup
function miniScooter(x, y, scale, bodyLight, bodyMid, bodyDark, accent) {
  return `<g transform="translate(${x}, ${y}) scale(${scale})">
    <!-- Stone Pedestal -->
    <ellipse cx="0" cy="182" rx="148" ry="26" fill="#000" opacity="0.52" filter="url(#bTrio)"/>
    <path d="M-126 154 L-112 132 L112 132 L130 156 L104 188 L-108 188 Z" fill="url(#stoneTrio)"/>
    <ellipse cx="0" cy="132" rx="116" ry="16" fill="#46524E"/>
    <!-- Contact shadow -->
    <ellipse cx="0" cy="126" rx="102" ry="12" fill="#000" opacity="0.6" filter="url(#bTrioSm)"/>
    <!-- Wheels -->
    <g transform="translate(-78, 86)"><circle r="44" fill="#101413"/><circle r="31" fill="#232B29"/><circle r="13" fill="#B5C0BB"/></g>
    <g transform="translate(78, 88)"><circle r="44" fill="#101413"/><circle r="31" fill="#232B29"/><circle r="13" fill="#B5C0BB"/><rect x="-12" y="-18" width="9" height="14" rx="3" fill="${accent}"/></g>
    <!-- Underbody & fork -->
    <path d="M-52 68 L52 69 L68 88 L-58 88 Z" fill="#161C1A"/>
    <path d="M58 -36 L78 86 L88 84 L70 -36 Z" fill="#CFD8D4"/>
    <!-- Rear body -->
    <path d="M-112 24 C-102 -18, -62 -24, -22 -14 L18 -6 C28 16, 12 52, -14 70 L-88 66 C-110 60, -116 44, -112 24 Z" fill="url(#g_${bodyDark.slice(1)})"/>
    <!-- Seat -->
    <path d="M-96 -14 C-78 -28, -42 -28, -12 -18 L6 -2 L-88 -2 Z" fill="#161B19"/>
    <!-- Front apron -->
    <path d="M36 62 L46 -56 C58 -76, 92 -78, 98 -54 L90 36 C86 60, 62 70, 36 62 Z" fill="url(#g_${bodyDark.slice(1)})"/>
    <!-- Glowing LED bar -->
    <rect x="68" y="-22" width="32" height="7" rx="3.5" fill="#F8FFE8"/>
    <rect x="72" y="-20" width="24" height="3" rx="1.5" fill="${accent}"/>
    <!-- Cockpit & mirrors -->
    <path d="M40 -66 L78 -72 L84 -90 L52 -88 Z" fill="#171F1D"/>
    <path d="M50 -86 L42 -114" stroke="#222B28" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="38" cy="-116" rx="11" ry="6" fill="#171F1D" stroke="#6E7C77" stroke-width="1.5"/>
    <path d="M74 -88 L84 -116" stroke="#222B28" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="89" cy="-118" rx="11" ry="6" fill="#171F1D" stroke="#6E7C77" stroke-width="1.5"/>
  </g>`;
}

const lineupTrio = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1320 760" width="1320" height="760">
  <defs>
    <radialGradient id="bgTrio" cx="50%" cy="38%" r="72%">
      <stop offset="0%" stop-color="#1E6050"/>
      <stop offset="60%" stop-color="#0B2E27"/>
      <stop offset="100%" stop-color="#051713"/>
    </radialGradient>
    <linearGradient id="stoneTrio" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#586460"/><stop offset="50%" stop-color="#2A3330"/><stop offset="100%" stop-color="#121816"/>
    </linearGradient>
    <linearGradient id="g_0E2E26" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5B9582"/><stop offset="55%" stop-color="#255A4A"/><stop offset="100%" stop-color="#0E2E26"/>
    </linearGradient>
    <linearGradient id="g_596762" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2F6F4"/><stop offset="55%" stop-color="#BCC7C2"/><stop offset="100%" stop-color="#596762"/>
    </linearGradient>
    <linearGradient id="g_0F1312" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4B5552"/><stop offset="55%" stop-color="#212725"/><stop offset="100%" stop-color="#0F1312"/>
    </linearGradient>
    <filter id="bTrio" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>
    <filter id="bTrioSm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>
  </defs>
  <rect width="1320" height="760" fill="url(#bgTrio)"/>
  <!-- Flowing glowing floor arc -->
  <ellipse cx="660" cy="610" rx="640" ry="150" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="4"/>
  <ellipse cx="660" cy="610" rx="640" ry="150" fill="none" stroke="#C7F000" stroke-opacity="0.18" stroke-width="14" filter="url(#bTrioSm)"/>
  <!-- Translucent light mist -->
  <path d="M-80 430 C 240 220, 520 520, 860 280 S 1220 180, 1400 360" fill="none" stroke="#7ED0BA" stroke-opacity="0.14" stroke-width="90" filter="url(#bTrio)"/>
  ${miniScooter(290, 420, 1.05, '#5B9582', '#255A4A', '#0E2E26', '#C7F000')}
  ${miniScooter(1030, 425, 1.02, '#4B5552', '#212725', '#0F1312', '#E5484D')}
  ${miniScooter(660, 400, 1.32, '#F2F6F4', '#BCC7C2', '#596762', '#C7F000')}
</svg>`;

const shieldRear = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" width="1200" height="720">
  <defs>
    <radialGradient id="bgS" cx="62%" cy="45%" r="68%">
      <stop offset="0%" stop-color="#1E5D4E"/>
      <stop offset="100%" stop-color="#061915"/>
    </radialGradient>
    <linearGradient id="rearBody" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#EEF2F0"/><stop offset="50%" stop-color="#B0BCB7"/><stop offset="100%" stop-color="#4B5853"/>
    </linearGradient>
    <filter id="bS"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1200" height="720" fill="url(#bgS)"/>
  <ellipse cx="640" cy="400" rx="280" ry="220" fill="#77CDB8" opacity="0.15" filter="url(#bS)"/>
  <!-- Rear scooter profile -->
  <g transform="translate(520, 380) scale(1.15)">
    <g transform="translate(-140, 118)"><circle r="72" fill="#101514"/><circle r="46" fill="#232B28"/><circle r="18" fill="#8B9691"/></g>
    <g transform="translate(150, 114)"><circle r="68" fill="#101514"/><circle r="44" fill="#232B28"/><circle r="16" fill="#8B9691"/></g>
    <path d="M-190 22 C-178 -42, -108 -52, -32 -32 L68 -18 L108 66 L-156 88 C-188 78, -198 52, -190 22 Z" fill="url(#rearBody)"/>
    <path d="M-162 -36 C-120 -58, -50 -56, 22 -36 L14 -14 L-150 -14 Z" fill="#181E1C"/>
    <!-- Tail lightbar -->
    <rect x="-188" y="4" width="66" height="12" rx="6" fill="#FF4B3E"/>
  </g>
  <!-- Glowing Security Shield -->
  <g transform="translate(790, 410)">
    <circle cx="0" cy="0" r="145" fill="#C7F000" opacity="0.12" filter="url(#bS)"/>
    <path d="M0 -116 L96 -74 L96 8 C96 76, 52 122, 0 144 C-52 122, -96 76, -96 8 L-96 -74 Z" fill="#0B2924" fill-opacity="0.72" stroke="#C7F000" stroke-width="5"/>
    <path d="M0 -94 L76 -60 L76 6 C76 62, 42 98, 0 116 C-42 98, -76 62, -76 6 L-76 -60 Z" fill="none" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="2"/>
    <!-- Lock icon -->
    <rect x="-32" y="-6" width="64" height="52" rx="12" fill="none" stroke="#FFFFFF" stroke-width="7"/>
    <path d="M-20 -6 L-20 -26 A20 20 0 0 1 20 -26 L20 -6" fill="none" stroke="#C7F000" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="20" r="6" fill="#C7F000"/>
  </g>
</svg>`;

const memberCard = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
  <defs>
    <linearGradient id="mcBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E4D42"/>
      <stop offset="50%" stop-color="#0E2822"/>
      <stop offset="100%" stop-color="#061411"/>
    </linearGradient>
    <linearGradient id="mcLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9BE3C9" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#C7F000" stop-opacity="0.08"/>
    </linearGradient>
    <filter id="bMc"><feGaussianBlur stdDeviation="20"/></filter>
  </defs>
  <rect x="8" y="8" width="624" height="384" rx="34" fill="url(#mcBg)" stroke="#7ED0BA" stroke-opacity="0.35" stroke-width="2.5"/>
  <ellipse cx="440" cy="140" rx="180" ry="120" fill="#C7F000" opacity="0.12" filter="url(#bMc)"/>
  <!-- Sculptural leaf/wing glass mark -->
  <path d="M180 290 C210 140, 360 90, 500 110 C470 250, 340 310, 180 290 Z" fill="url(#mcLeaf)"/>
  <path d="M220 272 C290 210, 370 160, 470 124" fill="none" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2"/>
  <text x="54" y="84" font-family="sans-serif" font-weight="700" font-size="22" letter-spacing="5" fill="#FFFFFF">BALAJI EV</text>
  <text x="54" y="108" font-family="sans-serif" font-size="11" letter-spacing="4" fill="#C7F000">OWNERSHIP CARE PASS</text>
  <text x="580" y="346" text-anchor="end" font-family="sans-serif" font-weight="600" font-size="16" letter-spacing="4" fill="#FFFFFF" opacity="0.72">MEMBER</text>
</svg>`;

fs.writeFileSync(path.join(outDir, 'lineup-trio.svg'), lineupTrio, 'utf8');
fs.writeFileSync(path.join(outDir, 'scooter-shield-rear.svg'), shieldRear, 'utf8');
fs.writeFileSync(path.join(outDir, 'member-card.svg'), memberCard, 'utf8');
console.log('Generated 3 AeroFlux-specific SVG visual assets.');
