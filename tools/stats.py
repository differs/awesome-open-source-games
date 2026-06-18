#!/usr/bin/env python3
"""
统计分析脚本 — 输出游戏集的各种统计数据
"""
import json
from pathlib import Path
from collections import Counter

DATA = Path(__file__).resolve().parent.parent / "data" / "games.json"


def load():
    with open(DATA) as f:
        return json.load(f)


def main():
    games = load()
    n = len(games)

    # 基础统计
    total_stars = sum(g["stars"] for g in games)
    multi_count = sum(1 for g in games if g["multiplayer"])
    langs = Counter()
    genres = Counter()
    cats = Counter()
    platforms = Counter()

    for g in games:
        # 语言取主要部分
        lang_main = g["language"].split(" / ")[0].split("/")[0].strip()
        langs[lang_main] += 1
        genres[g["genre"].split(" /")[0]] += 1
        cats[g["category"]] += 1
        for p in g["platform"]:
            platforms[p] += 1

    print("=" * 54)
    print(f"  Awesome Open-Source Games — 统计报告")
    print("=" * 54)
    print(f"\n  项目总数:        {n}")
    print(f"  总 Star 数:     {total_stars:,}")
    print(f"  平均 Star:      {total_stars // n:,}")
    print(f"  支持联机:        {multi_count} ({multi_count/n*100:.0f}%)")
    print(f"  编程语言种数:    {len(langs)}")
    print(f"  游戏类型种数:    {len(genres)}")
    print()

    # 语言分布
    print("  📊 语言分布")
    print("  " + "-" * 40)
    for lang, count in langs.most_common():
        bar = "█" * count
        print(f"  {lang:>12s}  {bar}  {count}")
    print()

    # 类型分布
    print("  📊 类型分布")
    print("  " + "-" * 40)
    for genre, count in genres.most_common():
        bar = "█" * count
        print(f"  {genre:>12s}  {bar}  {count}")
    print()

    # 分类分布
    print("  📊 分类分布")
    print("  " + "-" * 40)
    cat_names = {"elite": "🏆 顶级", "notable": "⭐ 优秀", "solid": "🔥 优质", "gem": "🌱 亮点"}
    for cat, count in cats.most_common():
        print(f"  {cat_names.get(cat, cat):>8s}  {'█' * count}  {count}")
    print()

    # 平台分布
    print("  📊 平台分布")
    print("  " + "-" * 40)
    for plat, count in platforms.most_common():
        print(f"  {plat:>10s}  {'█' * count}  {count}")
    print()

    # 按星级排名
    print("  🏆 Top 10 项目")
    print("  " + "-" * 40)
    sorted_games = sorted(games, key=lambda g: g["stars"], reverse=True)
    for i, g in enumerate(sorted_games[:10], 1):
        stars = f"{g['stars']/1000:.1f}k".rjust(6)
        print(f"  {i:>2d}. {stars}  {g['name']:<24s}  {g['language']:<12s}  {g['genre']}")


if __name__ == "__main__":
    main()
