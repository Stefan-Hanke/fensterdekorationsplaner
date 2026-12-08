// Ornament-Sammlung. Jedes Ornament wird in einer 100x100-Box gezeichnet (Mitte 50/50).
// draw(farbe) liefert SVG-Markup. Neue Ornamente einfach hier ergänzen.

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function starPts(n, R, r, cx = 50, cy = 50) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R;
    const a = (Math.PI / n) * i - Math.PI / 2;
    pts.push((cx + rad * Math.cos(a)).toFixed(2) + ',' + (cy + rad * Math.sin(a)).toFixed(2));
  }
  return pts.join(' ');
}

const ol = (c) => `stroke="${shade(c, -0.35)}" stroke-width="2" stroke-linejoin="round"`;

export const SEASONS = [
  { id: 'weihnachten', name: 'Weihnachten' },
  { id: 'ostern', name: 'Ostern' },
  { id: 'herbst', name: 'Herbst' },
  { id: 'allgemein', name: 'Allgemein' },
];

export const ORNAMENTS = {
  // ---------- Weihnachten ----------
  stern: {
    name: 'Stern', season: 'weihnachten', color: '#f5c518',
    draw: (c) => `<polygon points="${starPts(5, 48, 20, 50, 53)}" fill="${c}" ${ol(c)}/>`,
  },
  stern8: {
    name: 'Faltstern', season: 'weihnachten', color: '#ffffff',
    draw: (c) => `<polygon points="${starPts(8, 48, 24)}" fill="${c}" ${ol(c)}/>
      <polygon points="${starPts(8, 26, 12)}" fill="${shade(c, -0.12)}"/>`,
  },
  schneeflocke: {
    name: 'Schneeflocke', season: 'weihnachten', color: '#ffffff',
    draw: (c) => {
      let s = `<g stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none">`;
      for (let i = 0; i < 6; i++) {
        s += `<g transform="rotate(${i * 60} 50 50)"><line x1="50" y1="50" x2="50" y2="4"/>
          <line x1="50" y1="20" x2="40" y2="11"/><line x1="50" y1="20" x2="60" y2="11"/>
          <line x1="50" y1="33" x2="42" y2="26"/><line x1="50" y1="33" x2="58" y2="26"/></g>`;
      }
      return s + `</g><g stroke="${shade(c, -0.3)}" stroke-width="1" fill="none" opacity=".5"><circle cx="50" cy="50" r="5"/></g>`;
    },
  },
  tanne: {
    name: 'Tannenbaum', season: 'weihnachten', color: '#2e7d32',
    draw: (c) => `<rect x="43" y="86" width="14" height="12" fill="#795548"/>
      <polygon points="50,3 76,36 63,36 85,63 70,63 92,88 8,88 30,63 15,63 37,36 24,36" fill="${c}" ${ol(c)}/>`,
  },
  kugel: {
    name: 'Christbaumkugel', season: 'weihnachten', color: '#c62828',
    draw: (c) => `<path d="M50 2 v8" stroke="#888" stroke-width="2" fill="none"/>
      <rect x="42" y="10" width="16" height="10" rx="2" fill="#d4af37"/>
      <circle cx="50" cy="58" r="38" fill="${c}" ${ol(c)}/>
      <path d="M14 52 Q50 66 86 52" stroke="${shade(c, 0.5)}" stroke-width="3" fill="none"/>
      <ellipse cx="36" cy="42" rx="9" ry="13" fill="#fff" opacity=".35" transform="rotate(30 36 42)"/>`,
  },
  kerze: {
    name: 'Kerze', season: 'weihnachten', color: '#e53935',
    draw: (c) => `<path d="M50 4 C61 20 61 32 50 37 C39 32 39 20 50 4Z" fill="#ffb300"/>
      <path d="M50 16 C55 24 55 30 50 33 C45 30 45 24 50 16Z" fill="#fff59d"/>
      <line x1="50" y1="33" x2="50" y2="42" stroke="#333" stroke-width="2"/>
      <rect x="35" y="42" width="30" height="54" rx="3" fill="${c}" ${ol(c)}/>
      <path d="M40 42 v18 q3 5 6 0 v-18" fill="${shade(c, 0.25)}"/>`,
  },
  glocke: {
    name: 'Glocke', season: 'weihnachten', color: '#d4af37',
    draw: (c) => `<circle cx="50" cy="8" r="5" fill="none" stroke="${shade(c, -0.3)}" stroke-width="3"/>
      <circle cx="50" cy="88" r="8" fill="${shade(c, -0.25)}"/>
      <path d="M50 12 C30 12 27 32 25 52 C23 68 15 74 10 82 L90 82 C85 74 77 68 75 52 C73 32 70 12 50 12Z" fill="${c}" ${ol(c)}/>
      <path d="M33 40 C34 30 40 22 48 20" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>`,
  },
  mond: {
    name: 'Mond', season: 'weihnachten', color: '#fff176',
    draw: (c) => `<path d="M60 6 A45 45 0 1 0 95 68 A36 36 0 1 1 60 6Z" fill="${c}" ${ol(c)}/>`,
  },
  geschenk: {
    name: 'Geschenk', season: 'weihnachten', color: '#1565c0',
    draw: (c) => `<rect x="14" y="38" width="72" height="58" fill="${c}" ${ol(c)}/>
      <rect x="10" y="26" width="80" height="14" fill="${shade(c, 0.15)}" ${ol(c)}/>
      <rect x="45" y="26" width="10" height="70" fill="#d4af37"/>
      <ellipse cx="38" cy="18" rx="13" ry="8" fill="none" stroke="#d4af37" stroke-width="5" transform="rotate(20 38 18)"/>
      <ellipse cx="62" cy="18" rx="13" ry="8" fill="none" stroke="#d4af37" stroke-width="5" transform="rotate(-20 62 18)"/>`,
  },
  zuckerstange: {
    name: 'Zuckerstange', season: 'weihnachten', color: '#d32f2f',
    draw: (c) => `<path d="M40 96 V30 A16 16 0 0 1 72 30 V38" stroke="#fff" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M40 96 V30 A16 16 0 0 1 72 30 V38" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="butt" stroke-dasharray="7 7"/>`,
  },

  // ---------- Ostern ----------
  ei: {
    name: 'Osterei', season: 'ostern', color: '#64b5f6',
    draw: (c) => `<path d="M50 3 C75 3 90 44 90 64 C90 86 72 98 50 98 C28 98 10 86 10 64 C10 44 25 3 50 3Z" fill="${c}" ${ol(c)}/>
      <polyline points="12,52 22,44 32,52 42,44 52,52 62,44 72,52 82,44 89,50" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
      <polyline points="11,72 21,64 31,72 41,64 51,72 61,64 71,72 81,64 89,70" fill="none" stroke="${shade(c, -0.3)}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="35" cy="26" r="4" fill="#fff"/><circle cx="52" cy="20" r="4" fill="#fff"/><circle cx="66" cy="30" r="4" fill="#fff"/>
      <circle cx="40" cy="86" r="4" fill="#fff"/><circle cx="60" cy="86" r="4" fill="#fff"/>`,
  },
  hase: {
    name: 'Osterhase', season: 'ostern', color: '#bcaaa4',
    draw: (c) => `<ellipse cx="37" cy="28" rx="10" ry="26" fill="${c}" ${ol(c)} transform="rotate(-10 37 28)"/>
      <ellipse cx="63" cy="28" rx="10" ry="26" fill="${c}" ${ol(c)} transform="rotate(10 63 28)"/>
      <ellipse cx="37" cy="30" rx="5" ry="18" fill="#f8bbd0" transform="rotate(-10 37 30)"/>
      <ellipse cx="63" cy="30" rx="5" ry="18" fill="#f8bbd0" transform="rotate(10 63 30)"/>
      <circle cx="50" cy="68" r="29" fill="${c}" ${ol(c)}/>
      <circle cx="40" cy="62" r="4" fill="#3e2723"/><circle cx="60" cy="62" r="4" fill="#3e2723"/>
      <ellipse cx="50" cy="73" rx="5" ry="4" fill="#ec407a"/>
      <g stroke="#5d4037" stroke-width="1.5"><line x1="44" y1="76" x2="26" y2="72"/><line x1="44" y1="78" x2="26" y2="82"/>
      <line x1="56" y1="76" x2="74" y2="72"/><line x1="56" y1="78" x2="74" y2="82"/></g>`,
  },
  kueken: {
    name: 'Küken', season: 'ostern', color: '#ffeb3b',
    draw: (c) => `<g stroke="#ef6c00" stroke-width="3"><line x1="42" y1="88" x2="40" y2="98"/><line x1="58" y1="88" x2="60" y2="98"/></g>
      <ellipse cx="50" cy="64" rx="32" ry="28" fill="${c}" ${ol(c)}/>
      <circle cx="50" cy="30" r="20" fill="${c}" ${ol(c)}/>
      <path d="M46 6 Q50 0 54 6" stroke="${shade(c, -0.3)}" stroke-width="3" fill="none"/>
      <circle cx="43" cy="27" r="3.5" fill="#222"/><circle cx="57" cy="27" r="3.5" fill="#222"/>
      <polygon points="45,35 55,35 50,44" fill="#ff9800"/>
      <ellipse cx="34" cy="66" rx="10" ry="15" fill="${shade(c, -0.12)}" transform="rotate(20 34 66)"/>
      <ellipse cx="66" cy="66" rx="10" ry="15" fill="${shade(c, -0.12)}" transform="rotate(-20 66 66)"/>`,
  },
  tulpe: {
    name: 'Tulpe', season: 'ostern', color: '#e91e63',
    draw: (c) => `<path d="M50 54 V98" stroke="#388e3c" stroke-width="5"/>
      <path d="M50 96 C30 90 24 74 26 62 C40 68 48 80 50 96Z" fill="#4caf50"/>
      <path d="M50 92 C66 88 74 76 74 66 C62 70 54 80 50 92Z" fill="#66bb6a"/>
      <path d="M28 8 L39 24 L50 4 L61 24 L72 8 C78 36 70 56 50 56 C30 56 22 36 28 8Z" fill="${c}" ${ol(c)}/>`,
  },
  blume: {
    name: 'Blume', season: 'ostern', color: '#ba68c8',
    draw: (c) => {
      let s = '';
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        s += `<circle cx="${(50 + 26 * Math.cos(a)).toFixed(2)}" cy="${(50 + 26 * Math.sin(a)).toFixed(2)}" r="20" fill="${c}" ${ol(c)}/>`;
      }
      return s + `<circle cx="50" cy="50" r="16" fill="#ffca28" stroke="#f9a825" stroke-width="2"/>`;
    },
  },
  schmetterling: {
    name: 'Schmetterling', season: 'ostern', color: '#ff7043',
    draw: (c) => `<ellipse cx="30" cy="34" rx="22" ry="26" fill="${c}" ${ol(c)} transform="rotate(-20 30 34)"/>
      <ellipse cx="70" cy="34" rx="22" ry="26" fill="${c}" ${ol(c)} transform="rotate(20 70 34)"/>
      <ellipse cx="34" cy="72" rx="16" ry="18" fill="${shade(c, 0.25)}" ${ol(c)} transform="rotate(20 34 72)"/>
      <ellipse cx="66" cy="72" rx="16" ry="18" fill="${shade(c, 0.25)}" ${ol(c)} transform="rotate(-20 66 72)"/>
      <circle cx="28" cy="32" r="7" fill="#fff" opacity=".7"/><circle cx="72" cy="32" r="7" fill="#fff" opacity=".7"/>
      <rect x="46" y="22" width="8" height="64" rx="4" fill="#4e342e"/>
      <path d="M48 24 Q40 8 34 6 M52 24 Q60 8 66 6" stroke="#4e342e" stroke-width="2" fill="none"/>`,
  },

  // ---------- Herbst ----------
  blatt: {
    name: 'Blatt', season: 'herbst', color: '#ef6c00',
    draw: (c) => `<path d="M50 3 C82 18 94 52 50 90 C6 52 18 18 50 3Z" fill="${c}" ${ol(c)}/>
      <path d="M50 10 V98 M50 40 L32 28 M50 40 L68 28 M50 60 L28 46 M50 60 L72 46" stroke="${shade(c, -0.3)}" stroke-width="2.5" fill="none"/>`,
  },
  kuerbis: {
    name: 'Kürbis', season: 'herbst', color: '#fb8c00',
    draw: (c) => `<path d="M50 24 C50 14 54 8 60 6" stroke="#558b2f" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="60" rx="22" ry="34" fill="${shade(c, -0.1)}" ${ol(c)}/>
      <ellipse cx="70" cy="60" rx="22" ry="34" fill="${shade(c, -0.1)}" ${ol(c)}/>
      <ellipse cx="50" cy="60" rx="22" ry="36" fill="${c}" ${ol(c)}/>`,
  },
  pilz: {
    name: 'Pilz', season: 'herbst', color: '#d32f2f',
    draw: (c) => `<path d="M38 50 C36 70 34 86 32 96 L68 96 C66 86 64 70 62 50Z" fill="#fff8e1" stroke="#bcaaa4" stroke-width="2"/>
      <path d="M4 54 C4 20 30 6 50 6 C70 6 96 20 96 54 Z" fill="${c}" ${ol(c)}/>
      <circle cx="30" cy="30" r="6" fill="#fff"/><circle cx="54" cy="20" r="5" fill="#fff"/><circle cx="72" cy="36" r="7" fill="#fff"/><circle cx="44" cy="42" r="4" fill="#fff"/>`,
  },
  eichel: {
    name: 'Eichel', season: 'herbst', color: '#a1887f',
    draw: (c) => `<path d="M24 44 C24 74 38 94 50 98 C62 94 76 74 76 44Z" fill="${c}" ${ol(c)}/>
      <path d="M16 46 C16 26 32 16 50 16 C68 16 84 26 84 46Z" fill="#6d4c41" stroke="#4e342e" stroke-width="2"/>
      <path d="M50 16 C50 10 54 4 58 2" stroke="#4e342e" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  },

  // ---------- Allgemein ----------
  herz: {
    name: 'Herz', season: 'allgemein', color: '#e53935',
    draw: (c) => `<path d="M50 92 C10 62 3 36 20 20 C34 8 50 18 50 32 C50 18 66 8 80 20 C97 36 90 62 50 92Z" fill="${c}" ${ol(c)}/>`,
  },
  punkt: {
    name: 'Punkt', season: 'allgemein', color: '#ffffff',
    draw: (c) => `<circle cx="50" cy="50" r="46" fill="${c}" ${ol(c)}/>`,
  },
  sonne: {
    name: 'Sonne', season: 'allgemein', color: '#ffc107',
    draw: (c) => `<polygon points="${starPts(12, 48, 34)}" fill="${shade(c, -0.1)}"/><circle cx="50" cy="50" r="30" fill="${c}" ${ol(c)}/>`,
  },
  lichterkette: {
    name: 'Lichterkette', season: 'allgemein', color: '#ffd54f',
    draw: (c) => {
      let s = `<path d="M0 40 Q25 64 50 46 Q75 28 100 40" stroke="#333" stroke-width="1.5" fill="none"/>`;
      const pts = [[8, 46], [24, 53], [40, 50], [60, 42], [76, 38], [92, 40]];
      pts.forEach(([x, y]) => {
        s += `<circle cx="${x}" cy="${y + 4}" r="8" fill="${c}" opacity=".35"/><ellipse cx="${x}" cy="${y + 4}" rx="3" ry="4.5" fill="${c}"/>`;
      });
      return s;
    },
  },
};

// Kleines Vorschau-SVG für die Palette
export function ornamentSvg(type, color, size = 48) {
  const o = ORNAMENTS[type];
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">${o.draw(color || o.color)}</svg>`;
}
