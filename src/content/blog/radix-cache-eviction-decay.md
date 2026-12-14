---
title: "LRU Forgets Too Fast, LFU Never Forgets: Decay Eviction for the Radix KV Cache"
description: "I measured eviction policies for SGLang's radix prefix cache. LRU threw away a prefix with 150 hits after 7 idle seconds; LFU swung 37.9 points between workloads. A time-decayed frequency score with a 10-second half-life beat both, at 69.3% hit rate."
date: 2026-09-01
category: "LLM Inference"
topics: ["kv-cache", "sglang", "eviction", "caching", "llm-inference"]
---

**TL;DR:** In SGLang's radix cache, the eviction policy decides which shared prompt prefixes
stay on the GPU. I benchmarked LRU, LFU and a **time-decayed frequency** policy on two workloads
built to pull in opposite directions. Decay with a 10-second half-life reached a **69.3%** overall
hit rate, **+5.7 points over LRU** with the same stability, while LFU's hit rate swung
**37.9 points** depending on the workload.

## Why eviction matters here

SGLang keeps the KV cache of previous requests in a radix tree keyed by token prefixes. When a
new request shares a prefix with an old one (a system prompt, a few-shot block, a long document),
the matching KV is reused instead of recomputed. GPU memory is finite, so when the pool fills up
something has to go. That choice is the eviction policy, and it decides your prefix hit rate.

The two classic answers both fail in predictable ways:

- **LRU** keeps whatever was touched last. It has no memory of *how useful* a prefix was, so a
  heavily reused prefix that sits idle for a few seconds loses to a one-off request that just
  arrived.
- **LFU** keeps whatever was hit most. Its hit counts only ever grow, so a prefix hammered an hour
  ago still outranks one that is warm right now. The cache fills with stale celebrities.

## The setup

| | |
| --- | --- |
| Model | Llama-3.1-8B-Instruct |
| GPU | NVIDIA L40S |
| KV pool | 24,576 tokens (3 GiB) |
| Working set | 165K tokens |
| Requests | 1,000 per arm |
| Churn / pool | 3.8× |

The working set is almost 7× the pool, so eviction runs constantly. Two discriminator workloads
stress the policies from opposite sides:

- **Revival:** a cohort of prefixes goes quiet and then comes back. A good policy remembers they
  were valuable.
- **Pollution:** a wave of new prefixes floods the cache. A good policy doesn't let them push out
  the prefixes that keep paying off.

## The policy: decayed frequency

The idea is to sit between LRU and LFU: a node keeps its frequency credit while it is still being
used and sheds it once it goes cold. Each node's eviction priority is its hit count, halved for
every `half_life` seconds since its last access. The lowest score is evicted first:

```text
score = hit_count × 2^(−age / half_life)
```

The strategy plugs into the radix cache's eviction interface:

```python
class DecayStrategy(EvictionStrategy):
    """Time-decayed frequency. Lowest score is evicted first.

        score = hit_count * 2 ** (-age / half_life)

    LFU never forgets: hit_count is monotonic, so a prefix hammered once an
    hour ago outranks one that is warm now. LRU forgets everything except the
    last touch. This sits between: a node keeps its frequency credit while it
    is still being used and sheds it once it goes cold.
    """

    def __init__(self, half_life: float = 30.0):
        # A bare assert vanishes under `python -O`; this is the policy's only
        # guard against a zero/negative/NaN half-life
        # (2 ** (-age / 0) is a ZeroDivisionError at the first eviction).
        if not (math.isfinite(half_life) and half_life > 0):
            raise ValueError(f"half_life must be finite and positive, got {half_life!r}")
        self.half_life = half_life

    def get_priority(self, node: TreeNode) -> float:
        age = time.monotonic() - node.last_access_time
        return node.hit_count * (2.0 ** (-age / self.half_life))
```

The half-life is the one knob. A short half-life behaves more like LRU; a long one behaves more
like LFU.

## Results

