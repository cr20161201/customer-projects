# 设计资料与技能备份、恢复

日期：2026-12-07。

## 仓库内保存内容

- `docs/reuse/vendor/awesome-design-md/`：外部资料完整副本，含54组DESIGN.md、明暗预览、原README及LICENSE；不包含.git和.DS_Store。原Documents目录保留，避免删除唯一来源。
- `docs/reuse/`：场景、交互、视觉方向、案例、来源证据及实现样例。
- `tools/skill-backups/cr-demo/`、`tools/skill-backups/cr-retro/`：本轮技能完整恢复快照，不是额外自动加载入口。后续修改实际技能后，应按需更新快照，避免版本分叉。
- `docs/demo-prototype-standard.md`、根AGENTS.md：工作区规范。

## 换电脑使用

1. 从已同步的Git远端克隆本仓库，或从另一份仓库副本恢复。本地commit只保存在本机，尚未push的提交不会出现在远端。
2. 进入仓库；可直接打开 `docs/reuse/index.html` 查看静态选择板。完整第三方预览位于vendor中各品牌目录，使用时核对离线资源依赖。
3. 图库和Vue组件样例需要Node：运行 `node docs/reuse/library/server.mjs`，访问 `http://127.0.0.1:8870/docs/reuse/`。无需新增外部部署。
4. 如技能尚未安装，将 `tools/skill-backups/cr-demo`、`cr-retro` 分别复制到当前用户的 `$CODEX_HOME/skills/`（未设置时为 `~/.codex/skills/`），保留技能目录名。已有同名技能或符号链接先比较／备份，再选择恢复；不要直接覆盖已有工作。
5. 从克隆仓库或其子目录运行 `node tools/skill-backups/cr-demo/scripts/match-design-anchor.js '{"scenario":"生产跟单","device":"PC","content":"数据"}'`。匹配器向上查找仓库vendor资料，不依赖旧用户名或Documents路径。
6. 其他工作目录可设置 `CR_DESIGN_LIBRARY` 为本仓库 `docs/reuse/vendor/awesome-design-md/design-md` 的绝对路径，再调用技能匹配器。变量指向包含各品牌子目录的design-md，不是外层目录。

## 保留边界

MIT许可随原库保存；品牌Logo、专有字体、图片和商标权不因仓库许可自动获得。外部资料是第三方视觉分析，不代表官方规范或业务交互验证。项目源码及客户素材继续遵循工作区复用边界。

本轮技能实际安装位置与仓库快照分别保存，不提交其他工具仓库中的无关改动。本地验证仅验证恢复与路径读取，不宣称全部外部预览已渲染或离线可用。

## 后续新增资料的恢复边界

2026-12-07补充：本地54组MIT资料仍完整随仓库保存。awesome-claude-design链接出的14个新增品牌正文采用getdesign.md单独许可，已预存在本机内部目录，不纳入Git；仓库仅保留[增量索引](catalogs/design-increments.md)。换电脑需依据来源与当时许可重新获取，不能把该部分当作随Git恢复的资源。
