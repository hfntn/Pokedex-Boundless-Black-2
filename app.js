const API = "https://pokeapi.co/api/v2/";
const TOTAL = 1025;
const PAGE = 48;
const SEASONS = ["Printemps", "Été", "Automne", "Hiver"];
let all = [];
let shown = 0;
let selected = null;
let detailSequence = 0;
let encounters = {};
const cache = new Map();
const localizedNames = {};
const speciesNameCache = new Map();
let states = JSON.parse(localStorage.getItem("bb2-states") || "{}");
let renderSequence = 0;
const $ = id => document.getElementById(id);
const genRanges = [[1,151],[152,251],[252,386],[387,493],[494,649],[650,721],[722,809],[810,905],[906,1025]];
const typeNames = {normal:"Normal",fire:"Feu",water:"Eau",electric:"Électrik",grass:"Plante",ice:"Glace",fighting:"Combat",poison:"Poison",ground:"Sol",flying:"Vol",psychic:"Psy",bug:"Insecte",rock:"Roche",ghost:"Spectre",dragon:"Dragon",dark:"Ténèbres",steel:"Acier",fairy:"Fée"};
const statNames = {hp:"PV",attack:"Attaque",defense:"Défense", "special-attack":"Attaque Spé.","special-defense":"Défense Spé.",speed:"Vitesse"};

genRanges.forEach((range, i) => {
  const option = document.createElement("option");
  option.value = i + 1;
  option.textContent = `Génération ${i + 1}`;
  $("genFilter").append(option);
});

