# Requirement Ledger

Use a lightweight ledger for L2/L3 work and any conversation with accumulating changes. It may live in project notes, a structured JSON file, or the active task plan; choose the least intrusive format that survives the work.

## Record

```text
ID | Requirement | Status | Affected journeys | Evidence/decision
```

Statuses: `discussing`, `confirmed`, `in_progress`, `implemented`, `verified`, `deferred`.

## Procedure

1. Add each confirmed request immediately, including later additions.
2. Record affected screens, routes, states, assets, and tests before editing.
3. Mark `implemented` only after code or configuration exists.
4. Mark `verified` only after relevant checks pass.
5. Keep rejected or time-boxed items as `deferred` with the reason.
6. Reconcile the entire ledger before handoff; never batch-mark unverified items complete.

Classify lasting decisions separately from temporary constraints. “No time to create composite backgrounds” is a project compromise, not a permanent preference.
