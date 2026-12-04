/* ロースター一覧に「いま買える豆が無い店」が出ないことを確かめる。
 *
 * 実測（2026-11）: 図鑑431店のうち156店が豆0件、さらに3店が過去の記録
 * （ARCHIVE）しか残っていない状態だった。名前だけ並んで押しても
 * 何も無い店は、図鑑として正しくない。
 *
 * 数えるのは NOW だけ。売り切れや過去の記録しか無い店は、いまその店の
 * 棚から豆のログが取れていないということなので出さない。
 * 消えたことは画面を見ても分からないので、機械に見張らせる。
 *
 *   node tests/test_roaster_list.mjs
 */
/* 図鑑のコードは Next.js 向けに拡張子なしで輸入している（import "./currency"）。
 * 素の node はそれを解決しないので、試験の側で .js を足して読む。
 * 本体の書き方をこの試験のために変えるのは筋が違う。 */
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith(".") && !/\.[cm]?js$/.test(spec)) {
      try {
        const url = new URL(spec + ".js", ctx.parentURL);
        if (existsSync(fileURLToPath(url))) return next(spec + ".js", ctx);
      } catch { /* 解決できなければそのまま渡す */ }
    }
    return next(spec, ctx);
  },
});

const { filterRoasters, countNowByRoaster, countAllByRoaster } =
  await import("../frontend/components/lib/catalog.js");

const R = {
  withnow:  { name: "Now Roaster",   city: "東京",   country: "JP" },
  soldonly: { name: "Sold Roaster",  city: "京都",   country: "JP" },
  archonly: { name: "Arch Roaster",  city: "福岡",   country: "JP" },
  empty:    { name: "Empty Roaster", city: "Oslo",   country: "NO" },
};
const BEANS = [
  { r: "withnow",  status: "now" },
  { r: "withnow",  status: "sold" },
  { r: "soldonly", status: "sold" },
  { r: "archonly", status: "archive" },
];

const now = countNowByRoaster(BEANS);
const all = countAllByRoaster(BEANS);
const keys = (f = {}) => filterRoasters(R, now, f, all).map(([k]) => k);

const fails = [];
const eq = (label, got, want) => {
  const a = JSON.stringify(got), b = JSON.stringify(want);
  if (a !== b) fails.push(`${label}: ${a} ≠ ${b}`);
};

// 豆が1件も無い店は出ない
eq("豆0件の店は出ない", keys().includes("empty"), false);
// 売り切れ・過去の記録しか無い店も出ない（いま棚から取れていない）
eq("売り切れだけの店は出ない", keys().includes("soldonly"), false);
eq("アーカイブだけの店は出ない", keys().includes("archonly"), false);
eq("在庫がある店は出る", keys().includes("withnow"), true);
eq("出る店数", keys().length, 1);
// 並びは在庫の多い順のまま
eq("在庫のある店が先", keys()[0], "withnow");
// 検索しても豆0件の店は出てこない
eq("検索でも出ない", keys({ query: "Empty" }), []);
eq("検索でも売り切れだけの店は出ない", keys({ query: "Sold" }), []);
eq("検索は効く", keys({ query: "Now" }), ["withnow"]);
eq("都市でも引ける", keys({ query: "東京" }), ["withnow"]);

// 数え方そのもの
eq("全状態の合計", all, { withnow: 2, soldonly: 1, archonly: 1 });
eq("NOWだけの合計", now, { withnow: 1 });

// 件数を渡さなければ今までどおり全店出す（呼び忘れで静かに消えないこと）
eq("件数を渡さなければ絞らない",
  filterRoasters(R, now, {}).map(([k]) => k).includes("empty"), true);

if (fails.length) {
  console.log("✗ ロースター一覧");
  for (const f of fails) console.log("   " + f);
  process.exit(1);
}
console.log("✓ いま買える豆が無い店は一覧に出ないこと 13件");
