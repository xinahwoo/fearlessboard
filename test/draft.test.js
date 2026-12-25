import { test } from "node:test";
import assert from "node:assert/strict";
import { createSeries, applyAction, finishGame, legalChampions, tendencies,
  draftScore, winProbability, recommendBans, poolByGame, DRAFT_ORDER } from "../src/draft.js";
import { SAMPLE_HISTORY } from "../src/sample-data.js";

function playGame(state, names) {
  for (const n of names) state = applyAction(state, n);
  return finishGame(state);
}
const GAME1 = ["Varus","Ahri","Orianna","Sejuani","Ashe","Rakan",
  "Vi","Nautilus","Kai'Sa","Azir","Aatrox","Renekton",
  "Taliyah","Lulu","Caitlyn","Ezreal","Karma","K'Sante","Xin Zhao","Sylas"];

test("draft order has 10 bans and 10 picks", () => {
  assert.equal(DRAFT_ORDER.filter(d => d.type === "ban").length, 10);
  assert.equal(DRAFT_ORDER.filter(d => d.type === "pick").length, 10);
});

test("banned champion cannot be picked", () => {
  let s = applyAction(createSeries(), "Sejuani");
  assert.throws(() => applyAction(s, "Sejuani"), /unavailable/);
});

test("fearless locks Game 1 picks in Game 2 for both teams", () => {
  const s = playGame(createSeries(), GAME1);
  assert.equal(s.game, 2);
  assert.equal(s.fearlessUsed.length, 10);
  assert.throws(() => applyAction(s, "Vi"), /Fearless-locked/);
  assert.ok(!legalChampions(s).some(c => c.name === "Kai'Sa"));
});

test("cannot finish an incomplete draft", () => {
  assert.throws(() => finishGame(createSeries()), /not complete/);
});

test("tendencies aggregate picks, bans, win rate", () => {
  const t = tendencies(SAMPLE_HISTORY, "Opponent");
  const sej = t.find(x => x.champion === "Sejuani");
  assert.equal(sej.picks, 3);
  assert.equal(sej.pickWinRate, 66.7);
  assert.equal(t[0].champion, "Sejuani");
});

test("draft score rewards engage and penalizes none", () => {
  const good = draftScore(["Aatrox","Sejuani","Ahri","Ashe","Rakan"]);
  const bad = draftScore(["Jax","Kindred","Akali","Jinx","Lulu"]);
  assert.ok(good.score > bad.score);
  assert.ok(good.reasons.some(r => r.includes("engage")));
});

test("win probability sums to 100", () => {
  let s = createSeries();
  for (const n of GAME1.slice(0, 12)) s = applyAction(s, n);
  const p = winProbability(s);
  assert.ok(Math.abs(p.blue + p.red - 100) < 0.2);
});

test("ban recommendations carry evidence and skip locked champions", () => {
  const recs = recommendBans(createSeries(), SAMPLE_HISTORY, "Opponent");
  assert.equal(recs[0].champion, "Sejuani");
  assert.match(recs[0].evidence, /3 picks/);
  const s2 = playGame(createSeries(), GAME1);
  assert.ok(!recommendBans(s2, SAMPLE_HISTORY, "Opponent").some(r => r.champion === "Vi"));
});

test("pool shrinks across a best-of-5", () => {
  const pool = poolByGame(createSeries());
  assert.equal(pool[0].lockedBefore, 0);
  assert.ok(pool[4].poolLeft < pool[0].poolLeft);
});