| Policy | Revival cohort | Pollution new | Spread | Overall revival | Overall pollution | Overall avg |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LRU | 83.0% | 83.0% | 0.0 | 63.6% | 63.6% | 63.6% |
| LFU | 96.6% | 58.7% | 37.9 | 69.8% | 65.5% | 67.7% |
| **Decay, hl=10** | **82.0%** | **82.0%** | **0.0** | **69.3%** | **69.3%** | **69.3%** |
| Decay, hl=30 | 79.1% | 75.3% | 3.8 | 68.4% | 67.9% | 68.2% |
| Decay, hl=60 | 89.8% | 68.5% | 21.3 | 69.3% | 66.9% | 68.1% |
| Decay, hl=120 | 89.8% | 51.9% | 37.9 | 69.3% | 65.2% | 67.3% |

"Spread" is the gap between the two workloads: how much a policy's behaviour depends on traffic
it can't control.

### LRU is stable, but stable at the bottom

LRU scores the same 83% on both discriminators. It is indifferent, which sounds good until you look
at the overall hit rate: 63.6%, the lowest of every policy tested. In the mixed phase, with a hot
cohort plus background traffic, LRU's background hit rate collapses to **40.3%**. Every
frequency-aware policy keeps it above 60%.

### LFU wins one workload and loses the other

LFU is the best policy on revival (96.6%) because it never forgets the returning cohort. The same
property sinks it on pollution (58.7%). Compared with LRU it trades about 24 points of pollution
for 14 points of revival. A 37.9-point swing is not something you can deploy without knowing your
traffic in advance.

### The half-life moves you along the frontier

The two workloads pull the half-life in opposite directions: revival wants it long, pollution wants
it short. At 120 seconds decay behaves like LFU (the same 37.9-point spread). At 10 seconds it
matches LRU's zero spread **while carrying the highest overall hit rate, 69.3%**.

### What LRU actually throws away

Two measurements made LRU's weakness concrete for me:

- **Age at eviction:** nothing in LRU's cache survives 11 seconds. Decay keeps nodes for up to two
  minutes when they keep earning their place.
- **The most reused prefix discarded:** LRU evicted a prefix with **150 demonstrated hits** because
  it had been idle for seven seconds.

I also counted "bad evictions": evictions that discarded a node with 3 or more hits, split by
whether the node was still warm. This is the failure the decay score is designed to avoid.

## A negative result: size-normalized decay

Plain decay treats a 2,048-token system prefix and a 16-token question tail as equally expensive
to keep, even though the first occupies 128× the token budget. Object caches solved this long ago
by scoring *value density*: GDSF (Cherkasova, WebNet 1998) and Hyperbolic caching (Blankstein et
al., ATC'17). I couldn't find a published size-normalized decayed score for prefix trees, so I
tried one:

```python
class SizeNormalizedDecayStrategy(DecayStrategy):
    """Decayed frequency per token (GDSF/Hyperbolic-style value density).

        score = hit_count * 2 ** (-age / half_life) / len(node.key)
    """

    def get_priority(self, node: TreeNode) -> float:
        # max(len, 1): the root carries an empty key; it is never evictable,
        # but get_priority must stay total and finite for every node.
        return super().get_priority(node) / max(len(node.key), 1)
```

I pre-registered the A/B before running it. The verdict: **rejected for shared-prefix traffic.** It
trailed plain decay on both discriminators (66.9% vs 69.3%) and on a Zipf shared-prefix workload
(70.7% vs 72.4%), tied at saturation, and still beat LRU everywhere.

The reason is specific to prefix trees. In a radix cache, **node size correlates positively with
shared-prefix value**: the big nodes are the long system prompts and documents that many requests
share. Density scoring taxes exactly the highest-reuse nodes. For equal-size nodes the ordering
reduces to plain decay, so nothing is lost by keeping it around as a documented negative result.
One caveat: it reused the half-life tuned for plain decay, so a half-life sweep for this variant is
the only legitimate follow-up.

## Takeaways

- **LRU is predictable but leaves hit rate on the table.** It cannot tell a valuable idle prefix
  from a worthless one.
- **LFU's quality depends on traffic you don't control.** A 37.9-point swing is a deployment risk,
  not a tuning detail.
- **Decayed frequency gets the best of both.** With a short half-life it is as stable as LRU and
  scores higher than LFU on average.
- **Classic cache ideas don't always transfer to prefix trees.** Value density helps object caches
  and hurts radix caches, because size and reuse point the same way.
