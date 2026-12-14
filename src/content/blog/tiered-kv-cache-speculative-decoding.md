---
title: "Tiered KV Cache Serving with Speculative Decoding: What v0.2.0 Measured"
description: "A tiered KV cache on SGLang v0.5.17 that demotes reusable prefixes into a quantized pool instead of evicting them. Combined with ngram speculative decoding it delivered +165% goodput. Here is what it wins, what it costs, and where it should stay off."
date: 2026-09-11
category: "LLM Inference"
topics: ["kv-cache", "sglang", "speculative-decoding", "quantization", "llm-inference"]
---

**TL;DR:** v0.2.0 of my inference engine serves **tiered KV cache** on top of SGLang v0.5.17. Instead of
evicting reusable prefixes, it demotes them into a compressed pool and promotes them back at GPU
speed when they are needed again. On a workload with repeated prefixes, the tier alone lifts the
prefix hit rate from **12.7% to 52.6%**. Adding **ngram speculative decoding** takes goodput from
1.549 to **4.106 good requests/s (+165%)**. It has real costs too, and I list them up front.

This builds on my [radix cache eviction work](/blogs/radix-cache-eviction-decay/): the decay policy
from that post is the eviction policy the tier runs with.

## What the tier does

A normal radix cache has one choice when memory runs out: evict. Evicted KV is gone, and the next
request that needs that prefix pays the full prefill again.

The tier adds a second home. Nodes that show reuse are **demoted** into a separate pool stored in a
compact format, and **promoted** back into the bf16 tree when a request matches them again:

- **Reuse-triggered demotion and bidirectional promotion.** Only KV that has shown it gets reused is
  worth keeping.
- **Demoted pool formats:** fp8, plus TurboQuant k8v4, k8v2 (a nested grid) and 4bit_nc.
- **Decay / LRFU and decay-gdsf eviction** for the primary tree.
- **Prometheus metrics** for demotion and promotion.

Attention always reads bf16 storage. KV that was never demoted is bit-exact. KV that was demoted and
promoted back is restored through the codec, and a quality canary gates it.

## The build

- **Engine:** SGLang **v0.5.17**, my first upstream absorption, plus 10 residual patches. The patches
  round-trip byte-exactly against the pristine tag in both directions. Every earlier claim was
  re-proven on the new base with a 12-cell regression grid.
- **Dependencies:** a curated serving closure of **179 pins**, cut from a 217-pin freeze. Every prune
  is backed by evidence and a full serving rehearsal on the pruned set. torch 2.11 (cu129),
  flashinfer 0.6.15, Python 3.11, and one CUDA line (12.9) end to end.
- **Image:** 24.4 GB on disk and 8.27 GB pushed, 16% smaller than v0.1.0. An SBOM is generated
  inside the build from the installed packages.

## Results

All numbers come from the regression grid, n=3 unless noted, Llama-3.1-8B-Instruct.

### The recommendation ladder

On the 1.9× revisit workload, each rung was measured:

| Configuration | Goodput (good req/s) |
| --- | ---: |
| Tier (TurboQuant k8v4 pool) | 1.549 |
| + mixed-chunk prefill (speculative decoding off) | 1.924 (+24%) |
| **+ ngram speculative decoding** | **4.106 (+165%)** |

- **Tier vs baseline:** prefix hit rate 52.6% vs 12.7%.
- **Tier + ngram:** 4.106 good/s [4.082..4.126], hit 52.8%, zero churn, quality canary at parity.
- **Mixed-chunk and ngram don't stack.** Both attack decode time, so I measured the pair as
  redundant. Use one or the other.

### Speculative decoding: which drafts compose

- **ngram** composes with the tier and is the new headline.
- **EAGLE3** serves fine on the stock engine, but I refuse tier composition at build time for a
  structural reason. The draft and target models share one slot allocator, and the demotion pool
  preserves target-layer KV only.

### Against HiCache at equal GPU memory

With HiCache in its default configuration, on one workload family:

- **Same retention ceiling:** both reach 52.6% hit.
- **The tier delivers +27% goodput.** It promotes at GPU speed, while HiCache restores over PCIe.
- **HiCache still beats bare stock SGLang by 42%.** On traffic without reuse pressure, its
  write-through costs 23%.

