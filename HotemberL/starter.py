"""Compile starter draws from the actual portions used by the kitchen."""
import collections as co
import itertools as it
import statistics as st
import random


def starter_kits(items, ds, prices, slugify):
    index = {row[0]: i for i, row in enumerate(ds)}
    cost={r[0]:sum(prices[i]*g for i,g in r[5]) for r in ds}
    pool=[r for r in ds if r[2]<=2 and len(r[5])>=2]
    freq=co.Counter(i for r in pool for i,g in r[5])
    by=co.defaultdict(list)
    for r in pool:by[frozenset(i for i,g in r[5])].append(r)
    kits=[]
    for combo in it.combinations([k for k,n in freq.most_common(40)],4):
     if not any(items[k]['category'] in ('Thịt','Hải sản') for k in combo):continue
     if not any(items[k]['category']=='Rau củ' for k in combo):continue
     rows={slugify(r[1]):r for j in (2,3) for pair in it.combinations(combo,j) for r in by.get(frozenset(pair),[]) if 9000<=cost[r[0]]<=44000}
     if len(rows)<7:continue
     rr=list(rows.values())
     if len(set(r[19] for r in rr))<2:continue
     if len({i for r in rr for i,g in r[5]})!=4:continue
     kits.append(rr)
    def kit(rng):
     for attempt in range(500):
      menu=rng.sample(rng.choice(kits),7)
      stock=co.Counter()
      for r in menu:
       for i,g in r[5]:stock[i]+=g
      if len(stock)==4 and sum(stock.values())<=3500 and len(set(r[19] for r in menu))>=2 and 17500<=st.mean(cost[r[0]] for r in menu)<=29000:
       return [index[r[0]] for r in menu]
     raise ValueError('No valid starter kit')
    
    rng = random.Random(47)
    return [kit(rng) for _ in range(1024)]
