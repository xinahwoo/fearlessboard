// FearlessBoard core logic — pure, testable, no dependencies.
// Fearless Draft: champions picked in earlier games of a series cannot be
// picked again by either team in later games.

export const ROLES = ["Top", "Jungle", "Mid", "ADC", "Support"];

// Sample champion pool with role, tags and base strength (illustrative data,
// replaceable with GRID / scrim data via importHistory()).
export const CHAMPIONS = [
  ["Aatrox","Top",["engage","sustain"],52],["Renekton","Top",["lane","dive"],50],
  ["K'Sante","Top",["tank","peel"],51],["Jax","Top",["split","scaling"],49],
  ["Camille","Top",["split","pick"],50],["Rumble","Top",["aoe","lane"],51],
  ["Sejuani","Jungle",["engage","tank"],53],["Vi","Jungle",["pick","dive"],52],
  ["Lee Sin","Jungle",["early","pick"],50],["Kindred","Jungle",["scaling","carry"],48],
  ["Xin Zhao","Jungle",["early","dive"],51],["Maokai","Jungle",["engage","peel"],50],
  ["Ahri","Mid",["pick","roam"],52],["Azir","Mid",["scaling","dps"],50],
  ["Orianna","Mid",["aoe","scaling"],51],["Sylas","Mid",["dive","sustain"],50],
  ["Taliyah","Mid",["roam","peel"],51],["Akali","Mid",["dive","carry"],48],
  ["Ashe","ADC",["utility","pick"],52],["Varus","ADC",["poke","pick"],51],
  ["Kai'Sa","ADC",["scaling","dive"],51],["Jinx","ADC",["scaling","dps"],50],
  ["Ezreal","ADC",["poke","safe"],49],["Caitlyn","ADC",["lane","siege"],50],
  ["Rakan","Support",["engage","peel"],52],["Nautilus","Support",["engage","pick"],51],
  ["Lulu","Support",["peel","enchant"],50],["Renata Glasc","Support",["peel","disengage"],51],
  ["Karma","Support",["poke","shield"],50],["Leona","Support",["engage","tank"],49],
  ["Gnar","Top",["engage","lane"],50],["Sion","Top",["tank","engage"],49],
  ["Ambessa","Top",["dive","sustain"],51],["Aurora","Top",["dive","aoe"],50],
  ["Poppy","Top",["peel","tank"],50],["Fiora","Top",["split","scaling"],49],
  ["Nocturne","Jungle",["dive","pick"],51],["Skarner","Jungle",["engage","tank"],51],
  ["Pantheon","Jungle",["early","dive"],50],["Trundle","Jungle",["sustain","peel"],49],
  ["Wukong","Jungle",["engage","aoe"],50],["Brand","Jungle",["aoe","dps"],49],
  ["Viktor","Mid",["scaling","aoe"],50],["Syndra","Mid",["pick","dps"],50],
  ["Yone","Mid",["dive","scaling"],49],["Corki","Mid",["poke","scaling"],49],
  ["Hwei","Mid",["poke","aoe"],50],["Galio","Mid",["engage","peel"],50],
  ["Lucian","ADC",["lane","dps"],50],["Miss Fortune","ADC",["aoe","lane"],50],
  ["Zeri","ADC",["scaling","dps"],50],["Kalista","ADC",["lane","utility"],49],
  ["Smolder","ADC",["scaling","poke"],49],["Sivir","ADC",["waveclear","utility"],50],
  ["Thresh","Support",["pick","peel"],51],["Alistar","Support",["engage","peel"],50],
  ["Braum","Support",["peel","tank"],50],["Nami","Support",["enchant","peel"],50],
  ["Milio","Support",["enchant","shield"],50],["Rell","Support",["engage","tank"],50],
].map(([name, role, tags, strength]) => ({ name, role, tags, strength }));

// Draft order for one game (standard tournament pick/ban, simplified labels).
export const DRAFT_ORDER = [
  ["ban","blue"],["ban","red"],["ban","blue"],["ban","red"],["ban","blue"],["ban","red"],
  ["pick","blue"],["pick","red"],["pick","red"],["pick","blue"],["pick","blue"],["pick","red"],
  ["ban","red"],["ban","blue"],["ban","red"],["ban","blue"],
  ["pick","red"],["pick","blue"],["pick","blue"],["pick","red"],
].map(([type, side], i) => ({ step: i + 1, type, side }));

export function createSeries({ blue = "Cloud9", red = "Opponent", bestOf = 5 } = {}) {
  return { blue, red, bestOf, game: 1, fearlessUsed: [], games: [], current: freshGame() };
}
function freshGame() { return { bans: { blue: [], red: [] }, picks: { blue: [], red: [] }, step: 0 }; }

export function unavailable(state) {
  const c = state.current;
  return new Set([...state.fearlessUsed, ...c.bans.blue, ...c.bans.red, ...c.picks.blue, ...c.picks.red]);
}

export function legalChampions(state, champions = CHAMPIONS) {
  const used = unavailable(state);
  return champions.filter(c => !used.has(c.name));
}

