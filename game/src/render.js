// Rendering: every screen is an HTML string built from game state; main.js
// binds one delegated click/key handler via data-act attributes.
import { cardStats, cardText } from './cards.js';
import { enemyArt, heroArt, INTENT_LABEL } from './enemies.js';
import { NODE_META, nodeById } from './map.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(inst, opts = {}) {
  const s = cardStats(inst);
  const rot = opts.rot || 0;
  const cls = ['card', s.type, s.rarity, opts.selected ? 'selected' : '', opts.unplayable ? 'unplayable' : ''].join(' ');
  return `<button class="${cls}" style="transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 2.2}px)" ${opts.act ? `data-act="${opts.act}" data-arg="${opts.arg ?? ''}"` : ''} title="${esc(s.name)}">
    <span class="cost">${s.cost}</span>
    <span class="cname">${esc(s.name)}</span>
    <span class="cart">${s.icon}</span>
    <span class="ctype">${s.type} · ${s.rarity}</span>
    <span class="ctext">${cardText(inst)}</span>
    ${opts.key ? `<span class="key">${opts.key}</span>` : ''}
  </button>`;
}

function statusChips(u, isPlayer) {
  const chips = [];
  if (u.block > 0) chips.push(`<span class="chip">🛡️ ${u.block} Block</span>`);
  if (u.strength) chips.push(`<span class="chip good">💪 ${u.strength} Strength</span>`);
  if (u.thorns) chips.push(`<span class="chip good">🌵 ${u.thorns} Thorns</span>`);
  if (u.regen) chips.push(`<span class="chip good">🌕 ${u.regen} Regen</span>`);
  if (u.poison) chips.push(`<span class="chip bad">☠️ ${u.poison} Poison</span>`);
  if (u.vuln) chips.push(`<span class="chip bad">💔 ${u.vuln} Vulnerable</span>`);
  if (u.weak) chips.push(`<span class="chip bad">🌫️ ${u.weak} Weak</span>`);
  if (isPlayer && u.energyPerTurn) chips.push(`<span class="chip good">👑 +${u.energyPerTurn} Energy/turn</span>`);
  return `<div class="statusrow">${chips.join('')}</div>`;
}

function hpBar(hp, max) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar platebar"><i style="width:${pct}%"></i></div>`;
}

export function topbarHtml(G) {
  const p = G.player;
  return `<div class="topbar">
    <div class="logo">🌿 THORNVAULT</div>
    <div class="stat">❤️ ${p.hp}<small>/ ${p.maxHp} HP</small></div>
    <div class="hpbar"><i style="width:${Math.max(0, (p.hp / p.maxHp) * 100)}%"></i></div>
    <div class="stat">🪙 ${G.gold}<small>gold</small></div>
    <div class="stat">🗺️ Floor ${Math.min(12, G.floor + 1)}<small>/ 12</small></div>
    <div class="relics" title="Relics">${G.relics.map((r) => `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.icon}</span>`).join('')}</div>
    <div class="spacer"></div>
    <div class="potions">${G.potions.map((pot, i) => `<button class="potion" data-act="potion" data-arg="${i}" title="${esc(pot.name)} — ${esc(pot.text)}" ${G.screen === 'combat' ? '' : 'disabled'}>${pot.icon}</button>`).join('')}</div>
    <button class="pillbtn" data-act="deck">🃏 Deck (${G.deck.length})</button>
    <button class="pillbtn" data-act="mute">${G.muted ? '🔇' : '🔊'}</button>
  </div>`;
}

