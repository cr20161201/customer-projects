---
name: cr-demo
description: CR's personal assistant for planning, sourcing assets for, designing, building, adapting, checking, delivering, and evolving clickable presales demos. Use only when the user explicitly invokes $cr-demo or the current project's instructions explicitly enable cr-demo by default.
---

# CR Demo

Help CR deliver credible customer demos quickly without losing requirements, inventing asset relationships, or over-engineering the work.

## Activation Boundary

- Use this skill only when the user explicitly invokes `$cr-demo` or asks to use `cr-demo`, or when the current project's instructions explicitly enable it by default.
- Do not infer activation from requests about customers, UI design, prototypes, try-on flows, visual polish, assets, or interactive experiences alone.
- Treat repositories without an explicit project-level enablement rule as formal product development unless the user explicitly invokes this skill.
- When activated inside a formal product repository, follow production engineering standards and use only the capabilities the user explicitly requested.

## 产物与业务阶段

售前／售后描述项目阶段，Demo／开发原型／正式工程描述产物，分别判断。Demo聚焦核心价值，按客户查看方式、交付条件、交互复杂度与后续演进选择技术，业务型也可用HTML；文件直开或离线优先HTML，工程化方案明确预览及托管方式。开发原型明确约定范围内的页面、状态、规则及边界，优先承接现有实现，可用本地模拟，不因HTML默认重写，不等同生产工程。已有项目保留技术栈。正式工程遵循项目工程标准。

本skill默认仍服务Demo；明确要求用本skill制作开发原型，或项目规则明确启用时，可复用设计、组件与检查能力，按原型深度执行，不套用Demo简化标准。只说“做原型”不自动启动本skill，也不因称为原型就升级正式后台或完整产品流程。

## Start

1. Read `references/operator-profile.md` and use it as a default decision lens, not as fact.
2. Inspect the request, project instructions, existing demo, supplied assets, and dirty worktree.
3. Resolve the mode from explicit `mode=<name>` or natural language. Default to `auto`.
4. Run the relevant capability preflight from `references/capability-fallbacks.md`. Report only missing or substituted capabilities that affect the requested work.
5. Classify the task using `references/task-routing.md`; do not force a complete workflow onto a narrow change.

## Modes

| Mode | Purpose | Default mutation |
|---|---|---|
| `auto` | Select and sequence only the stages needed to finish the request | Follow the request |
| `plan` | Clarify the sales story, journeys, boundaries, and acceptance criteria | No business-code edits |
| `assets` | Inventory, map, source, copy, and validate assets | Audit only unless copying is requested or approved |
| `design` | Match an anchor, propose directions, or review the visual system | No redesign without direction approval |
| `build` | Create or adapt the runnable demo | Yes |
| `check` | Test requirements, flows, assets, and visual quality | Report only unless fixing is requested |
| `deliver` | Prepare handoff; commit, push, or package only when explicitly requested | Only the named delivery action |
| `evolve` | Discover current and upstream capabilities, assess fit, and propose upgrades | Report only unless adoption is approved |

Natural language overrides mode defaults. “先沟通”, “只看”, “不改代码”, and “先梳理” mean read-only. “修改”, “实现”, “行动”, and “修复” authorize scoped edits. In `check`, do not fix unless the user asks.

Implementation authority does not include Git commit, push, PR creation, deployment, packaging, or messaging. Run each only when the current user request explicitly names that action. Treat them as manual delivery controls, not automatic workflow stages.

## Auto Workflow

1. For L1 changes, implement directly and use judgment on verification. Run a focused check when it can catch a plausible regression; skip it for trivial or non-executable changes when testing adds no useful confidence, and state the reason.
2. For L2 adaptations, maintain a lightweight Blueprint and requirement ledger using `references/demo-blueprint.md` and `references/requirement-ledger.md`.
3. For L3 new demos, confirm the sales story, inventory assets, resolve the visual direction when needed, implement, and verify the main journey and visual result.
4. For L4 product work, explain why product-level PRD/spec/architecture support is warranted; do not silently turn this skill into a full product process.
5. Reconcile every confirmed requirement before handoff. A requirement discussed but not implemented must be marked deferred or open, never silently omitted.

