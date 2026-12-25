// Illustrative sample history (synthetic, labeled as such in the UI).
// Replace with GRID export / scrim logs: same record shape.
const rows = [
  ["Opponent","Sejuani","pick",1,true],["Opponent","Sejuani","pick",1,true],
  ["Opponent","Sejuani","pick",2,false],["Opponent","Ahri","pick",1,true],
  ["Opponent","Ahri","pick",2,true],["Opponent","Ashe","pick",1,false],
  ["Opponent","Rakan","pick",1,true],["Opponent","Varus","ban",1],
  ["Opponent","Orianna","ban",2],["Opponent","Vi","pick",3,true],
  ["Opponent","Kai'Sa","pick",3,false],["Opponent","Nautilus","pick",2,true],
  ["Cloud9","Vi","pick",1,true],["Cloud9","Ahri","ban",1],
  ["Cloud9","Ashe","pick",2,true],["Cloud9","Rakan","ban",2],
];
export const SAMPLE_HISTORY = rows.map(([team, champion, action, game, win]) =>
  ({ team, champion, action, game, win: win ?? null }));
