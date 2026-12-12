// Card pool, relics and potions for Thornvault.
// A card definition is data; combat.js resolves the numbers. `up` is merged
// over the base definition when a card is upgraded at a rest site.

export const CARD_POOL = [
  // starter
  { id: 'thorn-jab', name: 'Thorn Jab', type: 'attack', rarity: 'starter', cost: 1, icon: '🌿', dmg: 6, up: { dmg: 9 } },
  { id: 'bark-guard', name: 'Bark Guard', type: 'skill', rarity: 'starter', cost: 1, icon: '🪵', block: 5, up: { block: 8 } },
  { id: 'ember-dart', name: 'Ember Dart', type: 'attack', rarity: 'starter', cost: 1, icon: '🔥', dmg: 4, poison: 2, up: { dmg: 6, poison: 3 } },
  { id: 'moon-sip', name: 'Moon Sip', type: 'skill', rarity: 'starter', cost: 1, icon: '🌙', block: 4, draw: 1, up: { block: 7, draw: 1 } },
  // common attacks
  { id: 'briar-flurry', name: 'Briar Flurry', type: 'attack', rarity: 'common', cost: 1, icon: '🌵', dmg: 3, hits: 3, up: { dmg: 4 } },
  { id: 'stone-slam', name: 'Stone Slam', type: 'attack', rarity: 'common', cost: 2, icon: '🪨', dmg: 14, up: { dmg: 19 } },
  { id: 'venom-fang', name: 'Venom Fang', type: 'attack', rarity: 'common', cost: 1, icon: '🐍', dmg: 5, poison: 4, up: { dmg: 7, poison: 6 } },
  { id: 'sweeping-vine', name: 'Sweeping Vine', type: 'attack', rarity: 'common', cost: 1, icon: '🍃', dmg: 6, aoe: true, up: { dmg: 9 } },
  { id: 'cinder-arc', name: 'Cinder Arc', type: 'attack', rarity: 'common', cost: 2, icon: '☄️', dmg: 10, aoe: true, up: { dmg: 14 } },
  { id: 'glass-shard', name: 'Glass Shard', type: 'attack', rarity: 'common', cost: 0, icon: '💎', dmg: 4, up: { dmg: 7 } },
  { id: 'root-snare', name: 'Root Snare', type: 'attack', rarity: 'common', cost: 1, icon: '🪢', dmg: 7, weak: 2, up: { dmg: 10, weak: 3 } },
  { id: 'marked-prey', name: 'Marked Prey', type: 'attack', rarity: 'common', cost: 1, icon: '🎯', dmg: 5, vuln: 2, up: { dmg: 8, vuln: 3 } },
  // common skills
  { id: 'ironbark', name: 'Ironbark', type: 'skill', rarity: 'common', cost: 2, icon: '🌳', block: 13, up: { block: 18 } },
  { id: 'quickstep', name: 'Quickstep', type: 'skill', rarity: 'common', cost: 0, icon: '💨', block: 3, draw: 1, up: { block: 5, draw: 1 } },
  { id: 'sap-draught', name: 'Sap Draught', type: 'skill', rarity: 'common', cost: 1, icon: '🍯', heal: 5, exhaust: true, up: { heal: 9 } },
  { id: 'spore-cloud', name: 'Spore Cloud', type: 'skill', rarity: 'common', cost: 1, icon: '🍄', poison: 3, aoe: true, up: { poison: 5 } },
  { id: 'second-wind', name: 'Second Wind', type: 'skill', rarity: 'common', cost: 1, icon: '🌬️', draw: 2, up: { draw: 3 } },
  { id: 'thornmail', name: 'Thornmail', type: 'skill', rarity: 'common', cost: 1, icon: '🦔', block: 6, thorns: 3, up: { block: 9, thorns: 5 } },
  // uncommon
  { id: 'sunfall', name: 'Sunfall', type: 'attack', rarity: 'uncommon', cost: 2, icon: '☀️', dmg: 9, hits: 2, up: { dmg: 12 } },
  { id: 'grave-bloom', name: 'Grave Bloom', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🥀', dmg: 8, heal: 3, up: { dmg: 11, heal: 5 } },
  { id: 'wisp-light', name: 'Wisp Light', type: 'skill', rarity: 'uncommon', cost: 0, icon: '✨', energy: 1, draw: 1, exhaust: true, up: { energy: 2, draw: 1 } },
  { id: 'deep-roots', name: 'Deep Roots', type: 'skill', rarity: 'uncommon', cost: 1, icon: '🌱', block: 8, strength: 1, up: { block: 11, strength: 2 } },
  { id: 'echo-blade', name: 'Echo Blade', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🗡️', dmg: 5, hits: 2, draw: 1, up: { dmg: 7 } },
  { id: 'frost-ward', name: 'Frost Ward', type: 'skill', rarity: 'uncommon', cost: 1, icon: '❄️', block: 7, weak: 1, aoe: true, up: { block: 10, weak: 2 } },
  { id: 'blood-pact', name: 'Blood Pact', type: 'skill', rarity: 'uncommon', cost: 0, icon: '🩸', selfDmg: 3, draw: 3, exhaust: true, up: { selfDmg: 3, draw: 4 } },
  { id: 'midas-touch', name: 'Midas Touch', type: 'attack', rarity: 'uncommon', cost: 1, icon: '🪙', dmg: 9, gold: 12, up: { dmg: 13, gold: 18 } },
  // powers
  { id: 'heart-of-thorns', name: 'Heart of Thorns', type: 'power', rarity: 'uncommon', cost: 1, icon: '💚', thorns: 4, up: { thorns: 7 } },
  { id: 'ember-heart', name: 'Ember Heart', type: 'power', rarity: 'uncommon', cost: 1, icon: '❤️‍🔥', strength: 2, up: { strength: 3 } },
  { id: 'moonlit-grove', name: 'Moonlit Grove', type: 'power', rarity: 'rare', cost: 2, icon: '🌕', regen: 3, up: { regen: 5 } },
  { id: 'storm-crown', name: 'Storm Crown', type: 'power', rarity: 'rare', cost: 2, icon: '👑', energyPerTurn: 1, up: { energyPerTurn: 1, draw: 1 } },
  // rare
  { id: 'worldtree-spear', name: 'Worldtree Spear', type: 'attack', rarity: 'rare', cost: 3, icon: '🌲', dmg: 30, up: { dmg: 42 } },
  { id: 'starfall', name: 'Starfall', type: 'attack', rarity: 'rare', cost: 2, icon: '🌠', dmg: 12, aoe: true, vuln: 1, up: { dmg: 17, vuln: 2 } },
  { id: 'phoenix-bloom', name: 'Phoenix Bloom', type: 'skill', rarity: 'rare', cost: 2, icon: '🌺', heal: 14, block: 10, exhaust: true, up: { heal: 20, block: 14 } },
  { id: 'time-thorn', name: 'Time Thorn', type: 'skill', rarity: 'rare', cost: 1, icon: '⏳', draw: 2, energy: 1, up: { draw: 3, energy: 1 } },
  { id: 'devour', name: 'Devour', type: 'attack', rarity: 'rare', cost: 2, icon: '🦷', dmg: 16, heal: 8, exhaust: true, up: { dmg: 22, heal: 12 } },
];

export const RELICS = [
  { id: 'amber-acorn', name: 'Amber Acorn', icon: '🌰', text: 'Start each combat with 8 Block.' },
  { id: 'sun-censer', name: 'Sun Censer', icon: '🏮', text: '+1 Energy on your first turn.' },
  { id: 'wolf-fang', name: 'Wolf Fang', icon: '🐺', text: 'Start each combat with 1 Strength.' },
  { id: 'dew-chalice', name: 'Dew Chalice', icon: '🏆', text: 'Heal 4 HP after each combat.' },
  { id: 'gilded-compass', name: 'Gilded Compass', icon: '🧭', text: 'Gain 25% more gold.' },
  { id: 'tortoise-heart', name: 'Tortoise Heart', icon: '🐢', text: '+12 Max HP, heal 12.' },
  { id: 'owl-feather', name: 'Owl Feather', icon: '🦉', text: 'Draw 1 extra card on turn 1.' },
  { id: 'briar-circlet', name: 'Briar Circlet', icon: '⭕', text: 'Start each combat with 3 Thorns.' },
  { id: 'phoenix-egg', name: 'Phoenix Egg', icon: '🥚', text: 'Revive once at 30% HP instead of dying.' },
  { id: 'star-lantern', name: 'Star Lantern', icon: '🔦', text: 'Every 3rd turn, gain 1 Energy.' },
];

export const POTIONS = [
  { id: 'heal', name: 'Ruby Draught', icon: '🧪', text: 'Heal 14 HP.' },
  { id: 'block', name: 'Stone Tonic', icon: '🍶', text: 'Gain 14 Block.' },
  { id: 'strength', name: 'Giant Serum', icon: '⚗️', text: 'Gain 2 Strength.' },
  { id: 'energy', name: 'Lightning Flask', icon: '⚡', text: 'Gain 2 Energy.' },
];

const byId = new Map(CARD_POOL.map((c) => [c.id, c]));
export function cardDef(id) { return byId.get(id); }

// Effective numbers for a card instance ({id, up}).
export function cardStats(inst) {
  const base = byId.get(inst.id);
  return inst.up ? { ...base, ...base.up, name: `${base.name}+` } : base;
}

// Human rules text, generated from the numbers so upgrades stay honest.
export function cardText(inst) {
  const s = cardStats(inst);
  const parts = [];
  if (s.dmg) parts.push(`Deal <b>${s.dmg}</b> damage${s.hits > 1 ? ` <b>${s.hits}</b> times` : ''}${s.aoe ? ' to <b>ALL</b> enemies' : ''}.`);
  if (s.block) parts.push(`Gain <b>${s.block}</b> Block.`);
  if (s.poison) parts.push(`Apply <b>${s.poison}</b> Poison${s.aoe && !s.dmg ? ' to ALL' : ''}.`);
  if (s.vuln) parts.push(`Apply <b>${s.vuln}</b> Vulnerable${s.aoe ? ' to ALL' : ''}.`);
  if (s.weak) parts.push(`Apply <b>${s.weak}</b> Weak${s.aoe && !s.dmg ? ' to ALL' : ''}.`);
  if (s.draw) parts.push(`Draw <b>${s.draw}</b> card${s.draw > 1 ? 's' : ''}.`);
  if (s.energy) parts.push(`Gain <b>${s.energy}</b> Energy.`);
  if (s.energyPerTurn) parts.push(`Gain <b>${s.energyPerTurn}</b> Energy each turn.`);
  if (s.strength) parts.push(`Gain <b>${s.strength}</b> Strength.`);
  if (s.thorns) parts.push(`Gain <b>${s.thorns}</b> Thorns.`);
  if (s.regen) parts.push(`Heal <b>${s.regen}</b> HP each turn.`);
  if (s.heal) parts.push(`Heal <b>${s.heal}</b> HP.`);
  if (s.gold) parts.push(`Gain <b>${s.gold}</b> gold.`);
  if (s.selfDmg) parts.push(`Lose <b>${s.selfDmg}</b> HP.`);
  if (s.exhaust) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}

let uid = 1;
export function makeCard(id, up = false) { return { uid: uid++, id, up }; }

export function starterDeck() {
  return [
    ...Array.from({ length: 4 }, () => makeCard('thorn-jab')),
    ...Array.from({ length: 4 }, () => makeCard('bark-guard')),
    makeCard('ember-dart'),
    makeCard('moon-sip'),
  ];
}
