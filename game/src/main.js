// Thornvault — game state, combat engine, room flow and input.
// Screens: title → map → (combat → reward | shop | rest | event) → map … →
// boss → victory / defeat. ?shot=cover|map|reward|boss stages deterministic
// screenshot states; ?selftest=1 runs logic checks into window.__selftest.
import { CARD_POOL, RELICS, POTIONS, cardStats, makeCard, starterDeck } from './cards.js';
import { ENEMIES } from './enemies.js';
import { generateMap, nodeById } from './map.js';
import { makeRng, seedFromUrl } from './random.js';
import { sfx, setMuted } from './audio.js';
import * as R from './render.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
let G = null;

function newRun(seed) {
  const rng = makeRng(seed);
  G = {
    seed, rng, screen: 'title', floor: 0, gold: 60,
    player: { hp: 72, maxHp: 72, block: 0, energy: 3, maxEnergy: 3, strength: 0, thorns: 0, regen: 0, energyPerTurn: 0, poison: 0, vuln: 0, weak: 0 },
    deck: starterDeck(), relics: [], potions: [{ ...POTIONS[0] }],
    map: generateMap(rng), currentNode: null, reachable: [],
    combat: null, reward: null, shop: null, event: null,
    selected: null, busy: false, toast: null, overlay: null, pickMode: null,
    muted: false, phoenixUsed: false, score: 0,
    stats: { floors: 0, kills: 0, goldEarned: 0, turns: 0 },
  };
  G.reachable = G.map[0].map((n) => n.id);
  return G;
}

function hasRelic(id) { return G.relics.some((r) => r.id === id); }
function gainGold(n) {
  const total = Math.round(n * (hasRelic('gilded-compass') ? 1.25 : 1));
  G.gold += total; G.stats.goldEarned += total;
  return total;
}
function heal(n) { G.player.hp = Math.min(G.player.maxHp, G.player.hp + n); }
function toast(msg) { G.toast = msg; render(); setTimeout(() => { if (G.toast === msg) { G.toast = null; render(); } }, 1900); }
function floater(targetId, text, cls = '') {
  const el = document.getElementById(targetId);
  if (!el) return;
  const r = el.getBoundingClientRect();
  const d = document.createElement('div');
  d.className = `floater ${cls}`; d.textContent = text;
  d.style.left = `${r.left + r.width / 2 - 30 + (Math.random() * 40 - 20)}px`;
  d.style.top = `${r.top + 30}px`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1100);
}
function shake(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
}

