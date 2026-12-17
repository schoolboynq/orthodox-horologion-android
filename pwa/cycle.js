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

// Selected apolytikia, in working English renderings for private reading.
const PROPER = {
  "1-1": [1, "Basil the Great", "Thy voice has gone forth into all the earth, which received thy word. By it thou didst teach the faith in a manner worthy of God, explain the nature of things, and order the lives of men. Royal priesthood, venerable Father Basil, entreat Christ God to grant us great mercy."],
  "1-17": [4, "Anthony the Great", "Following the ways of zealous Elijah and walking in the straight paths of the Baptist, Father Anthony, thou didst become a dweller in the wilderness and a pillar of the world. Intercede with Christ God that our souls may be saved."],
  "1-25": [1, "Gregory the Theologian", "The shepherd’s flute of thy theology overcame the trumpets of the orators. For as thou didst search the depths of the Spirit, beauty of speech was added unto thee. Father Gregory, entreat Christ God to save our souls."],
  "4-23": [4, "George the Great Martyr", "As a liberator of captives, a defender of the poor, a physician of the sick and a champion of kings, O victorious Great Martyr George, intercede with Christ God that our souls may be saved."],
  "5-21": [8, "Constantine and Helen", "Seeing the sign of Thy Cross in heaven and receiving his call from Thee, as did Paul, Thy apostle among kings entrusted the imperial city to Thy hands, O Lord. Preserve it always in peace, through the prayers of the Theotokos, O only Lover of mankind."],
  "6-29": [4, "Peter and Paul", "First in honour among the Apostles and teachers of the inhabited earth, beseech the Master of all to grant peace to the world and great mercy to our souls."],
  "7-20": [4, "Elijah the Prophet", "An angel in the flesh, the foundation of the prophets, the second forerunner of the coming of Christ, glorious Elijah sent grace from on high to Elisha, driving away diseases and cleansing lepers. Thus he pours forth healings upon those who honour him."],
  "7-27": [3, "Panteleimon", "Holy prizewinner and healer Panteleimon, intercede with the merciful God that He grant forgiveness of sins to our souls."],
  "10-26": [3, "Demetrius", "In thee the world has found a mighty champion in dangers, O victorious martyr, who dost rout the nations. As thou didst humble the pride of Lyaeus and give courage to Nestor in the stadium, so, holy Demetrius, beseech Christ God to grant us great mercy."],
  "11-13": [8, "John Chrysostom", "Grace shining from thy mouth like a beacon enlightened the world. It laid up treasures of freedom from greed for the world and showed us the height of humility. Teaching us by thy words, Father John Chrysostom, intercede with the Word, Christ our God, to save our souls."],
  "11-30": [4, "Andrew the First-Called", "First called among the Apostles and brother of their chief, Andrew, entreat the Master of all to grant peace to the world and great mercy to our souls."],
  "12-4": [8, "Barbara", "Let us honour holy Barbara. For the honoured maiden broke the snares of the enemy and escaped them like a bird, with the Cross as her help and her weapon."],
  "12-6": [4, "Nicholas of Myra", "The truth of thy deeds revealed thee to thy flock as a rule of faith, an image of meekness and a teacher of self-restraint. By humility thou didst attain the heights, and by poverty, riches. Father and hierarch Nicholas, intercede with Christ God that our souls may be saved."],
  "12-12": [1, "Spyridon", "At the first Council thou wast shown to be a champion and wonderworker, our God-bearing Father Spyridon. Thou didst speak to the dead woman in the tomb and turn a serpent to gold. While thou didst sing thy holy prayers, angels served with thee. Glory to Him who glorified thee, glory to Him who crowned thee, glory to Him who works healings for all through thee."],
  "12-17": [2, "Daniel and the Three Youths", "Great are the achievements of faith! In the fountain of flame the three holy youths rejoiced as in refreshing water, and the prophet Daniel shepherded lions as though they were sheep. Through their intercessions, O Christ God, save our souls."],
  "12-27": [4, "Stephen the Protomartyr", "Thy head was crowned with a royal diadem for the contests thou didst endure for Christ God, first of the martyrs to strive. For having rebuked the madness of the Jews, thou didst behold thy Saviour at the right hand of the Father. Pray to Him always for our souls."]
};
["1-27","5-9"].forEach(key => { PROPER[key] = PROPER[key === "1-27" ? "11-13" : "12-6"]; });

function properHymn(info) {
  const p = PROPER[info.litDate.month + "-" + info.litDate.day];
  if (!p) return "";
  return '<div class="hymn-card"><div class="hymn-title">Troparion · ' + esc(p[1]) +
    ' · Tone ' + p[0] + '</div><p class="hymn-text">' + esc(p[2]) + '</p></div>';
}