export function applyAction(state, championName, champions = CHAMPIONS) {
  const turn = DRAFT_ORDER[state.current.step];
  if (!turn) throw new Error("Draft already complete; finish the game first.");
  const champ = champions.find(c => c.name === championName);
  if (!champ) throw new Error(`Unknown champion: ${championName}`);
  if (unavailable(state).has(championName)) {
    throw new Error(`${championName} is unavailable (banned, picked, or Fearless-locked from an earlier game).`);
  }
  const next = structuredClone(state);
  next.current[turn.type === "ban" ? "bans" : "picks"][turn.side].push(championName);
  next.current.step += 1;
  return next;
}

export function finishGame(state) {
  if (state.current.step < DRAFT_ORDER.length) throw new Error("Draft is not complete yet.");
  const next = structuredClone(state);
  next.games.push({ game: next.game, ...next.current });
  // Fearless: every picked champion (both teams) is locked for the rest of the series.
  next.fearlessUsed = [...new Set([...next.fearlessUsed, ...next.current.picks.blue, ...next.current.picks.red])];
  next.game += 1;
  next.current = freshGame();
  return next;
}

// --- Tendency analysis over historical pick/ban records ---
// records: [{ team, champion, action: "pick"|"ban", game: 1..5, win?: boolean }]
export function tendencies(records, team) {
  const rows = records.filter(r => r.team === team);
  const byChamp = new Map();
  for (const r of rows) {
    const e = byChamp.get(r.champion) ?? { champion: r.champion, picks: 0, bans: 0, wins: 0, games: 0, early: 0 };
    if (r.action === "pick") { e.picks++; if (r.win) e.wins++; }
    else e.bans++;
    if (r.game <= 2) e.early++;
    e.games++;
    byChamp.set(r.champion, e);
  }
  const total = rows.length || 1;
  return [...byChamp.values()]
    .map(e => ({ ...e, share: +(100 * e.games / total).toFixed(1),
      pickWinRate: e.picks ? +(100 * e.wins / e.picks).toFixed(1) : null }))
    .sort((a, b) => b.games - a.games || b.picks - a.picks);
}

// Heuristic draft score: base strength + tag synergy + role coverage.
// Transparent and explainable — not a black-box win predictor.
export function draftScore(pickNames, champions = CHAMPIONS) {
  const picks = pickNames.map(n => champions.find(c => c.name === n)).filter(Boolean);
  if (!picks.length) return { score: 50, reasons: ["No picks yet"] };
  const base = picks.reduce((s, c) => s + c.strength, 0) / picks.length;
  const tags = picks.flatMap(c => c.tags);
  const reasons = [`Average champion strength ${base.toFixed(1)}`];
  let bonus = 0;
  const count = t => tags.filter(x => x === t).length;
  if (count("engage") >= 2) { bonus += 2; reasons.push("+2 reliable engage (2+ engage tools)"); }
  if (count("peel") >= 2 && count("scaling") >= 1) { bonus += 2; reasons.push("+2 peel protects a scaling carry"); }
  if (count("poke") >= 2 && count("disengage") + count("peel") >= 1) { bonus += 1.5; reasons.push("+1.5 poke with disengage"); }
  if (count("engage") === 0) { bonus -= 3; reasons.push("-3 no engage tool"); }
  const roles = new Set(picks.map(c => c.role));
  if (picks.length === 5 && roles.size === 5) { bonus += 1; reasons.push("+1 full role coverage"); }
  if (picks.length === 5 && roles.size < 5) { bonus -= 2; reasons.push("-2 role overlap / missing role"); }
  return { score: +(base + bonus).toFixed(1), reasons };
}

export function winProbability(state, champions = CHAMPIONS) {
  const b = draftScore(state.current.picks.blue, champions).score;
  const r = draftScore(state.current.picks.red, champions).score;
  const p = 1 / (1 + Math.exp(-(b - r) / 4));
  return { blue: +(100 * p).toFixed(1), red: +(100 * (1 - p)).toFixed(1), blueScore: b, redScore: r };
}

// Recommend bans vs opponent tendencies, respecting Fearless locks.
export function recommendBans(state, records, opponentTeam, limit = 5) {
  const used = unavailable(state);
  return tendencies(records, opponentTeam)
    .filter(t => !used.has(t.champion) && t.picks > 0)
    .map(t => ({ champion: t.champion,
      priority: +(t.share * 1.5 + (t.pickWinRate ?? 50) * 0.3).toFixed(1),
      evidence: `${t.picks} picks (${t.share}% of tracked actions), ${t.pickWinRate ?? "—"}% win rate when picked, ${t.early} in Games 1–2` }))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, limit);
}

// How the pool shrinks by game — the Fearless planning view.
export function poolByGame(state, champions = CHAMPIONS) {
  const perGame = 10; // 10 picks locked per completed game
  return Array.from({ length: state.bestOf }, (_, i) => {
    const game = i + 1;
    const lockedBefore = game <= state.game
      ? Math.min(state.fearlessUsed.length, (game - 1) * perGame)
      : state.fearlessUsed.length + (game - state.game) * perGame;
    return { game, lockedBefore, poolLeft: Math.max(0, champions.length - lockedBefore) };
  });
}
