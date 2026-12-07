# Change Impact Check

Use this for L2/L3 changes that cross more than one screen or persist data.

```text
request → entry/configuration → storage → confirmation → mobile detail
→ desktop detail → search/filter/statistics → old data → regression → evidence
```

Include only applicable stages, but mark excluded stages with a reason. A
requirement is verified only after its affected stages have evidence.

```json
{
  "change": "方案数量按颜色件数汇总",
  "stages": [
    {"name": "entry", "status": "verified", "evidence": "entry-check.cjs"},
    {"name": "storage", "status": "verified", "evidence": "refresh recovery"},
    {"name": "desktop-detail", "status": "deferred", "reason": "out of scope"}
  ]
}
```

Statuses are `pending`, `implemented`, `verified`, and `deferred`.
