// Matins, First, Third, Sixth, Ninth and Vespers, in civil-day order.
// See README for the reading tables and the limits of this schedule.
const LENT = [
  [[2,3],0,0,0,0,0],
  [[4,5,6],0,7,8,9,18],
  [[10,11,12],13,14,15,16,18],
  [[19,20,1],2,3,4,5,18],
  [[6,7,8],9,10,11,12,18],
  [[13,14,15],0,19,20,0,18],
  [[16,17],0,0,0,0,1]
];
const FIFTH = [
  LENT[0], [[4,5,6],0,7,8,9,10], [[11,12,13],14,15,16,18,19],
  [[20,1,2],3,4,5,6,7], [[8],0,9,10,11,12], LENT[5], LENT[6]
];
const FIFTH_ANNUNCIATION = [
  [[2,3,17],0,0,0,0,0], [[4,5,6],7,8,9,10,11], [[12],0,13,14,15,16],
  [[19,20,1],2,3,4,5,0], [[6,7,8],9,10,11,12,0], LENT[5], LENT[6]
];
const HOLY_WEEK = [
  LENT[0], [[4,5,6],0,7,8,0,18], [[9,10,11],0,12,13,0,18],
  [[14,15,16],0,19,20,0,18], [[],0,0,0,0,0], [[],0,0,0,0,0], [[17],0,0,0,0,0]
];

function schedule(delta, dow, annunciationDelta) {
  if (delta >= 0 && delta <= 6) {
    return { matins: [], vespers: delta === 6 ? [1] : [] };
  }
  if (delta < -49 || delta > 6) return WEEKLY_KATHISMATA[dow];
  let table = LENT;
  if (delta >= -7) table = HOLY_WEEK;
  else if (delta >= -21 && delta <= -15) table = annunciationDelta === -17 ? FIFTH_ANNUNCIATION : FIFTH;
  const [matins, first, third, sixth, ninth, evening] = table[dow];
  return { matins, first, third, sixth, ninth, vespers: evening ? [evening] : [] };
}

function appointments(info) {
  const rows = [];
  HOURS.forEach(h => {
    const assignment = info.kathismata[h.id];
    if (!assignment) return;
    [].concat(assignment).forEach(n => rows.push({ hour: h.short, n }));
  });
  return rows;
}

function lectionary(info) {
  const date = [info.gy, String(info.gm).padStart(2,"0"), String(info.gd).padStart(2,"0")].join("-");
  const old = state.calendar === "OLD";
  const rows = (old ? JULIAN_DAYS : DAYS)[date];
  const labels = { MG: "Matins Gospel", E: "Epistle", G: "Gospel", OT: "Old Testament" };
  const source = !old && info.gy <= 2027 ? "GOARCH calendar" : "Calculated Greek cycle";
  const note = '<div class="hymn-card">' + source + ' · ' + date +
    '<br>King James Version · ' + (old ? 'Old' : 'New') + ' Calendar. Check local feast transfers and alternatives against your parish calendar.</div>';
  if (!rows) return '<p class="prayer-p centered">Offline readings cover January 2018 through December 2046.</p>';
  return note + rows.map(([type, id]) => {
    const citation = CITATIONS[id];
    let book = "";
    const text = PASSAGES[citation].map(ref => {
      const split = ref.lastIndexOf(" ");
      const current = ref.slice(0, split);
      const label = current !== book && book ? ref : ref.slice(split + 1);
      book = current;
      return '<span class="vnum-inline">' + esc(label) + '</span> ' + esc(VERSES[ref]);
    }).join(state.style === "LINED" ? "<br>" : " ");
    const extra = type.endsWith("+");
    return '<details ' + (extra ? '' : 'open') + ' class="hymn-card"><summary class="hymn-title">' +
      (extra ? "Additional " : "") + labels[type.replace("+","")] + ' · ' + esc(citation) +
      '</summary><p class="prayer-p">' + text + '</p></details>';
  }).join("");
}