function status(id) { return states[id] || "none"; }
function persist() { localStorage.setItem("bb2-states", JSON.stringify(states)); updateStats(); }
function updateStats() {
  const caught = Object.values(states).filter(value => value === "caught").length;
  const seen = Object.values(states).filter(value => value === "seen").length;
  $("caughtCount").textContent = caught;
  $("seenCount").textContent = seen;
  $("unknownCount").textContent = TOTAL - caught - seen;
  $("percent").textContent = `${Math.round(caught / TOTAL * 100)}%`;
}
function label(value) { return value === "caught" ? "Capturé" : value === "seen" ? "Vu" : "Non rencontré"; }
function gen(id) { return genRanges.findIndex(range => id >= range[0] && id <= range[1]) + 1; }
async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Erreur de chargement (${response.status})`);
  return response.json();
}
async function info(id) {
  if (cache.has(id)) return cache.get(id);
  const result = (async () => {
    const [species, pokemon] = await Promise.all([
      getJSON(`${API}pokemon-species/${id}/`),
      getJSON(`${API}pokemon/${id}/`)
    ]);
    const name = species.names.find(entry => entry.language.name === "fr")?.name || species.name;
    localizedNames[id] = name;
    const image = pokemon.sprites.other["official-artwork"].front_default || pokemon.sprites.front_default;
    return {
      id, name, image, species, pokemon,
      types: pokemon.types.map(entry => entry.type.name),
      abilities: pokemon.abilities.map(entry => entry.ability.name.replaceAll("-", " ")),
      stats: pokemon.stats.map(entry => ({name:entry.stat.name, value:entry.base_stat})),
      generation: gen(id)
    };
  })();
  cache.set(id, result);
  try { return await result; } catch (error) { cache.delete(id); throw error; }
}
function filtered() {
  const query = $("search").value.trim().toLocaleLowerCase("fr");
  const state = $("statusFilter").value;
  const generation = $("genFilter").value;
  return all.filter(item => {
    const current = status(item.id);
    return (state === "all" || state === current)
      && (generation === "all" || String(gen(item.id)) === generation)
      && (!query || String(item.id).includes(query) || (localizedNames[item.id] || item.name).toLocaleLowerCase("fr").includes(query));
  });
}
function card(item) {
  const element = document.createElement("article");
  element.className = "pokemon";
  element.setAttribute("role", "link");
  element.tabIndex = 0;
  const locations = encounterRows(item.id).length;
  const encounterLabel = locations ? `📍 ${locations} rencontre${locations > 1 ? "s" : ""}` : "📖 Fiche & données de rencontre";
  element.innerHTML = `<img loading="lazy" src="${item.image || ""}" alt=""><div class="num">N° ${String(item.id).padStart(4,"0")}</div><div class="pname">${item.name}</div><div class="types">${item.types.map(type => `<span class="type">${typeNames[type] || type}</span>`).join("")}</div><div class="status ${status(item.id)}">${label(status(item.id))}</div><div class="card-encounters">${encounterLabel}<span>Voir la fiche →</span></div>`;
  element.onclick = () => openDetail(item.id);
  element.onkeydown = event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openDetail(item.id); } };
  return element;
}
async function renderMore(reset = false) {
  if (reset) { shown = 0; $("grid").innerHTML = ""; renderSequence++; }
  const sequence = renderSequence;
  const list = filtered().slice(shown, shown + PAGE);
  for (const entry of list) {
    try { const item = await info(entry.id); if (sequence !== renderSequence) return; $("grid").append(card(item)); }
    catch { /* The rest of the Pokédex remains usable if an API request fails. */ }
  }
  shown += list.length;
  $("moreBtn").style.display = shown < filtered().length ? "inline-block" : "none";
  if (!list.length && shown === 0) $("grid").innerHTML = "<p>Aucun résultat.</p>";
}
function encounterRows(id) { return encounters.species?.[String(id)] || []; }
function renderEncounters(id) {
  const rows = encounterRows(id);
  if (!rows.length) return `<section class="detail-section"><h3>Rencontres dans le jeu</h3><p class="empty-data">Aucune rencontre sauvage de cette espèce n’apparaît dans les tables officielles consultées. Une rencontre fixe, un échange ou une autre méthode peut exister.</p></section>`;
  const phaseNames = {pre:"Aventure principale",post:"Après la Ligue",johto:"Johto"};
  const list = rows.map(row => {
    const seasons = row.season ? row.season.split(" ").map(index => SEASONS[Number(index)]).filter(Boolean).join(", ") : "";
    return `<article class="encounter"><div class="encounter-title"><strong>${row.location}</strong><b class="odds">${row.rate || "Pourcentage non indiqué"}</b></div><div class="encounter-meta"><span>${row.method}</span><span>${row.level || "Niveau non indiqué"}</span><span>${phaseNames[row.phase] || row.phase}</span>${row.form ? `<span>Forme : ${row.form}</span>` : ""}${seasons ? `<span>${seasons}</span>` : ""}</div></article>`;
  }).join("");
  return `<section class="detail-section"><h3>Localisations et rencontres <small>${rows.length}</small></h3><div class="encounter-list">${list}</div><a class="source-link" href="${encounters.source}" target="_blank" rel="noreferrer">Source officielle des tables de rencontres ↗</a></section>`;
}
async function speciesName(url) {
  if (!speciesNameCache.has(url)) speciesNameCache.set(url, getJSON(url).then(data => data.names.find(entry => entry.language.name === "fr")?.name || data.name));
  return speciesNameCache.get(url);
}
async function evolutionPaths(node) {
  const name = await speciesName(node.species.url).catch(() => node.species.name);
  if (!node.evolves_to.length) return [[name]];
  const branches = await Promise.all(node.evolves_to.map(evolutionPaths));
  return branches.flat().map(path => [name, ...path]);
}
async function detailSections(item) {
  const stats = item.stats.map(stat => `<div class="stat-row"><span>${statNames[stat.name] || stat.name}</span><div><i style="width:${Math.min(stat.value,255)/255*100}%"></i></div><b>${stat.value}</b></div>`).join("");
  const abilities = item.abilities.map(ability => `<span class="type">${ability.charAt(0).toLocaleUpperCase("fr") + ability.slice(1)}</span>`).join("");
  let evolution = "Donnée indisponible.";
  if (item.species.evolution_chain?.url) {
    try { evolution = (await evolutionPaths((await getJSON(item.species.evolution_chain.url)).chain)).map(path => `<li>${path.join(" → ")}</li>`).join(""); }
    catch { /* Keep the clear unavailable label. */ }
  }
  const description = item.species.flavor_text_entries.find(entry => entry.language.name === "fr")?.flavor_text?.replace(/[\f\n]/g," ") || "Description indisponible.";
  const evolutionMarkup = evolution.startsWith("<li>") ? `<ul class="evolution-list">${evolution}</ul>` : `<p>${evolution}</p>`;
  return `<div class="detail-columns"><section class="detail-section"><h3>Statistiques de base</h3><div class="stats-list">${stats}</div></section><section class="detail-section"><h3>Talents</h3><div class="types">${abilities || "Donnée indisponible."}</div><h3 class="subhead">Évolutions</h3>${evolutionMarkup}<h3 class="subhead">À propos</h3><p>${description}</p></section></div><p class="form-note">Les caractéristiques affichées proviennent de PokéAPI et correspondent à la forme standard. Les tables de rencontres restent spécifiques à Boundless Black 2.</p>${renderEncounters(item.id)}`;
}
function updateStateActions() {
  if (!selected) return;
  document.querySelectorAll("[data-state]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.state === status(selected.id)));
  });
}
async function showDetailPage(id) {
  const sequence = ++detailSequence;
  $("collectionPage").hidden = true;
  $("detailPage").hidden = false;
  selected = null;
  $("detailBody").innerHTML = `<p class="loading-detail">Chargement de la fiche n° ${String(id).padStart(4,"0")}…</p>`;
  document.querySelector(".state-actions").hidden = true;
  window.scrollTo(0, 0);
  try {
    const item = await info(id);
    if (sequence !== detailSequence || location.hash !== `#pokemon/${id}`) return;
    selected = item;
    $("detailBody").innerHTML = `<div class="detail-head"><img src="${item.image || ""}" alt=""><div><div class="num">N° ${String(item.id).padStart(4,"0")}</div><h1>${item.name}</h1><div class="types">${item.types.map(type => `<span class="type">${typeNames[type] || type}</span>`).join("")}</div><p class="muted">Génération ${item.generation}</p><span class="detail-status ${status(item.id)}">${label(status(item.id))}</span></div></div><div id="detailSections"><p class="loading-detail">Chargement des informations…</p></div>`;
    document.querySelector(".state-actions").hidden = false;
    updateStateActions();
    $("detailSections").innerHTML = await detailSections(item);
  } catch {
    if (sequence === detailSequence) {
      $("detailBody").innerHTML = `<p class="loading-detail">Impossible de charger cette fiche. Vérifie ta connexion Internet.</p>`;
      document.querySelector(".state-actions").hidden = true;
    }
  }
}
function openDetail(id) {
  const route = `#pokemon/${id}`;
  if (location.hash === route) showDetailPage(id);
  else location.hash = route;
}
function routeChanged() {
  const match = location.hash.match(/^#pokemon\/(\d{1,4})$/);
  if (match && Number(match[1]) >= 1 && Number(match[1]) <= TOTAL) showDetailPage(Number(match[1]));
  else {
    detailSequence++;
    selected = null;
    $("detailPage").hidden = true;
    $("collectionPage").hidden = false;
  }
}

document.querySelectorAll("[data-state]").forEach(button => button.onclick = () => {
  if (!selected) return;
  if (button.dataset.state === "none") delete states[selected.id];
  else states[selected.id] = button.dataset.state;
  persist();
  $("detailBody").querySelector(".detail-status").className = `detail-status ${status(selected.id)}`;
  $("detailBody").querySelector(".detail-status").textContent = label(status(selected.id));
  updateStateActions();
  renderMore(true);
});
$("backBtn").onclick = () => { location.hash = ""; };
window.addEventListener("hashchange", routeChanged);
$("search").oninput = () => renderMore(true);
$("statusFilter").onchange = () => renderMore(true);
$("genFilter").onchange = () => renderMore(true);
$("moreBtn").onclick = () => renderMore();
$("exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify({version:1,states},null,2)], {type:"application/json"});
  const link = document.createElement("a"); link.href = URL.createObjectURL(blob); link.download = "boundless-black-2-sauvegarde.json"; link.click(); URL.revokeObjectURL(link.href);
};
$("importFile").onchange = async event => {
  const file = event.target.files[0]; if (!file) return;
  try { const data = JSON.parse(await file.text()); if (!data.states) throw Error(); states = data.states; persist(); renderMore(true); alert("Sauvegarde importée."); }
  catch { alert("Fichier de sauvegarde invalide."); }
};
$("syncBtn").onclick = () => alert("La synchronisation cloud nécessite une configuration Supabase. Cette version conserve tes données localement et permet l’export/import. Consulte le README pour plus d’informations.");

async function load() {
  try {
    const [pokemon, encounterData] = await Promise.all([
      getJSON(`${API}pokemon-species/?limit=${TOTAL}`),
      getJSON("./data/encounters.json?v=4")
    ]);
    encounters = encounterData;
    all = pokemon.results.map((entry, index) => ({id:index+1,name:entry.name}));
    $("hint").textContent = `Pokédex chargé · ${TOTAL} espèces. Les rencontres spécifiques au jeu sont sourcées dans sa documentation officielle; les données absentes sont signalées.`;
    await renderMore();
    routeChanged();
  } catch {
    $("hint").textContent = "Impossible de charger le Pokédex ou les données de rencontres. Vérifie ta connexion puis recharge la page.";
  }
}
updateStats();
load();
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
