"""レアロット（GEISHA / SIDRA / COE / CGLE）の印のつけ方を確かめる。

レアロットの画面は豆につけた印（vt・coe・cgle）でカテゴリを組んでいる。
印がつかない豆は、図鑑にはあっても一覧には出てこない。消えていることが
画面を見ても分からないので、ここで縛る。

■ 実測で見つかった取りこぼし（2026-11、巡回の豆10,967件）

中国語圏の店は「藝伎」「藝妓」と書く。この書き方のゲイシャが17件あり、
うち14件が印なしで埋もれていた（英語の綴りが併記されていた3件だけ
拾えていた）。GEISHA の一覧は 369件 → 374件になった。
残りは掛耳（ドリップバッグ）か、売り切れ・値段なしのもの。

  python tests/test_rare_lot.py
"""
from __future__ import annotations
import importlib.util
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location("bfd", ROOT / "scripts" / "build_frontend_data.py")
bfd = importlib.util.module_from_spec(spec)
sys.modules["bfd"] = bfd
try:
    spec.loader.exec_module(bfd)
except SystemExit:          # main() は実行させない
    pass

fails = []


def check(label, got, want):
    if got != want:
        fails.append(f"{label}: {got!r} ≠ {want!r}")


# ---- ゲイシャ。実際に図鑑に並んでいた名前をそのまま置く ----
for title in [
    "Panama Hacienda La Esmeralda Geisha Washed",
    "Ethiopia Gesha Village Natural",
    "パナマ ゲイシャ ナチュラル",
    # 中国語圏（繁体字・簡体字）。これを読めず14件が埋もれていた
    "哥倫比亞 托利馬 阿貝松・普拉達 藝伎｜Albeirson Prada 水洗",
    "哥倫比亞天堂莊園 薩瑪 經典藝妓COLOMBIA Finca el Paraíso Geisha Salma",
    "衣索比亞 耶加雪菲 紫耀藝伎 日曬 G1",
    "淺焙 | 巴拿馬 莫拉系列 波奎特小農 藝伎 水洗 | 0.5 lbs",
    "云南 艺伎 日晒",
    "파나마 게이샤 내추럴",
]:
    check(f"ゲイシャ {title[:26]}", bfd._variety(title, ""), "geisha")

check("タグからも読む", bfd._variety("Panama Esmeralda", "geisha, panama"), "geisha")

# ---- シドラ ----
for title in ["Colombia Sidra Washed", "コロンビア シドラ", "Ecuador - Sidra - Natural"]:
    check(f"シドラ {title[:22]}", bfd._variety(title, ""), "sidra")
# シドラとゲイシャが並ぶときはシドラを採る（希少度の高いほうに寄せる既存の順）
check("両方あればシドラ", bfd._variety("Sidra & Geisha Lot", ""), "sidra")

# ---- ブレンドは希少ロットに出さない ----
for title in [
    "Geisha Blend 200g", "ゲイシャブレンド", "Sidra Blend",
    # 中国語の「配方」「綜合豆」もブレンドの意味
    "藝伎配方 淺烘焙", "經典調合豆 綜合豆 藝伎",
]:
    check(f"ブレンドは外す {title[:20]}", bfd._variety(title, ""), "")

# ---- ゲイシャでもシドラでもないもの ----
for title in ["Ethiopia Yirgacheffe Washed", "Colombia Pink Bourbon", "肯亞 水洗"]:
    check(f"印をつけない {title[:22]}", bfd._variety(title, ""), "")

# ---- COE ----
for title in [
    "COSTA RICA COE 2025 #8 Leoncio Manuel Antonio Barrantes Zuniga Natural",
    "Cup of Excellence Honduras #4 Las Virginias - Anaerobic Washed",
    "Ethiopia Yirgacheffe Worka COE#26 Farm",
    "カップ・オブ・エクセレンス 入賞ロット",
]:
    check(f"COE {title[:26]}", bfd._is_coe(title), True)
check("COEでない", bfd._is_coe("Colombia Coexist Blend"), False)
check("順位を読む", bfd._coe_rank("COSTA RICA COE 2025 #8 Natural"), 8)
check("○位も読む", bfd._coe_rank("COE 12位 ロット"), 12)
check("th も読む", bfd._coe_rank("4th place lot"), 4)
check("順位が無い", bfd._coe_rank("Cup of Excellence Farm"), None)
check("40位より下は順位として扱わない", bfd._coe_rank("#99 Lot"), None)

# ---- CGLE。農園名だけで拾うと誤爆するので、実測で並んでいた名前で縛る ----
for title, origin in [
    ("CGLE 17 Washed", ""),
    ("Colombia - Cafe Granja La Esperanza Cerro Azul Geisha Hybrid Washed", "コロンビア"),
    ("Las Margaritas #00305 by CGLE", ""),
    ("Colombia Cerro Azul Honey Gesha Filter - Single Origin", "コロンビア"),
]:
    check(f"CGLE {title[:30]}", bfd._is_cgle(title, origin), True)
# 名前が似ているだけの別農園・他国の同名農園は拾わない
check("Granja Paraíso は別農園", bfd._is_cgle("Granja Paraiso 92 Colombia", "コロンビア"), False)
check("コスタリカの La Esperanza", bfd._is_cgle("Costa Rica La Esperanza Washed", "コスタリカ"), False)
check("他国の Cerro Azul", bfd._is_cgle("Mexico Cerro Azul Natural", "メキシコ"), False)

if fails:
    print("✗ レアロットの印")
    for f in fails:
        print("   " + f)
    raise SystemExit(1)
print("✓ レアロットの印（ゲイシャ・シドラ・COE・CGLE）40件")