export function titleHtml(G, sampleCards) {
  return `<div class="screen"><div class="title-wrap"><div>
    <div class="game-title">THORNVAULT</div>
    <div class="subtitle">A roguelike deckbuilder — climb 12 floors, grow your deck, kill the Heart.</div>
    <div class="title-cards">${sampleCards.map((c, i) => cardHtml(c, { rot: (i - 2) * 5 })).join('')}</div>
    <button class="bigbtn" data-act="start">▶ &nbsp;BEGIN THE CLIMB</button>
    <div class="howto"><b>How to play:</b> pick a room on the branching map. In combat you draw
    <b>5 cards</b> and spend <b>3 Energy</b> each turn — enemies telegraph their next move as an
    <b>intent</b> above their head, so Block the big hits and kill before they land. Win cards,
    relics and gold; rest to heal or upgrade; spend gold in shops. Reach floor 12 and destroy
    <b>the Thornvault Heart</b>. &nbsp;<b>Keys:</b> 1–9 play card · E end turn · D deck · M map</div>
  </div></div></div>`;
}

export function mapHtml(G) {
  const floors = G.map;
  const reachable = new Set(G.reachable);
  let lines = '';
  for (const floor of floors) for (const n of floor) for (const nid of n.next) {
    const m = nodeById(floors, nid);
    const y1 = 93 - (n.floor / 11) * 86; const y2 = 93 - (m.floor / 11) * 86;
    const hot = reachable.has(nid) && (G.currentNode === n.id || G.currentNode === null);
    lines += `<line x1="${n.x * 100}" y1="${y1}" x2="${m.x * 100}" y2="${y2}" stroke="${hot ? '#ffdf6b' : '#6b557f'}" stroke-width="${hot ? 0.9 : 0.45}" stroke-dasharray="${hot ? '' : '1.6 1.2'}" opacity="${hot ? 1 : 0.75}"/>`;
  }
  const nodes = floors.flat().map((n) => {
    const meta = NODE_META[n.type];
    const y = 93 - (n.floor / 11) * 86;
    const cls = ['node', n.type === 'boss' ? 'bossnode' : '', n.visited ? 'visited' : '',
      G.currentNode === n.id ? 'current' : '', reachable.has(n.id) ? 'reachable' : ''].join(' ');
    return `<button class="${cls}" style="left:${n.x * 100}%;top:${y}%" ${reachable.has(n.id) ? `data-act="node" data-arg="${n.id}"` : 'disabled'} title="${meta.label} — floor ${n.floor + 1}">${meta.icon}<small>${meta.label}</small></button>`;
  }).join('');
  return `<div class="screen">
    <div class="map-head"><h1>🗺️ CHOOSE YOUR PATH</h1>
    <p>${G.currentNode === null ? 'The vault mouth yawns below. Pick a first room — every path ends at the Heart.' : 'The glowing rooms are within reach. Elites guard relics; rests mend or upgrade.'}</p></div>
    <div class="mapwrap"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines}</svg>${nodes}</div>
    <div class="legend"><span>⚔️ Combat — win a card</span><span>💀 Elite — win a relic</span><span>🔥 Rest — heal / upgrade</span><span>🪙 Shop</span><span>❓ Event</span><span>🎁 Relic</span><span>👁️ Boss — floor 12</span></div>
  </div>`;
}

