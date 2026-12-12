// Enemy roster: stats, intent patterns and the SVG creature art.
// An intent is what the enemy will do next turn — shown above its head so
// the player can plan Block, kills and Weak around it.

export const ENEMIES = {
  'moss-slime': { name: 'Moss Slime', art: 'slime', hue: '#57c46b', hp: [24, 30], moves: [['attack', 6], ['attack', 8], ['buff', 2]] },
  'thorn-bat': { name: 'Thorn Bat', art: 'bat', hue: '#8a6bd8', hp: [18, 24], moves: [['attack', 5], ['attack', 5], ['attack', 9]] },
  'grave-sprout': { name: 'Grave Sprout', art: 'sprout', hue: '#3f9e63', hp: [26, 34], moves: [['attack', 7], ['defend', 8], ['attack', 10]] },
  'cinder-imp': { name: 'Cinder Imp', art: 'imp', hue: '#e07a3f', hp: [22, 28], moves: [['attack', 8], ['debuff', 1], ['attack', 11]] },
  'bone-warden': { name: 'Bone Warden', art: 'skeleton', hue: '#d8d2c0', hp: [38, 46], moves: [['attack', 9], ['defend', 10], ['attack', 13]] },
  'moon-cultist': { name: 'Moon Cultist', art: 'cultist', hue: '#57c8ff', hp: [32, 40], moves: [['buff', 2], ['attack', 10], ['attack', 12]] },
  'briar-hound': { name: 'Briar Hound', art: 'hound', hue: '#7a9e3f', hp: [34, 42], moves: [['attack', 7], ['attack', 7], ['attack', 14]] },
  'glass-wraith': { name: 'Glass Wraith', art: 'wraith', hue: '#bdeaff', hp: [30, 38], moves: [['debuff', 1], ['attack', 12], ['attack', 9]] },
  // elites
  'elder-treant': { name: 'Elder Treant', art: 'treant', hue: '#4caf7d', hp: [86, 96], elite: true, moves: [['attack', 13], ['defend', 14], ['attack', 17], ['buff', 2]] },
  'ash-knight': { name: 'Ash Knight', art: 'knight', hue: '#e5484d', hp: [78, 88], elite: true, moves: [['attack', 15], ['attack', 9], ['defend', 12], ['attack', 19]] },
  'hex-mother': { name: 'Hex Mother', art: 'witch', hue: '#c46bd8', hp: [72, 82], elite: true, moves: [['debuff', 2], ['attack', 14], ['buff', 3], ['attack', 17]] },
  // boss
  'thornvault-heart': { name: 'THE THORNVAULT HEART', art: 'boss', hue: '#e5484d', hp: [185, 195], boss: true, moves: [['attack', 16], ['debuff', 1], ['attack', 21], ['defend', 18], ['buff', 2], ['attack', 25]] },
};

export const INTENT_LABEL = {
  attack: ['⚔️', 'ATTACK'],
  defend: ['🛡️', 'DEFEND'],
  buff: ['⬆️', 'EMPOWER'],
  debuff: ['🌫️', 'HEX'],
};

