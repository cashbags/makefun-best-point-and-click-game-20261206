// MOTHWICK — random: a tiny seeded generator so the moths, stars and
// wood grain sit in the same place on every run. The game never rolls dice
// that change the story; this only places decoration, and the seed is fixed
// per room so a screenshot staged twice is the same picture.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A deterministic pick from a list, so decorative variation never depends
// on call order elsewhere in the frame.
export function pickSeeded(rand, list) {
  return list[Math.floor(rand() * list.length)];
}