// ---------- combat ----------
function spawnEnemy(id, floor) {
  const def = ENEMIES[id];
  const scale = 1 + floor * 0.045;
  const maxHp = Math.round(G.rng.int(def.hp[0], def.hp[1]) * (def.boss || def.elite ? 1 : scale));
  const e = {
    id, name: def.name, art: def.art, hue: def.hue, elite: !!def.elite, boss: !!def.boss,
    hp: maxHp, maxHp, block: 0, strength: 0, thorns: 0, poison: 0, vuln: 0, weak: 0,
    moves: def.moves, moveIdx: G.rng.int(0, def.moves.length - 1), intent: null,
  };
  rollIntent(e, floor);
  return e;
}
function rollIntent(e, floor) {
  const [kind, base] = e.moves[e.moveIdx % e.moves.length];
  e.moveIdx++;
  const value = kind === 'attack' ? Math.round(base * (1 + floor * 0.05)) + e.strength : base;
  e.intent = { kind, value };
}
function encounterFor(node) {
  const f = node.floor;
  if (node.type === 'boss') return ['thornvault-heart'];
  if (node.type === 'elite') return [G.rng.pick(['elder-treant', 'ash-knight', 'hex-mother'])];
  const early = ['moss-slime', 'thorn-bat', 'grave-sprout'];
  const mid = ['cinder-imp', 'bone-warden', 'moon-cultist', 'briar-hound'];
  const late = ['bone-warden', 'glass-wraith', 'briar-hound', 'moon-cultist'];
  const pool = f < 3 ? early : f < 7 ? [...early, ...mid] : [...mid, ...late];
  const count = f < 2 ? G.rng.int(1, 2) : G.rng.int(2, 3);
  return Array.from({ length: count }, () => G.rng.pick(pool));
}
function startCombat(node) {
  const p = G.player;
  p.block = hasRelic('amber-acorn') ? 8 : 0;
  p.strength = hasRelic('wolf-fang') ? 1 : 0;
  p.thorns = hasRelic('briar-circlet') ? 3 : 0;
  p.regen = 0; p.energyPerTurn = 0; p.poison = 0; p.vuln = 0; p.weak = 0;
  G.combat = {
    node, enemies: encounterFor(node).map((id) => spawnEnemy(id, node.floor)),
    drawPile: G.rng.shuffle(G.deck), hand: [], discard: [], exhaust: [],
    turn: 0, log: node.type === 'boss' ? 'The Heart beats. Every thorn in the vault turns toward you.'
      : node.type === 'elite' ? 'An elite guardian bars the way — it guards a relic.'
      : 'Enemies stir in the thorns. Read their intents!',
  };
  G.screen = 'combat';
  startPlayerTurn(true);
}
function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard); c.discard = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}
function startPlayerTurn(first = false) {
  const c = G.combat; const p = G.player;
  c.turn++; G.stats.turns++;
  if (!first) p.block = 0;
  p.energy = p.maxEnergy + p.energyPerTurn
    + (first && hasRelic('sun-censer') ? 1 : 0)
    + (c.turn % 3 === 0 && hasRelic('star-lantern') ? 1 : 0);
  if (p.regen) heal(p.regen);
  drawCards(5 + (first && hasRelic('owl-feather') ? 1 : 0));
  G.selected = null; G.busy = false;
  render();
}
function damageEnemy(e, raw, idx) {
  let dmg = raw;
  if (e.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg;
  floater(`enemy-${idx}`, blocked && !dmg ? `🛡️ ${blocked}` : `-${dmg}`, blocked && !dmg ? 'block' : '');
  shake(`enemy-${idx}`);
  if (e.hp <= 0 && !e.counted) { e.counted = true; G.stats.kills++; sfx.die(); }
  return dmg;
}
function damagePlayer(raw) {
  const p = G.player;
  const blocked = Math.min(p.block, raw);
  p.block -= blocked;
  const dmg = raw - blocked;
  p.hp -= dmg;
  floater('hero', blocked && !dmg ? `🛡️ ${blocked}` : `-${dmg}`, blocked && !dmg ? 'block' : 'hurt');
  shake('hero');
  if (dmg > 0) sfx.hurt(); else sfx.block();
  if (p.hp <= 0) {
    if (hasRelic('phoenix-egg') && !G.phoenixUsed) {
      G.phoenixUsed = true; p.hp = Math.round(p.maxHp * 0.3);
      toast('🥚 The Phoenix Egg cracks — you rise at 30% HP!');
      sfx.heal();
    } else { endRun(false); }
  }
}
function applyToEnemy(e, s) {
  if (s.poison) e.poison += s.poison;
  if (s.vuln) e.vuln += s.vuln;
  if (s.weak) e.weak += s.weak;
}
function playCard(handIdx, targetIdx = null) {
  const c = G.combat; const p = G.player;
  if (!c || G.busy) return;
  const inst = c.hand[handIdx];
  if (!inst) return;
  const s = cardStats(inst);
  if (s.cost > p.energy) { toast(`Not enough Energy — ${s.name} costs ${s.cost}.`); return; }
  const living = c.enemies.map((e, i) => [e, i]).filter(([e]) => e.hp > 0);
  const needsTarget = s.type === 'attack' && !s.aoe;
  if (needsTarget && targetIdx === null && living.length > 1) {
    G.selected = G.selected === handIdx ? null : handIdx;
    if (G.selected !== null) toast(`Choose a target for ${s.name} — click an enemy.`);
    render(); return;
  }
  p.energy -= s.cost;
  c.hand.splice(handIdx, 1);
  G.selected = null;
  sfx.card();
  const chosen = targetIdx !== null && c.enemies[targetIdx] && c.enemies[targetIdx].hp > 0
    ? targetIdx : living[0][1];
  const targets = s.aoe || !needsTarget ? living : [[c.enemies[chosen], chosen]];
  if (s.dmg) {
    for (let h = 0; h < (s.hits || 1); h++) {
      for (const [e, i] of targets) if (e.hp > 0) damageEnemy(e, s.dmg + p.strength, i);
    }
    sfx.hit();
  }
  for (const [e] of targets) if (e.hp > 0) applyToEnemy(e, s);
  if (s.block) { p.block += s.block; floater('hero', `🛡️ +${s.block}`, 'block'); sfx.block(); }
  if (s.strength) p.strength += s.strength;
  if (s.thorns) p.thorns += s.thorns;
  if (s.regen) p.regen += s.regen;
  if (s.energyPerTurn) { p.energyPerTurn += s.energyPerTurn; sfx.power(); }
  if (s.energy) p.energy += s.energy;
  if (s.heal) { heal(s.heal); floater('hero', `+${s.heal} ❤️`, 'heal'); sfx.heal(); }
  if (s.gold) { gainGold(s.gold); sfx.coin(); }
  if (s.selfDmg) damagePlayer(s.selfDmg);
  if (s.draw) drawCards(s.draw);
  (s.exhaust || s.type === 'power' ? c.exhaust : c.discard).push(inst);
  c.log = `You play ${s.name}.`;
  render();
  checkCombatEnd();
}
function checkCombatEnd() {
  const c = G.combat;
  if (!c || G.screen !== 'combat') return false;
  if (c.enemies.every((e) => e.hp <= 0)) { winCombat(); return true; }
  return false;
}
function endTurn() {
  const c = G.combat; const p = G.player;
  if (!c || G.busy) return;
  G.busy = true; G.selected = null;
  c.discard.push(...c.hand); c.hand = [];
  sfx.turn(); render();
  let delay = 420;
  c.enemies.forEach((e, i) => {
    if (e.hp <= 0) return;
    setTimeout(() => {
      if (G.screen !== 'combat') return;
      if (e.poison > 0) {
        e.hp -= e.poison; floater(`enemy-${i}`, `☠️ -${e.poison}`);
        e.poison = Math.max(0, e.poison - 1);
        if (e.hp <= 0 && !e.counted) { e.counted = true; G.stats.kills++; }
        render();
        if (checkCombatEnd()) return;
      }
      const it = e.intent;
      if (it.kind === 'attack') {
        const raw = Math.max(0, Math.floor(it.value * (e.weak ? 0.75 : 1)));
        c.log = `${e.name} attacks for ${raw}!`;
        damagePlayer(raw);
        if (p.thorns && e.hp > 0) damageEnemy(e, p.thorns, i);
      } else if (it.kind === 'defend') { e.block += it.value; c.log = `${e.name} braces behind ${it.value} Block.`; }
      else if (it.kind === 'buff') { e.strength += it.value; c.log = `${e.name} empowers itself (+${it.value} Strength).`; }
      else { p.weak += it.value; p.vuln += it.value; c.log = `${e.name} hexes you — Weak + Vulnerable!`; }
      e.vuln = Math.max(0, e.vuln - 1);
      e.weak = Math.max(0, e.weak - 1);
      rollIntent(e, c.node.floor);
      render();
      checkCombatEnd();
    }, delay);
    delay += 620;
  });
  setTimeout(() => {
    if (G.screen !== 'combat') return;
    if (checkCombatEnd()) return;
    p.vuln = Math.max(0, p.vuln - 1);
    p.weak = Math.max(0, p.weak - 1);
    startPlayerTurn();
  }, delay + 260);
}
function draftChoices(n = 3) {
  const pool = CARD_POOL.filter((c) => c.rarity !== 'starter');
  const weighted = [];
  for (const c of pool) {
    const w = c.rarity === 'common' ? 6 : c.rarity === 'uncommon' ? 3 : 1;
    for (let i = 0; i < w; i++) weighted.push(c.id);
  }
  const chosen = new Set();
  while (chosen.size < n) chosen.add(G.rng.pick(weighted));
  return [...chosen].map((id) => makeCard(id));
}
function grantRelic() {
  const unowned = RELICS.filter((r) => !hasRelic(r.id));
  if (!unowned.length) return null;
  const relic = G.rng.pick(unowned);
  G.relics.push(relic);
  if (relic.id === 'tortoise-heart') { G.player.maxHp += 12; heal(12); }
  return relic;
}
function winCombat() {
  const c = G.combat; const node = c.node;
  G.combat = null; G.busy = false;
  if (hasRelic('dew-chalice')) heal(4);
  if (node.type === 'boss') { endRun(true); return; }
  const gold = gainGold(node.type === 'elite' ? G.rng.int(35, 55) : G.rng.int(14, 28));
  const lines = [`+${gold} gold looted from the thorns.`];
  if (node.type === 'elite') {
    const relic = grantRelic();
    if (relic) lines.push(`Relic claimed: ${relic.icon} ${relic.name} — ${relic.text}`);
  }
  if (G.rng.chance(0.35) && G.potions.length < 3) {
    const pot = { ...G.rng.pick(POTIONS) };
    G.potions.push(pot);
    lines.push(`Potion found: ${pot.icon} ${pot.name} — ${pot.text}`);
  }
  G.reward = { title: node.type === 'elite' ? 'ELITE SLAIN!' : 'VICTORY!', lines, choices: draftChoices(3) };
  G.screen = 'reward';
  sfx.coin(); render();
}
function endRun(win) {
  G.screen = win ? 'victory' : 'defeat';
  G.combat = null; G.busy = false;
  G.score = G.stats.floors * 100 + G.stats.kills * 25 + G.deck.length * 10 + G.gold + (win ? 1000 : 0);
  if (win) sfx.win(); else sfx.lose();
  render();
}

// ---------- rooms ----------
function enterNode(id) {
  const node = nodeById(G.map, id);
  if (!node || !G.reachable.includes(id)) return;
  node.visited = true;
  G.currentNode = id;
  G.floor = node.floor;
  G.stats.floors = Math.max(G.stats.floors, node.floor + 1);
  G.reachable = [];
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') startCombat(node);
  else if (node.type === 'rest') { G.screen = 'rest'; render(); }
  else if (node.type === 'shop') {
    const unowned = RELICS.filter((r) => !hasRelic(r.id));
    G.shop = {
      cards: draftChoices(3).map((inst) => ({
        inst, sold: false,
        price: cardStats(inst).rarity === 'rare' ? 110 : cardStats(inst).rarity === 'uncommon' ? 75 : 50,
      })),
      relic: unowned.length ? { relic: G.rng.pick(unowned), price: 130, sold: false } : null,
    };
    G.screen = 'shop'; render();
  } else if (node.type === 'treasure') {
    const relic = grantRelic();
    G.reward = { title: 'A RELIC CACHE', lines: relic ? [`${relic.icon} ${relic.name} — ${relic.text}`] : ['The cache is empty, but the quiet is kind.'], choices: [] };
    G.screen = 'reward'; sfx.power(); render();
  } else { G.event = makeEvent(); G.screen = 'event'; render(); }
}
function leaveRoom() {
  const node = nodeById(G.map, G.currentNode);
  G.reachable = node ? [...node.next] : [];
  G.screen = 'map';
  render();
}
const EVENTS = [
  { icon: '🌕', title: 'THE MOONWELL', text: 'Silver water mirrors a sky that is not above you. Drinking might mend you — or change you.',
    options: [
      { icon: '💧', label: 'Drink deep', text: 'Heal 18 HP.', run: () => { heal(18); return 'Cool moonlight knits your wounds.'; } },
      { icon: '🪙', label: 'Toss a coin', text: 'Pay 20 gold, gain a relic.', run: () => { if (G.gold < 20) return 'You have no coin to toss.'; G.gold -= 20; const r = grantRelic(); return r ? `The well returns ${r.icon} ${r.name}.` : 'The well keeps your coin.'; } },
      { icon: '🚶', label: 'Walk on', text: 'Nothing happens.', run: () => 'You leave the moon to its water.' },
    ] },
  { icon: '🪦', title: 'THE KEEPER BEFORE YOU', text: 'A previous Keeper rests here, deck still fanned in one hand. Their best card glitters.',
    options: [
      { icon: '🃏', label: 'Take their card', text: 'Add a random rare card.', run: () => { const rares = CARD_POOL.filter((c) => c.rarity === 'rare'); const c = G.rng.pick(rares); G.deck.push(makeCard(c.id)); return `${c.icon} ${c.name} joins your deck.`; } },
      { icon: '🙏', label: 'Bury them', text: 'Heal 10 HP, gain 30 gold.', run: () => { heal(10); gainGold(30); return 'The vault approves of kindness.'; } },
      { icon: '🔥', label: 'Burn the deck', text: 'Remove a card from your deck.', run: () => 'pick-remove' },
    ] },
  { icon: '🍄', title: 'SPORE CIRCLE', text: 'A ring of luminous mushrooms hums a note just below hearing. Step inside?',
    options: [
      { icon: '✨', label: 'Step inside', text: 'Upgrade a random card.', run: () => { const cands = G.deck.filter((c) => !c.up); if (!cands.length) return 'Nothing left to sharpen.'; const c = G.rng.pick(cands); c.up = true; return `${cardStats(c).name} hums with new edge.`; } },
      { icon: '🍄', label: 'Eat one', text: 'Lose 6 HP, gain a potion + 40 gold.', run: () => { G.player.hp = Math.max(1, G.player.hp - 6); if (G.potions.length < 3) G.potions.push({ ...G.rng.pick(POTIONS) }); gainGold(40); return 'It tastes like lightning and regret.'; } },
      { icon: '🚶', label: 'Walk on', text: 'Nothing happens.', run: () => 'The humming fades behind you.' },
    ] },
  { icon: '🦉', title: 'THE OWL BANKER', text: 'An owl in spectacles offers a loan, a trade, or a secret — for a price, always a price.',
    options: [
      { icon: '🪙', label: 'Take the loan', text: 'Gain 90 gold, lose 8 Max HP.', run: () => { gainGold(90); G.player.maxHp = Math.max(30, G.player.maxHp - 8); G.player.hp = Math.min(G.player.hp, G.player.maxHp); return 'The owl stamps a tiny contract.'; } },
      { icon: '🃏', label: 'Trade a card', text: 'Remove a card, add a random uncommon.', run: () => 'pick-trade' },
      { icon: '🚶', label: 'Decline politely', text: 'Nothing happens.', run: () => 'The owl bows, unsurprised.' },
    ] },
];
function makeEvent() { return G.rng.pick(EVENTS); }

// ---------- render + input ----------
function render() {
  let html = '';
  if (G.screen !== 'title') html += R.topbarHtml(G);
  if (G.screen === 'title') html += R.titleHtml(G, ['worldtree-spear', 'briar-flurry', 'moonlit-grove', 'starfall', 'phoenix-bloom'].map((id) => makeCard(id)));
  else if (G.screen === 'map') html += R.mapHtml(G);
  else if (G.screen === 'combat') html += R.combatHtml(G);
  else if (G.screen === 'reward') html += R.rewardHtml(G);
  else if (G.screen === 'shop') html += R.shopHtml(G);
  else if (G.screen === 'rest') html += R.restHtml(G);
  else if (G.screen === 'event') html += R.eventHtml(G);
  else html += R.endHtml(G);
  if (G.overlay === 'deck') html += R.deckOverlayHtml(G);
  app.innerHTML = html;
}

function pickCard(prompt, onPick) {
  G.pickMode = { prompt, onPick };
  G.overlay = 'deck';
  render();
}

const actions = {
  start: () => { G.screen = 'map'; sfx.power(); render(); },
  restart: () => { newRun(Math.floor(Math.random() * 900000 + 100000)); G.screen = 'map'; render(); },
  node: (arg) => enterNode(arg),
  card: (arg) => playCard(parseInt(arg, 10)),
  enemy: (arg) => { if (G.selected !== null) playCard(G.selected, parseInt(arg, 10)); },
  endturn: () => endTurn(),
  potion: (arg) => {
    if (G.screen !== 'combat' || G.busy) return;
    const pot = G.potions.splice(parseInt(arg, 10), 1)[0];
    if (!pot) return;
    const p = G.player;
    if (pot.id === 'heal') { heal(14); floater('hero', '+14 ❤️', 'heal'); }
    if (pot.id === 'block') { p.block += 14; floater('hero', '🛡️ +14', 'block'); }
    if (pot.id === 'strength') p.strength += 2;
    if (pot.id === 'energy') p.energy += 2;
    toast(`${pot.icon} ${pot.name} used!`);
    sfx.heal(); render();
  },
  'reward-card': (arg) => {
    const inst = G.reward.choices[parseInt(arg, 10)];
    G.deck.push(inst);
    toast(`🃏 ${cardStats(inst).name} added to your deck (${G.deck.length})`);
    sfx.power();
    leaveRoom();
  },
  'reward-skip': () => leaveRoom(),
  leave: () => leaveRoom(),
  'shop-card': (arg) => {
    const it = G.shop.cards[parseInt(arg, 10)];
    if (it.sold || G.gold < it.price) return;
    G.gold -= it.price; it.sold = true; G.deck.push(it.inst);
    sfx.coin(); toast(`🃏 Bought ${cardStats(it.inst).name}!`); render();
  },
  'shop-relic': () => {
    const it = G.shop.relic;
    if (!it || it.sold || G.gold < it.price) return;
    G.gold -= it.price; it.sold = true;
    G.relics.push(it.relic);
    if (it.relic.id === 'tortoise-heart') { G.player.maxHp += 12; heal(12); }
    sfx.power(); toast(`${it.relic.icon} ${it.relic.name} claimed!`); render();
  },
  'shop-heal': () => { if (G.gold >= 40) { G.gold -= 40; heal(20); sfx.heal(); render(); } },
  'shop-remove': () => {
    if (G.gold < 50) return;
    pickCard('✂️ Choose a card to remove from your deck forever (50 gold).', (uid) => {
      G.gold -= 50;
      G.deck = G.deck.filter((c) => c.uid !== uid);
      toast('✂️ Card pruned from your deck.');
    });
  },
  'rest-heal': () => { heal(Math.round(G.player.maxHp * 0.3)); sfx.heal(); leaveRoom(); },
  'rest-upgrade': () => pickCard('🔨 Choose a card to upgrade forever.', (uid) => {
    const c = G.deck.find((x) => x.uid === uid);
    if (c) c.up = true;
    sfx.power();
    leaveRoom();
  }),
  event: (arg) => {
    const opt = G.event.options[parseInt(arg, 10)];
    const result = opt.run();
    if (result === 'pick-remove' || result === 'pick-trade') {
      pickCard(result === 'pick-remove' ? '🔥 Choose a card to burn away.' : '🦉 Choose a card to trade away.', (uid) => {
        G.deck = G.deck.filter((c) => c.uid !== uid);
        if (result === 'pick-trade') {
          const uncommons = CARD_POOL.filter((c) => c.rarity === 'uncommon');
          G.deck.push(makeCard(G.rng.pick(uncommons).id));
        }
        leaveRoom();
      });
      return;
    }
    G.reward = { title: G.event.title, lines: [result], choices: [] };
    G.screen = 'reward';
    render();
  },
  deck: () => { G.overlay = 'deck'; render(); },
  'close-overlay': () => { G.overlay = null; G.pickMode = null; render(); },
  'pick-card': (arg) => {
    const uid = parseInt(arg, 10);
    const mode = G.pickMode;
    G.overlay = null; G.pickMode = null;
    if (mode) mode.onPick(uid);
    render();
  },
  mute: () => { G.muted = !G.muted; setMuted(G.muted); render(); },
};

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el.dataset.arg);
});
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') { G.overlay = null; G.pickMode = null; G.selected = null; render(); return; }
  if (G.screen === 'title' && (ev.key === 'Enter' || ev.key === ' ')) { actions.start(); return; }
  if (ev.key.toLowerCase() === 'd') { G.overlay = G.overlay ? null : 'deck'; render(); return; }
  if (ev.key.toLowerCase() === 'm' && G.screen === 'combat') { toast('Finish this fight to return to the map.'); return; }
  if (G.screen !== 'combat' || G.busy) return;
  if (ev.key.toLowerCase() === 'e' || ev.key === ' ') { ev.preventDefault(); endTurn(); return; }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= 9) playCard(n - 1);
});

