---
title: "Reading a Postgres EXPLAIN Plan"
description: "A slow query is usually telling you exactly what is wrong. How to read EXPLAIN ANALYZE output from the inside out, and what to look for first. A sample post."
date: 2025-03-08
category: "Databases"
topics: ["postgres", "performance", "sql"]
---

When a query is slow, the planner has usually already told you why. You just have to
ask it with `EXPLAIN ANALYZE`, which runs the query and reports what actually happened:

```sql
EXPLAIN ANALYZE
SELECT *
FROM orders
WHERE customer_id = 42
ORDER BY created_at DESC
LIMIT 10;
```

```text
Limit  (cost=0.43..39.71 rows=10 width=64) (actual time=0.031..0.052 rows=10 loops=1)
  ->  Index Scan Backward using orders_customer_created_idx on orders  (cost=0.43..1180.22 rows=300 width=64) (actual time=0.030..0.049 rows=10 loops=1)
        Index Cond: (customer_id = 42)
Planning Time: 0.120 ms
Execution Time: 0.075 ms
```

## Read it from the inside out

Each line is a node, and indented nodes feed their parents. Start at the deepest node
and work outward: here an index scan produces rows, and `Limit` stops after ten.

## What the numbers mean

- **cost=0.43..39.71**: estimated startup cost and total cost, in arbitrary units
  relative to reading one page sequentially.
- **rows**: the planner's estimate. Compare it with the actual `rows`. When they differ
  by orders of magnitude, statistics are stale; run `ANALYZE orders`.
- **actual time**: real milliseconds per loop. Multiply by `loops` for nested nodes.

## What to look for first

1. A `Seq Scan` on a large table with a selective `WHERE` clause.
2. Estimated rows far from actual rows.
3. Sorts that spill to disk (`Sort Method: external merge`).

The plan above is fast because of a matching index:

```sql
CREATE INDEX orders_customer_created_idx ON orders (customer_id, created_at);
```

Postgres walks it backward to get the newest orders first. Remember that
`EXPLAIN ANALYZE` really runs the statement: wrap an `UPDATE` or `DELETE` in a
transaction and `ROLLBACK` when you are done.