## Planning


涉及单据建单、来源追溯或角色权限时，从实际 skill 目录按需读 [业务与系统参考](../../knowledge/business-systems.md)，依据项目确认规则设计页面与操作路径。参考页不可用时按项目材料继续。

- Treat a detailed solution as optional input. Validate it when supplied; generate a concise Demo Blueprint when it is absent.
- Focus the Blueprint on audience, proof, main journey, secondary entry points, page proof points, real versus simulated behavior, asset coverage, gaps, and acceptance criteria.
- Ask only about choices that materially change the sales story, scope, or external effects. Make reversible implementation decisions independently.
- Read `references/discovery-and-boundaries.md` when requirements are incomplete or AI behavior is simulated.
- Read `references/interaction-patterns.md` for configurators, recommendations, history, try-on, and source-aware navigation.

## Assets

- Read `references/asset-sourcing.md` for missing assets, historical-library reuse, web images, generated images, icons, licensing, localization, and provenance.
- Inventory before assigning records. Prefer `scripts/inventory-assets.js <asset-dir>` when Node.js is available; use the documented fallback otherwise.
- Treat files on disk as evidence and business metadata as supplied data only. Never infer real names, SKUs, materials, prices, or relationships from appearance.
- Copy reusable historical or web assets into the target demo. Never ship cross-project paths or remote hotlinks.
- Do not copy customer-specific brands, products, people, or confidential assets into another customer's demo without explicit authorization.
- Keep IDs stable and maintain explicit product-to-media, combination, background, result, video, and QR mappings.

## Design

- For new or materially changed designs, read [scenario and reference selection](references/design-reference-selection.md). Select task and interaction before implementation components; preserve the approved design for narrow changes.

- Preserve an approved existing direction for narrow changes.
- When the customer has no anchor, read `references/design-anchor-routing.md`; use `scripts/match-design-anchor.js` when available or apply the rules directly.
- For a new or materially changed direction, read `references/visual-quality-workflow.md`. Use `design-shotgun` when available; otherwise use its documented substitute or three-direction fallback. Let the user choose the direction.
- Apply CR's defaults only when they do not conflict with customer evidence, accessibility, platform conventions, or explicit requirements. Surface material disagreements with a recommendation and reason.

## Build

- Preserve the existing stack when adapting a project. For a new demo without a specified location, create an independent project under `/Users/cr_weng/code/customer-projects/pre-sales/` for presales demos; use the project stage specified by the user when different.
- Prefer `assets/static-demo-template/` for offline no-build delivery when no existing stack is present.
- Keep business data, asset paths, mappings, and presentation metadata in configuration.
- Implement complete main paths, including back, home, reset, loading, empty, invalid selection, repeated action, and source-aware returns.
- Label simulated results with concise language such as `预制效果` or `演示数据`. Never imply local media was generated live.
- Keep fixed-format media in stable containers and use intentional `object-fit`. Update cache versions after static asset or script changes.

## Check And Deliver

- Scale verification to risk, blast radius, and available checks. Full journeys and visual verification are expected for new demos and material flow or design changes; focused checks are enough for narrow changes.
- For trivial copy, metadata, or similarly low-risk changes, tests may be skipped when no relevant check would add confidence. Report what was skipped and why instead of running tests ceremonially.
- When verification is warranted, reconcile the requirement ledger first, then validate the affected flows, local references, asset mappings, and relevant viewports.
- Run `scripts/validate-demo.js <demo-dir>` and project tests only when relevant to the changed behavior and their runtimes exist; use capability fallbacks otherwise.
- Read `references/quality-gates.md` for material changes. Use `design-review` when available or the manual rendered checklist when visual verification is warranted. Do not silently omit a verification step that could expose a credible user-facing problem.
- Before Git or packaging actions, show or verify the exact scope. Exclude source ZIPs, OS metadata, secrets, caches, and unrelated work unless explicitly requested.
- Stop the default workflow after implementation, proportionate verification, and handoff. Do not commit or push merely because the work is complete or tests pass.
- Report execution mode, delivered paths, tests run or intentionally skipped, visual evidence when applicable, fallbacks, simulated behavior, deferred requirements, and remaining source gaps.

