# 设计与交互参考库

2026-12-07 · v0.3。目标是帮助选择适合当前岗位、设备和任务的方案，组件作为可选实现。现有文件与链接继续保留。

## 从任务开始

1. 明确用户、任务、设备、频率、现场条件及客户查看方式。
2. 在[场景索引](scenarios/README.md)找近似任务，在[交互方案](interaction-patterns/README.md)比较处理方式。
3. 在[视觉方向](design-directions/README.md)选择表达；资料不足时查[外部案例](cases/external/README.md)，不强套本地组件。
4. 用真实字段做关键页面／主链路，按任务规模确认方向后再扩展。
5. 最后选择[实现资源](implementation/README.md)，目标项目独立适配。

## 预读入口

先查[预读资料索引](catalogs/README.md)：[本地54组](catalogs/local-designs.md)及[GitHub 8个来源](catalogs/github-designs.md)，另有[14项增量](catalogs/design-increments.md)已预读并本机预存；再按需读取原文和预览。预读范围、缺口、来源指纹分别记录，不按品牌知名度推定质量。

## 首批内容

- [创新精细化工案例](cases/chuangxin.md)：岗位、跨端任务、已实现与规则缺口；不是完整验收模板。
- [外部设计与交互提取](cases/external/README.md)：官方设计系统与第三方视觉分析分别标注。
- [Awesome DESIGN.md完整资料库](cases/external/awesome-design-md.md)：已核对用户原目录及稳定副本，54组说明与明暗预览，按需选择、验证后沉淀。
- [浏览参考图库与组件样例](library/index.html)：既有预览保留，奥拼样式待调整，不作为定稿推荐。
- [维护及证据规则](maintenance.md)：状态、来源、归属和更新触发。
- [本轮整改与验证](restructure-20261207.md)。

## 换电脑与备份

完整外部设计库随本仓库保存；工具源码及恢复统一由独立cr-ai-assistants仓库管理，见[备份与恢复](backup-and-restore.md)。原Documents目录保留，后续优先读取仓库内设计资料。

## 既有资料

[业务模块](business-modules.md) · [历史交互与交付方法](interaction-patterns.md) · [项目索引](project-index.md) · [外层资源索引](outer-project-index.md) · [项目复盘](project-retros.md) · [历史待办](retro-decisions.md) · [创新PRD复盘](chuangxin-prd-audit-retro.md)。

行业作为交叉标签，不作为唯一选型依据。售前／售后与Demo／开发原型分别判断，遵守[承接规范](../demo-prototype-standard.md)。不跨项目取用客户素材、数据或直接继承业务规则。实现、方案、真实接口及用户验证是不同证据。
