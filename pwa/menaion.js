// Fixed-cycle reader. Data and translation credits are documented in MENAION.md.
const MENAION = {};
const TRANSLATORS = {
  dedes: "Fr. Seraphim Dedes", goadedes: "GOA · Fr. Seraphim Dedes",
  andronache: "Fr. Virgil Peter Andronache", oca: "Orthodox Church in America",
  lash: "Archimandrite Ephrem Lash", barrett: "Richard Barrett", acook: "Anthony Cook",
  ware: "Kallistos Ware", mlgs: "MLGS", duvall: "George K. Duvall", carroll: "Carroll",
  goa: "Greek Orthodox Archdiocese of America", unknown: "Anonymous", editor: "Horologion"
};
const OFFICES = {
  meSV: "Small Vespers", meVE: "Vespers", meCO: "Compline", meMA: "Matins",
  meH1: "First Hour", meH3: "Third Hour", meH6: "Sixth Hour", meH9: "Ninth Hour",
  mePL: "Before the Liturgy", meLI: "Divine Liturgy"
};
function fixedKey(info) {
  return info.litDate.month + "-" + info.litDate.day;
}
function hymnLabel(key) {
  const id = key.split(".")[1];
  if (id === "Common") return "Common troparion";
  if (id.startsWith("Apolytikion")) return id.endsWith("Shared") ? "Shared troparion" : "Troparion";
  if (id.startsWith("Kontakion")) return id.endsWith("Shared") ? "Shared kontakion" : "Kontakion";
  const ode = id.match(/^Ode(\d)(?:C(\d))?/);
  if (ode) {
    const part = id.includes("Kathisma") ? "Sessional hymn" : id.includes("H") ? "Heirmos" :
      id.endsWith("T") ? "Theotokion" : id.includes("M") ? "Megalynarion" : "Troparion";
    return "Ode " + ode[1] + (ode[2] ? " · Canon " + ode[2] : "") + " · " + part;
  }
  return id.replace(/\d+$/,"").replace(/^Stic(?!hera)/,"Stichera · ").replace(/^Apos(?!ticha)/,"Aposticha · ")
    .replace(/^Exap(?!osteilarion)/,"Exapostilarion · ").replace(/^Kathisma/,"Sessional hymn")
    .replace(/([a-z])([A-Z])/g,"$1 $2").replace(/ T$/," · Theotokion");
}
function hymnCard([key,tone,text,author]) {
  return '<article class="hymn-card"><div class="hymn-title">' + esc(hymnLabel(key)) +
    (tone ? " · Tone " + tone : "") + '</div><p class="hymn-text">' + esc(text) +
    '</p><small class="hymn-credit">' + esc(TRANSLATORS[author]) + '</small></article>';
}
function isDismissal(row) {
  return row[0].startsWith("meVE.Apolytikion") || row[0] === "meVE.Common";
}
function properHymn(info) {
  return MENAION[fixedKey(info)][1].filter(isDismissal).map(hymnCard).join("");
}
function fixedKontakia(info) {
  return MENAION[fixedKey(info)][1].filter(r => r[0].startsWith("meMA.Kontakion")).map(hymnCard).join("");
}
function menaionPage(key) {
  const [[title,source],rows] = MENAION[key];
  const [m,d] = key.split("-").map(Number);
  const main = rows.filter(r => isDismissal(r) || r[0].startsWith("meMA.Kontakion"));
  const rest = rows.filter(r => !main.includes(r));
  const sections = Object.entries(OFFICES).map(([office,label]) => {
    const hymns = rest.filter(r => r[0].startsWith(office+"."));
    return hymns.length ? '<details class="office"><summary>' + label + ' · ' + hymns.length +
      '</summary>' + hymns.map(hymnCard).join("") + '</details>' : "";
  }).join("");
  return '<div class="section-heading">' + MONTHS[m-1] + " " + d +
    '</div><p class="prayer-p centered"><strong>' + esc(title) + '</strong></p>' +
    '<small class="hymn-credit">' + esc(TRANSLATORS[source]) + '</small>' +
    main.map(hymnCard).join("") + sections;
}
function menaionPanel(info) {
  const options = Object.keys(MENAION).map(key => {
    const [m,d] = key.split("-").map(Number);
    return '<option value="'+key+'"'+(key===fixedKey(info) ? " selected" : "")+'>'+MONTHS[m-1]+' '+d+'</option>';
  }).join("");
  return '<div class="section-heading">Menaion · Fixed feasts</div>' +
    '<label for="fixedDay" class="setting-label">Browse the twelve months without changing the service date</label>' +
    '<select id="fixedDay" class="field-input">'+options+'</select>' +
    '<div id="fixedText">' + menaionPage(fixedKey(info)) + '</div>' +
    '<details class="office"><summary>Sources and use</summary>' +
    '<p>English texts from AGES Initiatives. Common hymns are selected for the saint’s rank. Shared hymns recur on related feasts. This reader contains selections from the services. Local transfers and the full order of worship follow your parish typikon.</p>' +
    '<p>© Translators credited with each hymn. Arranged and adapted by Horologion. The collection is available under Creative Commons Attribution–NonCommercial–ShareAlike 4.0. Some underlying texts are CC0.</p>' +
    '<p>creativecommons.org/licenses/by-nc-sa/4.0/ · github.com/AGES-Initiatives · See MENAION.md in the source for editions and changes.</p></details>';
}