export function combatHtml(G) {
  const c = G.combat; const p = G.player;
  const enemies = c.enemies.map((e, i) => {
    const [icon, label] = INTENT_LABEL[e.intent.kind];
    const targetable = G.selected !== null && e.hp > 0;
    return `<button class="enemy ${e.boss ? 'boss' : ''} ${targetable ? 'targetable' : ''}" data-act="enemy" data-arg="${i}" id="enemy-${i}">
      <span class="intent">${icon} ${e.intent.kind === 'attack' ? e.intent.value : ''}<small>${label}${e.intent.kind !== 'attack' ? ` ${e.intent.value}` : ''}</small></span>
      <div class="enemy-art">${enemyArt(e.art, e.hue)}</div>
      <div class="nameplate">${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp)}
      <div class="stat" style="justify-content:center">❤️ ${Math.max(0, e.hp)} / ${e.maxHp}${e.block ? ` &nbsp;<span class="blockchip">🛡️ ${e.block}</span>` : ''}</div>
      ${statusChips(e, false)}
    </button>`;
  }).join('');
  const mid = (c.hand.length - 1) / 2;
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    rot: (i - mid) * 4.5, act: 'card', arg: i, key: i + 1,
    selected: G.selected === i,
    unplayable: cardStats(inst).cost > p.energy || G.busy,
  })).join('');
  return `<div class="screen">
    <div class="stage"><div class="floor-glow"></div>
      ${c.log ? `<div class="logline">${esc(c.log)}</div>` : ''}
      <div class="hero" id="hero">
        <div class="hero-art">${heroArt()}</div>
        <div class="nameplate">THE KEEPER</div>
        ${hpBar(p.hp, p.maxHp)}
        <div class="stat" style="justify-content:center">❤️ ${Math.max(0, p.hp)} / ${p.maxHp}${p.block ? ` &nbsp;<span class="blockchip">🛡️ ${p.block}</span>` : ''}</div>
        ${statusChips(p, true)}
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="handbar">
      <div class="energy-orb" title="Energy"><div><b>${p.energy}/${p.maxEnergy}</b><small>ENERGY</small></div></div>
      <div class="pile"><div class="stack">🃏</div><span>DRAW<br>${c.drawPile.length}</span></div>
      <div class="hand">${hand || '<p style="font-size:20px;font-style:italic">No cards in hand — end your turn.</p>'}</div>
      <div class="pile"><div class="stack">♻️</div><span>DISCARD<br>${c.discard.length}</span></div>
      <button class="endturn" data-act="endturn" ${G.busy ? 'disabled' : ''}>END TURN<small>press E</small></button>
    </div>
    ${G.toast ? `<div class="toast">${esc(G.toast)}</div>` : ''}
  </div>`;
}

export function rewardHtml(G) {
  const r = G.reward;
  return `<div class="screen"><div class="panel-wrap"><div class="panel">
    <h1>🏆 ${esc(r.title)}</h1>
    <p>${r.lines.map(esc).join('<br>')}</p>
    ${r.choices.length ? `<h2>Choose a card for your deck (${G.deck.length} cards)</h2>
    <div class="choices">${r.choices.map((inst, i) => cardHtml(inst, { act: 'reward-card', arg: i })).join('')}</div>` : ''}
    <div class="btnrow">
      ${r.choices.length ? '<button class="pillbtn" data-act="reward-skip">Skip card</button>' : ''}
      ${!r.choices.length ? '<button class="bigbtn" data-act="reward-skip">CONTINUE ▶</button>' : ''}
    </div>
  </div></div></div>`;
}

export function shopHtml(G) {
  const s = G.shop;
  const items = s.cards.map((it, i) => `<button class="shopitem" data-act="shop-card" data-arg="${i}" ${it.sold || G.gold < it.price ? 'disabled' : ''}>
      ${cardHtml(it.inst)}<div class="price">${it.sold ? 'SOLD' : `🪙 ${it.price}`}</div></button>`).join('');
  return `<div class="screen"><div class="panel-wrap"><div class="panel">
    <h1>🪙 THE ROOT MERCHANT</h1>
    <p>“Cards, relics, and one careful pruning, Keeper. You carry <b>${G.gold} gold</b>.”</p>
    <div class="shopgrid">${items}
      ${s.relic ? `<button class="shopitem" data-act="shop-relic" ${s.relic.sold || G.gold < s.relic.price ? 'disabled' : ''}>
        <div style="font-size:64px">${s.relic.relic.icon}</div><h2>${esc(s.relic.relic.name)}</h2><p>${esc(s.relic.relic.text)}</p>
        <div class="price">${s.relic.sold ? 'SOLD' : `🪙 ${s.relic.price}`}</div></button>` : ''}
    </div>
    <div class="btnrow">
      <button class="pillbtn" data-act="shop-heal" ${G.gold < 40 || G.player.hp >= G.player.maxHp ? 'disabled' : ''}>❤️ Heal 20 HP — 🪙 40</button>
      <button class="pillbtn" data-act="shop-remove" ${G.gold < 50 ? 'disabled' : ''}>✂️ Remove a card — 🪙 50</button>
      <button class="bigbtn" data-act="leave">LEAVE ▶</button>
    </div>
  </div></div></div>`;
}