// Original SVG creature silhouettes, one per art key, tinted by hue.
export function enemyArt(art, hue) {
  const eye = '<circle cx="82" cy="88" r="7" fill="#ffe9a8"/><circle cx="118" cy="88" r="7" fill="#ffe9a8"/><circle cx="82" cy="88" r="3" fill="#1c1428"/><circle cx="118" cy="88" r="3" fill="#1c1428"/>';
  const bodies = {
    slime: `<path d="M25 165 Q20 80 100 62 Q180 80 175 165 Q100 182 25 165Z" fill="${hue}"/><path d="M55 78 Q100 40 140 72" stroke="#2e6b3e" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="62" cy="112" r="9" fill="#ffffff55"/><path d="M78 128 Q100 142 122 128" stroke="#1c1428" stroke-width="6" fill="none" stroke-linecap="round"/>${eye}`,
    bat: `<path d="M100 70 L20 30 Q34 84 12 108 Q52 104 66 132 L100 112 L134 132 Q148 104 188 108 Q166 84 180 30Z" fill="${hue}"/><ellipse cx="100" cy="112" rx="34" ry="44" fill="#3a2a5e"/><path d="M78 74 L70 44 L94 62 M122 74 L130 44 L106 62" fill="#3a2a5e"/><path d="M88 126 L94 140 L100 126 L106 140 L112 126" fill="#fff"/>${eye}`,
    sprout: `<path d="M62 175 Q58 105 100 96 Q142 105 138 175Z" fill="#5a4030"/><path d="M100 100 Q96 52 58 34 Q96 26 104 66 Q118 24 152 30 Q124 56 106 84" fill="${hue}"/><circle cx="100" cy="52" r="17" fill="#e5484d"/><circle cx="94" cy="46" r="5" fill="#ffffff88"/>${eye}<path d="M80 132 Q100 122 120 132" stroke="#ffe9a8" stroke-width="5" fill="none"/>`,
    imp: `<path d="M58 62 Q34 30 52 14 Q66 38 82 48 M142 62 Q166 30 148 14 Q134 38 118 48" fill="#8a3a1c"/><ellipse cx="100" cy="104" rx="46" ry="58" fill="${hue}"/><path d="M100 162 Q84 132 100 116 Q116 132 100 162" fill="#ffd23f"/>${eye}<path d="M76 128 Q100 146 124 128 L116 142 L100 132 L84 142Z" fill="#fff"/>`,
    skeleton: `<path d="M52 176 L66 104 L134 104 L148 176Z" fill="#4a4458"/><ellipse cx="100" cy="66" rx="42" ry="46" fill="${hue}"/><rect x="78" y="98" width="44" height="22" rx="7" fill="${hue}"/><circle cx="82" cy="66" r="11" fill="#1c1428"/><circle cx="118" cy="66" r="11" fill="#1c1428"/><circle cx="82" cy="66" r="4" fill="#57c8ff"/><circle cx="118" cy="66" r="4" fill="#57c8ff"/><path d="M88 104 v14 M100 104 v14 M112 104 v14" stroke="#1c1428" stroke-width="4"/><path d="M60 130 h80 M64 148 h72" stroke="#d8d2c0" stroke-width="7" stroke-linecap="round"/>`,
    cultist: `<path d="M100 16 Q150 52 146 176 L54 176 Q50 52 100 16Z" fill="#22406b"/><path d="M100 16 Q150 52 146 176 L118 176 Q122 70 100 16Z" fill="#2a528a"/><circle cx="100" cy="74" r="27" fill="#0e1a30"/><path d="M112 52 a24 24 0 1 0 8 38 a19 19 0 1 1 -8 -38" fill="${hue}"/><circle cx="100" cy="132" r="13" fill="none" stroke="#f2c14e" stroke-width="5"/>`,
    hound: `<ellipse cx="100" cy="122" rx="58" ry="42" fill="${hue}"/><circle cx="52" cy="92" r="30" fill="${hue}"/><path d="M36 70 L22 34 L56 54 M66 66 L76 30 L86 60" fill="#4a6b24"/><path d="M150 100 Q188 78 182 44" stroke="#4a6b24" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="44" cy="88" r="6" fill="#ffe9a8"/><path d="M26 104 Q44 116 62 106 L54 120 L40 110Z" fill="#fff"/><path d="M66 156 v22 M128 156 v22" stroke="#4a6b24" stroke-width="12" stroke-linecap="round"/>`,
    wraith: `<path d="M100 14 Q152 44 146 128 L128 104 L112 140 L96 108 L78 142 L62 106 L52 130 Q46 44 100 14Z" fill="${hue}" opacity=".88"/><circle cx="82" cy="76" r="9" fill="#123"/><circle cx="118" cy="76" r="9" fill="#123"/><ellipse cx="100" cy="108" rx="11" ry="17" fill="#123"/>`,
    treant: `<path d="M64 180 L74 92 L126 92 L136 180Z" fill="#5a4030"/><path d="M74 104 Q30 92 18 52 M126 104 Q170 92 182 52" stroke="#5a4030" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="100" cy="56" r="44" fill="${hue}"/><circle cx="62" cy="74" r="27" fill="#3f9e63"/><circle cx="140" cy="74" r="27" fill="#3f9e63"/>${eye}<path d="M82 122 Q100 112 118 122" stroke="#2e1c10" stroke-width="6" fill="none"/><circle cx="76" cy="40" r="6" fill="#e5484d"/><circle cx="126" cy="34" r="6" fill="#f2c14e"/>`,
    knight: `<path d="M56 180 L64 96 L136 96 L144 180Z" fill="#3a3f4a"/><path d="M64 96 L100 78 L136 96 L128 180 L72 180Z" fill="#565e6e"/><path d="M100 14 L132 40 L128 88 Q100 102 72 88 L68 40Z" fill="#8a93a5"/><path d="M100 14 Q126 0 142 18 Q118 24 104 34" fill="${hue}"/><rect x="78" y="56" width="44" height="9" rx="4" fill="#1c1428"/><circle cx="90" cy="60" r="3.5" fill="#ff7b7e"/><circle cx="110" cy="60" r="3.5" fill="#ff7b7e"/><path d="M100 104 l14 20 -14 20 -14 -20Z" fill="${hue}"/>`,
    witch: `<path d="M100 8 L142 84 L58 84Z" fill="#3a1c5e"/><ellipse cx="100" cy="88" rx="62" ry="13" fill="#4a2a6b"/><circle cx="100" cy="112" r="30" fill="#c9a6d8"/><path d="M62 180 Q70 132 100 128 Q130 132 138 180Z" fill="${hue}"/>${eye}<path d="M84 130 Q100 140 116 130" stroke="#5e1c4a" stroke-width="5" fill="none"/><circle cx="148" cy="140" r="17" fill="#9b6bff" opacity=".85"/><circle cx="142" cy="134" r="5" fill="#fff"/>`,
    boss: `<path d="M100 178 Q30 150 38 82 Q44 26 100 22 Q156 26 162 82 Q170 150 100 178Z" fill="#5e1220"/><path d="M100 178 Q30 150 38 82 Q44 26 100 22 Q156 26 162 82 Q170 150 100 178Z" fill="none" stroke="#e5484d" stroke-width="5"/><path d="M52 60 Q20 20 34 4 Q58 34 74 44 M148 60 Q180 20 166 4 Q142 34 126 44" fill="#2e6b3e"/><path d="M100 150 Q72 116 100 88 Q128 116 100 150" fill="#ff5a4e"/><path d="M100 136 Q86 116 100 102 Q114 116 100 136" fill="#ffd23f"/><circle cx="72" cy="66" r="9" fill="#ffe9a8"/><circle cx="128" cy="66" r="9" fill="#ffe9a8"/><circle cx="72" cy="66" r="4" fill="#1c1428"/><circle cx="128" cy="66" r="4" fill="#1c1428"/><path d="M64 44 L86 56 M136 44 L114 56" stroke="#1c1428" stroke-width="7" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 200 190" role="img">${bodies[art] || bodies.slime}</svg>`;
}

// The hero: a thorn-cloaked keeper with a lantern.
export function heroArt() {
  return `<svg viewBox="0 0 200 230" role="img">
  <path d="M100 26 Q146 58 140 210 L60 210 Q54 58 100 26Z" fill="#1e4d38"/>
  <path d="M100 26 Q146 58 140 210 L112 210 Q116 84 100 26Z" fill="#2a6b4c"/>
  <circle cx="100" cy="72" r="29" fill="#0e2a1e"/>
  <circle cx="89" cy="70" r="5" fill="#ffe9a8"/><circle cx="111" cy="70" r="5" fill="#ffe9a8"/>
  <path d="M64 44 Q100 12 136 44" stroke="#f2c14e" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M72 128 Q100 112 128 128 L122 168 Q100 156 78 168Z" fill="#f2c14e"/>
  <path d="M138 118 L164 150" stroke="#8a6a35" stroke-width="7" stroke-linecap="round"/>
  <rect x="150" y="146" width="30" height="40" rx="7" fill="#3a2a12" stroke="#f2c14e" stroke-width="4"/>
  <circle cx="165" cy="166" r="10" fill="#ffd23f"/>
  <path d="M40 210 Q100 188 160 210 L160 222 L40 222Z" fill="#123524"/>
  </svg>`;
}
