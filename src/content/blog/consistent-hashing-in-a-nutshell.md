---
title: "Consistent Hashing in a Nutshell"
description: "Why hash(key) % N falls apart the moment you add a server, and how a hash ring with virtual nodes moves only a small slice of keys instead. A sample post."
date: 2026-07-14
category: "Distributed Systems"
topics: ["hashing", "scalability", "system-design"]
---

Say you spread cache keys across four servers with `hash(key) % 4`. It works well
until traffic grows and you add a fifth server. Now every key is placed with
`hash(key) % 5`, and a key only stays put if both formulas agree. For uniformly
distributed hashes that happens for just 1 in 5 keys, so **about 80% of your cache
moves at once**. Your hit rate collapses exactly when you needed more capacity.

## The ring

Consistent hashing maps both servers and keys onto the same circle of hash values.
A key belongs to the first server you meet walking clockwise from the key's position.

When a server joins, it only takes over the keys between itself and the server before
it on the ring. Everything else stays where it was.

| Change                    | `hash % N`         | Consistent hashing   |
| ------------------------- | ------------------ | -------------------- |
| Add a 5th server to 4     | ~80% of keys move  | ~20% of keys move    |
| Remove 1 server out of 5  | ~80% of keys move  | only its keys move   |

## Virtual nodes

With one point per server, the arcs between servers come out uneven and some servers
get far more keys than others. The fix is to give each server many points on the ring
(often 100 or more), which averages the load out.

```python
import bisect
import hashlib


def h(key: str) -> int:
    return int(hashlib.md5(key.encode()).hexdigest(), 16)


class Ring:
    def __init__(self, nodes, vnodes=100):
        self.vnodes = vnodes
        self.points = []  # sorted positions on the ring
        self.owner = {}   # position -> node
        for node in nodes:
            self.add(node)

    def add(self, node):
        for i in range(self.vnodes):
            p = h(f"{node}#{i}")
            bisect.insort(self.points, p)
            self.owner[p] = node

    def get(self, key):
        i = bisect.bisect(self.points, h(key)) % len(self.points)
        return self.owner[self.points[i]]
```

The `% len(self.points)` wraps around the ring, so keys past the last point land on
the first server. Adding a node is just `ring.add("cache-5")`, and only the keys that
now fall on its points change owners.