export function restHtml(G) {
  return `<div class="screen"><div class="panel-wrap"><div class="panel">
    <h1>🔥 EMBER REST</h1>
    <p>A quiet hollow in the thorns. The fire is warm; the Heart is ${12 - G.floor} floors above.</p>
    <div class="choices">
      <button class="shopitem" data-act="rest-heal"><div style="font-size:64px">❤️</div><h2>Rest</h2><p>Heal ${Math.round(G.player.maxHp * 0.3)} HP<br>(${G.player.hp} → ${Math.min(G.player.maxHp, G.player.hp + Math.round(G.player.maxHp * 0.3))})</p></button>
      <button class="shopitem" data-act="rest-upgrade"><div style="font-size:64px">🔨</div><h2>Sharpen</h2><p>Upgrade a card<br>in your deck, forever.</p></button>
    </div>
  </div></div></div>`;
}

export function eventHtml(G) {
  const e = G.event;
  return `<div class="screen"><div class="panel-wrap"><div class="panel">
    <h1>${e.icon} ${esc(e.title)}</h1>
    <p style="max-width:760px;margin:10px auto">${esc(e.text)}</p>
    <div class="choices">${e.options.map((o, i) => `<button class="shopitem" data-act="event" data-arg="${i}" style="width:250px">
      <div style="font-size:52px">${o.icon}</div><h2>${esc(o.label)}</h2><p>${esc(o.text)}</p></button>`).join('')}</div>
  </div></div></div>`;
}

export function deckOverlayHtml(G) {
  const sorted = [...G.deck].sort((a, b) => cardStats(a).name.localeCompare(cardStats(b).name));
  return `<div class="overlay"><div class="panel">
    <h1>🃏 YOUR DECK — ${G.deck.length} CARDS</h1>
    <p>${G.pickMode ? esc(G.pickMode.prompt) : 'Every card you have drafted this run. Click outside or press Esc to close.'}</p>
    <div class="deckgrid">${sorted.map((inst) => cardHtml(inst, G.pickMode ? { act: 'pick-card', arg: inst.uid } : {})).join('')}</div>
    <div class="btnrow"><button class="bigbtn" data-act="close-overlay">CLOSE</button></div>
  </div></div>`;
}

export function endHtml(G) {
  const win = G.screen === 'victory';
  return `<div class="screen"><div class="panel-wrap"><div class="panel">
    <div style="font-size:92px">${win ? '🌳' : '💀'}</div>
    <h1>${win ? 'THE HEART IS STILL' : 'THE THORNS CLOSE OVER YOU'}</h1>
    <p>${win ? 'The Thornvault exhales. Sunlight finds the Keeper, deck in hand, as the vault blooms.' : `You fell on floor ${G.floor + 1}. The vault keeps your cards — draft better next climb.`}</p>
    <div class="stats">
      <span><b>${G.stats.floors}</b>floors climbed</span>
      <span><b>${G.stats.kills}</b>enemies slain</span>
      <span><b>${G.deck.length}</b>cards in deck</span>
      <span><b>${G.stats.goldEarned}</b>gold earned</span>
      <span><b>${G.stats.turns}</b>turns taken</span>
    </div>
    <p>Run seed <b>${G.seed}</b> · score <b>${G.score}</b></p>
    <div class="btnrow"><button class="bigbtn" data-act="restart">↻ &nbsp;NEW RUN</button></div>
  </div></div></div>`;
}
