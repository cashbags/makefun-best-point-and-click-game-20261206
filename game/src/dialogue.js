// MOTHWICK — dialogue: every line Old Bram speaks, chosen by what Wren
// has already done. Bram remembers: the line he gives after the lantern is
// lit is not the line he gave at the start, and he answers the moonpetal
// differently once he has seen it. The Queen speaks once, at the end.
// Pure text, no DOM, so the world test can assert the memory directly.

export function bramStage(flags) {
  if (flags.ending) return 'ending';
  if (flags.lanternLit) return 'lit';
  if (flags.cabinetOpen) return 'cabinet';
  if (flags.keyFound) return 'key';
  if (flags.talkedBram) return 'talked';
  return 'first';
}

export function bramLine(flags, carryingPetal) {
  if (carryingPetal && !flags.ending && !flags.lanternLit) {
    return {
      speaker: 'Old Bram',
      text: 'Moonpetal! She will listen to that, Wren. The Queen loves what only opens at night. Keep it safe — and light the lantern first.',
    };
  }
  switch (bramStage(flags)) {
    case 'first':
      return {
        speaker: 'Old Bram',
        text: 'The Great Lantern went dark at dusk, Wren, and the moths are gathering. My key is in the coal scuttle — I always lose it there. Open the wall cabinet.',
      };
    case 'talked':
      return {
        speaker: 'Old Bram',
        text: 'The key, Wren. Coal scuttle, by the stove. It is brass, shaped like a moth — you cannot miss it once the coals are stirred.',
      };
    case 'key':
      return {
        speaker: 'Old Bram',
        text: 'You found my key, then. The cabinet has been shut since the flood of \u201949. Oil, striker, wick and rag — take all of it. The lantern needs every one.',
      };
    case 'cabinet':
      return {
        speaker: 'Old Bram',
        text: 'Good. Now the tower, and mind the glass — soot chokes a flame faster than rain. Clean it, fit the wick, pour the oil. Then strike.',
      };
    case 'lit':
      return {
        speaker: 'Old Bram',
        text: 'You lit it, Wren. I can see it from here — the whole town in one warm breath. Now the Queen will come. Offer her the moonpetal, or ring the bell. Choose kind.',
      };
    case 'ending':
      return flags.ending === 'moonpetal'
        ? {
            speaker: 'Old Bram',
            text: 'She bowed to you. In sixty years I never saw the Queen bow. Mothwick will remember this night, Wren — and so will I.',
          }
        : {
            speaker: 'Old Bram',
            text: 'The bell sent her off, and the light holds. A loud ending, but a lit town is a lit town. Well done, keeper.',
          };
    default:
      return { speaker: 'Old Bram', text: '…' };
  }
}

export function queenLine(flags) {
  if (flags.ending === 'moonpetal') {
    return {
      speaker: 'The Moth Queen',
      text: 'A flower that opens only for the night — you understand us, little keeper. Take my wing-charm. Mothwick\u2019s light is yours to keep.',
    };
  }
  if (flags.ending === 'bell') {
    return {
      speaker: 'The Moth Queen',
      text: 'The bell! Very well — the light is yours tonight. But we will be back when the next lamp gutters, keeper.',
    };
  }
  return {
    speaker: 'The Moth Queen',
    text: 'The light is back, little keeper. I have come to see who dared relight it. What do you offer the night?',
  };
}

// Wren's own one-line reactions, shown as the response line under the
// scene the moment she clicks something. Immediate, never queued.
export const WREN = {
  scuttleFirst: 'Something brass glints in the coal. A key!',
  scuttleEmpty: 'Only coal dust now. My hands are black.',
  cabinetLocked: 'Locked. The keyhole is shaped like a moth.',
  cabinetOpen: 'Oil, striker, a fresh wick, a soot rag. Everything the lantern needs.',
  cabinetEmpty: 'Empty shelves, smelling of lamp oil.',
  drawerShears: 'Brass shears, for cutting wicks. Sharp enough for a flower, too.',
  drawerEmpty: 'Pliers, twine, and one very bent nail.',
  stove: 'The stove ticks as it cools. Bram keeps it banked all night.',
  doorCanal: 'Out to the canal steps. The night air smells of rain.',
  doorWorkshop: 'Back into the warm workshop.',
  stepsTower: 'Up the tower stair. Ninety-nine steps, and the wind at the top.',
  stepsDown: 'Down the tower stair, careful on the worn steps.',
  petalNoShears: 'Too delicate to pick by hand — it would bruise. I need shears.',
  petalCut: 'One clean cut. The moonpetal glows faintly in my hand.',
  petalGone: 'A pale stem where the flower was.',
  boat: 'The ferryman\u2019s boat, tied up for the night. He left his lantern aboard.',
  water: 'The canal carries the town\u2019s reflections downstream.',
  lanternNoWick: 'The lantern has no wick yet. A flame would have nothing to hold.',
  lanternNoOil: 'The reservoir is dry. Oil first, then a spark.',
  lanternSooty: 'The glass is black with soot. A flame would choke in there.',
  lanternSnuffed: 'The flame catches the soot, flares — and gutters out. Clean the glass first.',
  lanternCleaned: 'The glass comes clear. Now the light can get out.',
  lanternWick: 'The wick sits snug in its holder.',
  lanternOiled: 'Oil glugs into the reservoir. It smells of summer.',
  lanternLit: 'The striker sparks — and the Great Lantern blooms open like a second moon!',
  lanternBurning: 'The Great Lantern burns steady, warm as a held breath.',
  bellEarly: 'The bell waits for midnight. Ringing it now would only wake the town.',
  bellRung: 'The bell\u2019s note rolls over the rooftops — and the Queen turns away.',
  queenNoPetal: 'The Queen regards me. I have nothing to offer her — unless the bell speaks for me.',
  queenOffered: 'I hold out the moonpetal. The Queen leans down, antennae trembling…',
  wrongItem: 'That won\u2019t help here.',
  nothingHere: 'Nothing to do there right now.',
};