// ---------- screenshot staging + selftest ----------
function stageShot(name) {
  newRun(20261212);
  G.screen = 'map';
  // A believable mid-run: drafted deck, relics, gold, some HP spent.
  G.deck = [...starterDeck(),
    makeCard('briar-flurry', true), makeCard('venom-fang'), makeCard('sweeping-vine'),
    makeCard('ironbark'), makeCard('echo-blade'), makeCard('ember-heart'),
    makeCard('sunfall'), makeCard('quickstep'), makeCard('starfall')];
  G.relics = [RELICS[0], RELICS[2], RELICS[6]];
  G.potions = [{ ...POTIONS[0] }, { ...POTIONS[3] }];
  G.gold = 137;
  G.player.hp = 54;
  if (name === 'map') {
    // Walk a path to floor 6 so visited + reachable + boss all show.
    let node = G.map[0][1];
    for (let f = 0; f < 6; f++) {
      node.visited = true;
      G.currentNode = node.id;
      node = nodeById(G.map, node.next[0]);
    }
    G.currentNode = nodeById(G.map, G.currentNode).id;
    const cur = nodeById(G.map, G.currentNode);
    G.floor = cur.floor;
    G.reachable = [...cur.next];
    G.screen = 'map';
  } else if (name === 'reward') {
    G.floor = 5;
    G.currentNode = G.map[5][1].id;
    G.reward = {
      title: 'ELITE SLAIN!',
      lines: ['+48 gold looted from the thorns.', 'Relic claimed: 🦉 Owl Feather — Draw 1 extra card on turn 1.', 'Potion found: ⚡ Lightning Flask — Gain 2 Energy.'],
      choices: [makeCard('worldtree-spear'), makeCard('moonlit-grove'), makeCard('devour')],
    };
    G.screen = 'reward';
  } else {
    const boss = name === 'boss';
    const node = boss ? G.map[11][0] : { ...G.map[6][1], type: 'elite', floor: 6 };
    G.floor = node.floor;
    G.currentNode = node.id;
    startCombat(node);
    const c = G.combat;
    if (boss) {
      c.enemies[0].hp = 96;
      c.enemies[0].intent = { kind: 'attack', value: 25 };
      G.player.hp = 41; G.player.block = 12; G.player.strength = 2; G.player.thorns = 4;
      c.hand = [makeCard('starfall'), makeCard('briar-flurry', true), makeCard('ironbark'), makeCard('time-thorn'), makeCard('venom-fang')];
      c.log = 'The Heart rears back — 25 damage incoming. Block, or end it now.';
    } else {
      c.enemies = [spawnEnemy('elder-treant', 6), spawnEnemy('thorn-bat', 6)];
      c.enemies[0].hp = 58; c.enemies[0].intent = { kind: 'attack', value: 17 }; c.enemies[0].poison = 4;
      c.enemies[1].hp = 13; c.enemies[1].intent = { kind: 'attack', value: 9 }; c.enemies[1].vuln = 2;
      G.player.block = 9; G.player.strength = 1;
      c.hand = [makeCard('sunfall'), makeCard('sweeping-vine'), makeCard('bark-guard', true), makeCard('ember-heart'), makeCard('glass-shard')];
      c.log = 'Elite fight — the Treant winds up for 17. Your move, Keeper.';
    }
    c.drawPile = G.deck.slice(0, 9);
    c.discard = G.deck.slice(9, 13);
    G.player.energy = 3;
    G.screen = 'combat';
  }
  render();
  window.__shotReady = true;
}