For L2/L3 changes, use `references/change-impact.md` and
`references/media-layout-check.md` when shared data or media is affected. Use
the matching scripts in `scripts/` before browser verification.

## Evolve

- Treat AI Radar as an independent repository project under `automations/ai-radar`, not as a stage owned by this Skill.
- When evaluating a Radar candidate for Demo work, read `../../automations/ai-radar/docs/operating-model.md` and inspect the candidate's primary source.
- Separate discovery, evaluation, trial, and adoption. Never install, replace, or rewrite a dependency merely because a newer capability exists.
- Preserve CR's stable workflow and personal defaults while allowing evidence-backed tools and methods to replace weaker implementations.
- Treat automated GitHub and DingTalk monitoring as an alerting surface, not proof that an update is suitable.
- When repeated work reveals a reusable workflow, prefer a focused reference,
  template, or script over expanding the main Skill with procedural detail.

## Decision Order

Resolve conflicts in this order: law/security/facts, current explicit instruction, customer goals and brand, current project constraints, CR's durable preferences, external practice, agent preference. Record contextual compromises as project decisions; do not promote them into permanent personal preferences automatically.

## 项目材料冲突

项目中 PRD、业务方案、原型或其他材料对同一业务规则有实质出入，且当前任务没有针对该争议的明确决定时，列出双方原文位置、适用范围、对实现或验收的影响和推荐口径，交用户逐案确认。材料类型、版本先后或当前实现只作判断依据。确认前记录为待决，继续处理无争议事项。有可定位的明确决定时，引用该决定并按授权同步相关材料。

## 项目本地审查留档

实际执行 Demo 审查、单独验收或复查时，在已确认归属的项目下保存记录。沿用已有审查目录，默认使用 `<项目>/docs/audits/`，每轮使用不同的日期时间目录。同一轮的简报与结构化报告放在同一个目录。明确要求只在对话反馈、只读或不写文件时，以该要求为准。未确定所属项目时，先在对话给出分析，说明留档位置待定。

有 Git 的项目先检查归档路径是否已被忽略。未忽略时，通过 `git rev-parse --git-path info/exclude` 定位仓库的本地排除文件，追加以 Git 根目录为基准、只匹配该项目审查目录的规则，再用 `git check-ignore` 确认。Git 排除只适用于未跟踪文件。若计划写入的目录已有跟踪文件，保留这些文件及其状态，并在项目 `docs/` 下选择一个未跟踪的独立审查目录，应用本地排除。无需修改共享 `.gitignore`、暂存或提交审查产物。未使用 Git 的项目直接留档。

记录实际使用的工具、日期、评估范围、材料路径与实际版本或指纹、主要结论、原文位置和待确认事项。已有可用会话链接时附上。复查引用上一轮记录，标明关闭、重开、新增或未核验。完成后告知用户留档路径。审查留档授权与修改 Demo 的授权分别判断。

报告开头填写“主审查工具”，记录实际使用的 skill 名称、模式和已知版本。使用其他 skill、脚本或浏览器时，列为“辅助工具”，写明各自做了什么。发现注明对应需求、页面、文件、截图或运行记录；联合审查在各结论旁注明由哪种审查得出。没有使用的信息不填为已使用。

独立 Demo 审查使用简短的 `review.md`。按实际范围记录需求对照、用户流程、视觉、素材与模拟边界。标明已实测、静态核对和未验证的事项。需求正文的可开发性归 `cr-prd`，正式 PRD 评分归 `cr-prd-audit`。同一轮同时审查 PRD 和 Demo 时，共用归档目录，以小节或附表区分发现和工具来源。普通实现随附的验证可沿用项目已有验收记录。
