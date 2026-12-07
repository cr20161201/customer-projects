# 设计资料备份与工具恢复

2026-12-07。客户资料与工具源码分别管理，不在客户项目中保存第二套技能。

## 客户项目仓库

`customer-projects`保存项目源码、业务资料和设计参考库。`docs/reuse/vendor/awesome-design-md/`包含54组MIT设计说明、明暗预览及许可，随本仓库Git恢复。原Documents来源保留。

静态选择板可打开 `docs/reuse/index.html`；需运行图库及组件样例时，在仓库根执行 `node docs/reuse/library/server.mjs`，访问 `http://127.0.0.1:8870/docs/reuse/`。不保证外部原预览的所有远程资源离线可用。

## 独立工具仓库

CR技能及共享规则的唯一维护位置为独立的[cr-ai-assistants仓库](https://github.com/cr20161201/cr-ai-assistants)。本机位于 `/Users/cr_weng/code/cr-ai-assistants/`，安装入口通过 `~/.codex/skills/cr-*` 链接到该仓库的skills目录；换电脑按工具仓库说明重新安装，不依赖旧用户名或当前客户仓库的副本。

技能职责说明见[独立工具仓库知识文件](../../../cr-ai-assistants/knowledge/cr-skill-routing.md)，该相对链接假定两个仓库在同一父目录，远端或其他布局请从工具仓库查阅。曾放在本项目tools/的技能快照及共享规则已移除，Git历史保留旧记录，不作为恢复入口。

设计匹配器位于工具仓库 `skills/cr-demo/scripts/match-design-anchor.js`，从客户仓库或子目录执行时自动查找当前工作区的vendor资料；其他工作目录可将 `CR_DESIGN_LIBRARY` 指向该库的design-md目录。

## 受限外链增量

[14项增量](catalogs/design-increments.md)采用getdesign.md单独许可，原文仅预存在本机内部目录，不纳入Git；本仓库保存索引、原创摘要、来源和指纹。换电脑须依据来源及当时许可重新获取，不声称本地受限原文随Git恢复。

MIT仓库许可也不授予品牌Logo、专有字体和照片的使用权；资料仍是第三方分析而非品牌官方规范。
