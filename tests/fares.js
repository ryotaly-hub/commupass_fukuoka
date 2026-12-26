// 運賃計算の確認。実行: node tests/fares.js
// 期待値は公式の連絡定期表と Yahoo!路線情報の額（2026-12-26 参照）。運賃表を差し替えたら期待値も更新する。
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const read = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const app = read('app.js');
const ctx = vm.createContext({ localStorage: { getItem: () => null, setItem() {} }, document: { addEventListener() {} }, window: { addEventListener() {} }, navigator: {} });
const { ALL_STATIONS, routeWithVia, passStructures, officialFare, rankedStructures } = vm.runInContext(
  `${read('data.js')}\n${app.slice(0, app.indexOf(' * 出勤日数エンジン')).replace(/\/\* -+\s*$/, '')}
  ;({ ALL_STATIONS, routeWithVia, passStructures, officialFare, rankedStructures })`, ctx);

// 1枚の定期の [片道, 1ヶ月, 3ヶ月, 6ヶ月]
const CASES = [
  ['姪浜', '博多', 300, 11850, 33780, 63990, '地下鉄3区'],
  ['姪浜', '福大前', 380, 12570, 35830, 67880, '地下鉄6区はちかパス'],
  ['九大学研都市', '筑前前原', 270, 8820, 25390, 45650, 'JR'],
  ['土井', '長者原', 210, 7130, 20440, 36200, '香椎線の特定額'],
  ['香椎', '宇美', 340, 11210, 32260, 56680, '香椎線の擬制キロ'],
  ['須恵', '博多', 340, 11000, 31700, 55560, '香椎線〜篠栗線の直通'],
  ['新宮中央', '桂川', 760, 28900, 83190, 149230, '片道は環状部の安い方'],
  ['西鉄香椎', '西鉄新宮', 300, 11290, 32180, 60970, '西鉄'],
  ['貝塚', '唐の原', 240, 10090, 28760, 54490, '貝塚線の据え置き'],
  ['香椎宮前', '和白', 240, 8650, 24660, 46710, '貝塚線の据え置き'],
  ['下山門', '赤坂', 440, 16040, 45870, 85060, '姪浜接続の割引'],
  ['名島', '箱崎九大前', 330, 14060, 40080, 75930, '貝塚接続の割引'],
  ['次郎丸', '竹下', 540, 19260, 55090, 102410, '連絡ちかパス'],
  ['筑前前原', '吉塚', 640, 23120, 66230, 121020, 'JR〜地下鉄〜JR の通算'],
];
for (const [a, b, ...want] of CASES) {
  const name = want.pop();
  for (const [x, y] of [[a, b], [b, a]]) {
    const f = officialFare(passStructures(routeWithVia(x, y, '')).find(s => s.legs.length === 1).legs[0]);
    assert.deepStrictEqual([f.ic, f.m1, f.m3, f.m6], want, `${x}〜${y}（${name}）`);
  }
}

let n = 0;
for (const a of ALL_STATIONS) for (const b of ALL_STATIONS) {
  if (a === b) continue;
  const r = routeWithVia(a, b, '');
  if (r.segs.every(s => s.from === s.to)) continue;   // 徒歩だけの組
  for (const s of rankedStructures(r)) assert(s.complete && s.icRound && s.m1 < s.m3 && s.m3 < s.m6, `${a}〜${b}: ${s.label}`);
  n++;
}
console.log(`OK: 期待値 ${CASES.length} 区間（往復）、金額が出る駅の組 ${n}`);