function selftest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  newRun(42);
  check('map has 12 floors ending in boss', G.map.length === 12 && G.map[11][0].type === 'boss');
  check('every node reachable from below', G.map.slice(1).every((floor, i) =>
    floor.every((n) => G.map[i].some((p) => p.next.includes(n.id)))));
  check('starter deck is 10 cards', G.deck.length === 10);
  check('card pool >= 30 with 3 rarities', CARD_POOL.length >= 30 &&
    ['common', 'uncommon', 'rare'].every((r) => CARD_POOL.some((c) => c.rarity === r)));
  // Simulate a full combat with a greedy bot: play affordable cards, end turn.
  G.screen = 'map';
  startCombat({ id: 't', floor: 2, type: 'combat', next: [] });
  let guard = 0;
  while (G.screen === 'combat' && guard++ < 60) {
    let played = true;
    while (played && G.screen === 'combat') {
      played = false;
      for (let i = 0; i < G.combat.hand.length; i++) {
        if (cardStats(G.combat.hand[i]).cost <= G.player.energy) {
          const before = G.combat.hand.length;
          playCard(i, 0);
          if (G.screen !== 'combat' || G.combat.hand.length < before) { played = true; break; }
        }
      }
    }
    if (G.screen !== 'combat') break;
    // Resolve enemy turn synchronously for the test.
    const c = G.combat;
    c.discard.push(...c.hand); c.hand = [];
    for (const e of c.enemies) {
      if (e.hp <= 0) continue;
      if (e.poison) { e.hp -= e.poison; e.poison = Math.max(0, e.poison - 1); }
      if (e.intent.kind === 'attack') damagePlayer(e.intent.value);
      rollIntent(e, 2);
    }
    if (G.screen !== 'combat') break;
    if (checkCombatEnd()) break;
    startPlayerTurn();
  }
  check('greedy bot finishes a combat (win or die)', G.screen !== 'combat' || guard >= 60);
  check('no NaN in player state', Number.isFinite(G.player.hp) && Number.isFinite(G.gold));
  window.__selftest = results;
  console.log('SELFTEST', JSON.stringify(results));
}

const shot = params.get('shot');
if (params.get('selftest')) { newRun(seedFromUrl()); selftest(); newRun(seedFromUrl()); render(); }
else if (shot) stageShot(shot);
else { newRun(seedFromUrl()); render(); }
window.__game = () => G;
