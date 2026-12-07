# Task Routing

Choose the smallest process that safely completes the request.

开发原型是独立的产物深度，不等于L4正式工程。原型任务按已授权范围复用规划、设计、实现与检查，明确规则和异常，但不自动补真实后台、多人事务或生产部署。售前／售后不直接决定HTML／Vue或检查深度。

| Level | Typical request | Required stages | Persistent artifacts |
|---|---|---|---|
| L1 Narrow change | Copy, label, image, button, isolated bug | Inspect → build → focused check | None beyond code/tests |
| L2 Demo adaptation | Change a journey, replace a dataset, add related screens | Lightweight plan → ledger → assets/build → check | Update existing project notes or a concise Blueprint/ledger |
| L3 New demo | Build from customer needs and supplied assets | Plan → assets → design when needed → build → full check | Blueprint, ledger, asset provenance, visual evidence |
| L4 Product work | Real backend, durable data model, multi-team delivery | Recommend PRD/spec/architecture process | Product-owned artifacts outside this skill |

## Mode Routing

- “先沟通/梳理链路/方案怎么样” → `plan`.
- “素材够不够/找素材/替换图片” → `assets`; include `build` only when replacement is requested.
- “没有视觉锚点/设计方向/视觉不完美” → `design`.
- “修改/实现/做 Demo” → `build`, preceded by the minimum required planning/assets work.
- “检查/审核/哪里有问题” → `check` report-only.
- “修复并检查” → `check` plus scoped fixes.
- “提交/推送/打包” → `deliver`; perform only the specifically named action. Do not infer one from another.

In `auto`, combine only necessary stages and stop after implementation plus proportionate verification. Do not manufacture upstream artifacts when the user already supplied adequate decisions. Commit, push, PR, deploy, package, and external notifications require an explicit current request.
