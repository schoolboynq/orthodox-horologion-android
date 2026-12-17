const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const web = fs.readFileSync('pwa/index.html', 'utf8');
const android = fs.readFileSync('app/src/main/assets/index.html', 'utf8');
const sw = fs.readFileSync('pwa/sw.js','utf8');
const files = [...web.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const scripts = files.map(file => {
  const src = fs.readFileSync('pwa/' + file, 'utf8');
  assert.equal(fs.readFileSync('app/src/main/assets/' + file,'utf8'), src);
  assert(sw.includes('./' + file));
  return src;
});
assert.equal(web.slice(web.indexOf('<script src=')), android.slice(android.indexOf('<script src=')));
const logic = web.split('<script>').pop().split('const STORAGE_KEY')[0];
vm.runInNewContext([...scripts,logic,`
const state = {style:"LINED"};
assert.equal(computeLiturgicalInfo(new Date(2026,8,13),"OLD").byzYear, 7534);
assert.equal(computeLiturgicalInfo(new Date(2026,8,14),"OLD").byzYear, 7535);
assert.equal(computeLiturgicalInfo(new Date(2027,0,14),"OLD").byzYear, 7535);
assert.equal(new Set(CITATIONS).size, CITATIONS.length);
for (const citation of CITATIONS) {
  assert(PASSAGES[citation]?.length, citation);
  for (const ref of PASSAGES[citation]) assert(VERSES[ref]?.trim(), ref);
}
for (const psalm of PSALMS_LXX.slice(1)) assert(psalm.length && psalm.every(v => v.trim()));
for (const [calendar, dates] of [["OLD", JULIAN_DAYS], ["NEW", DAYS]]) {
  state.calendar = calendar;
  let count = 0;
  for (let d = new Date(2018,0,1,12); d.getFullYear() <= 2046; d.setDate(d.getDate()+1)) {
    const info = computeLiturgicalInfo(d, calendar);
    const key = [info.gy, String(info.gm).padStart(2,"0"), String(info.gd).padStart(2,"0")].join("-");
    assert(dates[key]?.length, key);
    assert(dates[key].every(([kind,id]) =>
      ["E","G","MG","OT","E+","G+"].includes(kind) && CITATIONS[id]), key);
    assert(!info.season.includes("undefined"), key);
    const md = info.litDate.month + "-" + info.litDate.day;
    const refs = dates[key].map(([,id]) => CITATIONS[id]);
    if (md === "12-25") assert(refs.includes("Matthew 2:1-12"), key);
    if (md === "1-6") assert(refs.includes("Matthew 3:13-17"), key);
    const html = lectionary(info);
    assert(html.includes("<details") && !html.includes("undefined"), key);
    assert(appointments(info).every(r => r.n >= 1 && r.n <= 20));
    if (info.jdn === orthodoxPaschaJdn(info.gy)) {
      assert(html.includes("John 1:1-17") && html.includes("Acts 1:1-8"), key);
    }
    count++;
  }
  assert.equal(count, 10592);
}
assert.equal(PSALMS_LXX.length,151);
assert.equal(PSALMS_LXX[118].length,176);
assert.equal(KATHISMATA.slice(1).flat(2).join(),Array.from({length:150},(_,i)=>i+1).join());
for (let k=1;k<=20;k++) {
  const html=renderKathisma(k,"LINED");
  assert.equal(html.match(/stasis-divider/g).length,3);
  assert(!/Public Domain|Psalms &lt;|undefined|KJV/.test(html));
}
const info = computeLiturgicalInfo(new Date(2026,11,19),"OLD");
assert(properHymn(info).includes("Nicholas"));
assert.equal(Object.keys(MENAION).length,366);
for (const [day, [title, hymns]] of Object.entries(MENAION)) {
  assert(title[0] && hymns.some(isDismissal),day);
  assert(hymns.every(([key,tone,text,author]) =>
    OFFICES[key.split(".")[0]] && text.trim() && TRANSLATORS[author] &&
    (tone===null || tone>=1 && tone<=8)),day);
  const html=menaionPage(day);
  assert(!/undefined|For media only/.test(html) && !html.includes("[missing]"),day);
  assert.equal(html.split("<article ").length-1,hymns.length,day);
}
assert(menaionPage("2-29").includes("Cassian"));
assert(properHymn(computeLiturgicalInfo(new Date(2026,11,6),"NEW")).includes("Nicholas"));
for (const h of HOURS) {
  const sections = buildServiceSections(h.id,info,"LINED");
  assert(!/bless, Father|undefined/i.test(JSON.stringify(sections)));
}
assert.equal(schedule(-48,1,0).third,7);
assert.equal(schedule(-18,3,0).vespers[0],7);
assert.equal(schedule(-3,4,0).matins.length,0);
assert.equal(schedule(0,0,0).matins.length,0);
assert(lectionary(computeLiturgicalInfo(new Date(2047,0,1),"NEW")).includes("December 2046"));
`].join('\n'), {assert});
console.log('Reader checks passed for 21,184 calendar dates and 20 Kathismata.');