### Quality

- **Llama:** a calibrated canary shows the tier arms within noise of baseline (demo −0.0011,
  TurboQuant +0.0005). A control with deliberately rotated answers collapses to 0.0032 against
  roughly 0.077, so the instrument still reads real damage as catastrophic.
- **Qwen2.5-7B transfer:** the sign pattern carries over verbatim (hit rate 46.0% → 52.6%, churn
  38 → 0).

### Config probes

- **Mixed-chunk prefill:** +24%, confirmed at n=3.
- **Chunked prefill at 8192:** rejected, −27 to −35%.
- **`lpm` schedule policy:** neutral on goodput, though it lowers promotion pressure by 40–60%.
- **Attention backend:** Triton keeps the default by measurement. FlashInfer composes cleanly at
  identical hit rates but trails by 0.5–1.2% on goodput.

## Observability

The tier exports 5 Prometheus counters and 2 gauges through SGLang's `--enable-metrics`. With
metrics disabled the cost measured zero: values matched the pre-metrics runs to the third decimal.

The image ships a Grafana dashboard and alert rules. The most useful one is a **"tier should be
off" alert**: sustained high demotion with promotion near zero means the tier is spending memory on
KV that never comes back. I validated it on both no-reuse and session-trace workloads.

## Caveats: read these first

- **Saturated throughput regresses as the tier gets deeper,** from −5.3% to −51% at unlimited QPS.
  KV for running requests must stay in bf16, so bytes given to the tier come out of batch
  concurrency.
- **Chat and session workloads, even at high hit rates.** In multi-turn chat, reuse happens between
  adjacent turns and lives in the resident bf16 tree anyway. On the public Mooncake conversation
  trace, a 4-round replay reached a 51.8% hit rate yet promoted only 0.8% of demoted nodes: the tier
  ran 14% slower at equal hit rate. **Qualify a deployment on reuse distance, not hit rate.** The
  alert above flags this mismatch in production.
- **Quality is scoped.** On Llama the wording is "no change detectable at a calibrated instrument's
  sensitivity". On Qwen-class models with activation outliers, the quantized arms produce 1.6–3.9%
  degenerate outputs. That is better than the 0.8–5.5% on the previous engine, but still a
  limitation.
- **Versus whole-cache fp8 at equal bytes,** the argument is scoped quality, not capacity. KV that
  was never demoted is exact. KV that has cycled through the codec is restored, not exact, and is
  gated by the canary.
- **The `lpm` policy plus the tier needs caution.** An adversarial queue of cold demoted prefixes can
  starve admission, because promotion reservations are taken during lpm's queue-wide match and only
  released at batch preparation. The default `fcfs` is structurally safe, and a fix is queued.

## Running it

The benchmarked configuration:

```sh
# Tier: 49152-token bf16 primary + 42799-token TurboQuant k8v4 pool
python -m sglang.launch_server --model-path unsloth/Meta-Llama-3.1-8B-Instruct \
  --attention-backend triton --sampling-backend pytorch --schedule-policy fcfs \
  --context-length 32768 --max-total-tokens 49152 --radix-eviction-policy decay \
  --enable-kv-demotion --kv-demotion-pool-tokens 42799 --kv-demotion-dtype turboquant_k8v4

# Headline: add ngram speculative decoding (+165% goodput)
#   --speculative-algorithm NGRAM --speculative-num-draft-tokens 8
```

## Acceptance on an L40S

The release was accepted on an NVIDIA L40S (46 GB).

- **In-build gates:** imports, a strict fingerprint drift check, and the unit suite all passed.
- **Serving checks:** they pass on both the stock arm and the tier arm.
- **Hit rate:** 52.76% across repeats, deterministic and inside the baseline band. Churn stayed at
  zero, the k8v4 signature.
- **Goodput:** 1.550 good/s, within 0.15% of the reference machine. Cross-silicon parity holds.
- **Promotion:** runs a stable 2.5 points below the reference, a hardware timing offset in batch
  shape.
- **Rollback:** restoring by digest and booting took 11.9 seconds end to end.

## What's next

- A CLI flag and a sensitivity sweep for the decay half-life. Every number here uses the default.
- Fixing reservation semantics so `lpm` is safe with the tier.
