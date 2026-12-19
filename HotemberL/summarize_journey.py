"""Summarize matched headless trajectories. Usage: python summarize_journey.py path/to/runs.csv"""
import csv
import statistics as st
import sys
from pathlib import Path
from collections import defaultdict

labels = [
    "Chỉ giao gấp", "Nhập hàng quen", "Theo thời tiết, chỉ nhập hàng quen",
    "Khám phá", "Khám phá, chậm", "Khám phá, nhanh", "Ít đi chợ và ít đọc tin",
    "Chơi chậm, ít nâng sao", "Khám phá, nhập theo lãi",
]


def summarize(source):
    runs = defaultdict(dict)
    with source.open(encoding="utf8") as f:
        for row in csv.DictReader(f):
            key = int(row["case"]), int(row["seed"])
            turn = int(row["n"] or 0)
            assert turn not in runs[key]
            runs[key][turn] = {k: int(v) for k, v in row.items() if v.isdigit()}
    seeds = sorted({s for c, s in runs})
    shifts = next(iter(runs.values()))[1]["shifts"]
    assert len(runs) == len(labels) * len(seeds)
    for seed in seeds:
        assert len({runs[c, seed][1]["starter"] for c in range(len(labels))}) == 1
    for run in runs.values():
        last = run[max(run)]
        assert max(run) == last.get("blocked", shifts + 1) - 1
        assert last["bytes"] < 50000
        for n, r in run.items():
            assert r["n"] == n and r["boughtUsed"] <= r["unlocks"]
            assert r["served"] <= r["planned"]
            if n < 30:
                assert r["munTypes"] == 0
    print(f"{len(seeds)} seeds, {len(set(run[1]['starter'] for run in runs.values()))} kits, "
          f"{len(runs)} runs, {sum(map(len,runs.values()))} shifts, "
          f"{sum(max(r)<shifts for r in runs.values())} stopped, peak {max(r[max(r)]['bytes'] for r in runs.values())} bytes")
    output = []
    for c, label in enumerate(labels):
        group = [runs[c, seed] for seed in seeds]
        for n in sorted({5, 10, 15, 20, 25, 29, 30, shifts}):
            rows = [run[n] for run in group if n in run]
            if not rows:
                continue
            def total(k):
                return sum(row[k] for row in rows)
            def med(k):
                return st.median(row[k] for row in rows)
            def pct(a, b):
                return round(100*a/b, 1) if b else ""
            output.append(dict(case=c, name=label, shift=n, runs=len(rows),
                servedPct=pct(total("served"), total("planned")), servedMedian=med("served"),
                fishMedian=med("fish"), fishMin=min(row["fish"] for row in rows),
                unlockMedian=med("unlocks"), unlockTotal=total("unlocks"), boughtUsed=total("boughtUsed"),
                usedPct=pct(total("boughtUsed"), total("unlocks")), forgedMedian=med("forged"),
                usableMedian=med("usable"), typesMedian=med("types"),
                reliefPct=pct(total("relief"),n*len(rows)), restPct=pct(total("rest"),n*len(rows)),
                weatherPct=pct(total("weather"),total("served")), varietyPct=pct(total("prizes"),n*len(rows)),
                autoPct=pct(total("auto"),total("served")), debtRuns=sum(r["missDebt"]>0 for r in rows),
                munTypesMedian=med("munTypes"), rankJump=sum(r["rankNext"]-r["rankBeforePay"]>=2 for r in rows),
                **{f"rank{i}":sum(r["rankNext"]==i for r in rows) for i in range(1,6)}))
    with source.with_name(source.stem+"-summary.csv").open("w",encoding="utf-8-sig",newline="") as f:
        writer = csv.DictWriter(f,fieldnames=list(output[0]))
        writer.writeheader()
        writer.writerows(output)
    for n in [29,30,shifts]:
        for a,b in [(2,1),(3,2),(8,3)]:
            diff = [runs[a,s][n]["fish"]-runs[b,s][n]["fish"] for s in seeds
                    if n in runs[a,s] and n in runs[b,s]]
            if diff:
                print(n,a,b,"fish diff",st.median(diff),"wins",sum(d>0 for d in diff),"/",len(diff))


if __name__ == "__main__":
    summarize(Path(sys.argv[1]))
