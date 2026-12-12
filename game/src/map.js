// Branching room map: 12 floors from the vault mouth (bottom) to the Heart
// (top). Every node links to 1–2 nodes on the next floor; the player picks a
// path, so elites, shops and rests are route decisions, not just rooms.

export const NODE_META = {
  combat: { icon: '⚔️', label: 'COMBAT' },
  elite: { icon: '💀', label: 'ELITE' },
  rest: { icon: '🔥', label: 'REST' },
  shop: { icon: '🪙', label: 'SHOP' },
  event: { icon: '❓', label: 'EVENT' },
  treasure: { icon: '🎁', label: 'RELIC' },
  boss: { icon: '👁️', label: 'THE HEART' },
};

export function generateMap(rng) {
  const floors = [];
  const FLOORS = 12;
  for (let f = 0; f < FLOORS; f++) {
    const count = f === FLOORS - 1 ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = 'combat';
      if (f === FLOORS - 1) type = 'boss';
      else if (f === FLOORS - 2) type = rng.chance(0.6) ? 'rest' : 'shop';
      else if (f === 5) type = rng.chance(0.5) ? 'treasure' : 'event';
      else if (f > 0) {
        const r = rng.next();
        if (f >= 3 && r < 0.16) type = 'elite';
        else if (r < 0.30) type = 'event';
        else if (r < 0.40) type = 'shop';
        else if (r < 0.50) type = 'rest';
      }
      nodes.push({
        id: `f${f}n${i}`, floor: f, type,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + (f % 2 ? 0.035 : -0.035) + (rng.next() - 0.5) * 0.09,
        next: [], visited: false,
      });
    }
    floors.push(nodes);
  }
  // Guarantee at least one elite and one rest on the way up.
  floors[4][rng.int(0, floors[4].length - 1)].type = 'elite';
  floors[7][rng.int(0, floors[7].length - 1)].type = 'rest';
  floors[8][rng.int(0, floors[8].length - 1)].type = 'elite';
  // Link each node to the nearest node(s) above; then make sure every node
  // above has at least one parent so no room is unreachable decoration.
  for (let f = 0; f < FLOORS - 1; f++) {
    for (const node of floors[f]) {
      const sorted = [...floors[f + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const up of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(up.id))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return floors;
}

export function nodeById(floors, id) {
  for (const floor of floors) for (const n of floor) if (n.id === id) return n;
  return null;
}
