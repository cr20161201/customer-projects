# 工作区迁移记录

日期：2026-12-07。迁移前提交：`217d289`。

本地根目录从 `/Users/cr_weng/code/pre-sales-demo` 调整为 `/Users/cr_weng/code/customer-projects`；GitHub 从 `cr20161201/pre-sales-demo` 更名为 `cr20161201/customer-projects`。保留同一 Git 仓库和历史。

完整迁移前副本（含 Git、依赖、被忽略资料）位于 `/Users/cr_weng/code/pre-sales-demo-backups/migration-20261207/pre-sales-demo`；同级保存文件 SHA-256 清单、路径映射及外部配置备份。备份含本地配置，属于本机资料，不发布。

## 路径映射

| 旧路径 | 新路径 |
| --- | --- |
| `oem-workbench` | `post-sales/oem-workbench` |
| `hat-demo` | `pre-sales/hat-demo` |
| `jersey-demo` | `pre-sales/jersey-demo` |
| `UQCN-demo` | `pre-sales/UQCN-demo` |
| `ai-fashion-demo` | `pre-sales/ai-fashion-demo` |
| `sumeida-demo` | `pre-sales/sumeida-demo` |
| `sweater-demo` | `pre-sales/sweater-demo` |
| `ramatex-demo` | `pre-sales/ramatex-demo` |
| `yidong-ecommerce` | `pre-sales/yidong-ecommerce` |
| `chuangxin-production` | `post-sales/chuangxin-production` |
| `vton-benchmark` | `experiments/vton-benchmark` |
| `xmax-realtime-tryon-demo` | `experiments/xmax-realtime-tryon-demo` |
| `assisted-selection-demo` | `unclassified/assisted-selection-demo` |
| `sample-inspection-dashboard` | `unclassified/sample-inspection-dashboard` |
| `fit-vision-55-home` | `unclassified/fit-vision-55-home` |
| `fit-vision-report-summary-demo` | `unclassified/fit-vision-report-summary-demo` |
| `logo` | `unclassified/logo` |
| `奥拼工作台-源码协作包-2026-12-06.zip` | `packages/oem-workbench/奥拼工作台-源码协作包-2026-12-06.zip` |
| `yidong-ecommerce.zip` | `packages/yidong-ecommerce/yidong-ecommerce.zip` |
| `sample-inspection-dashboard.zip` | `packages/sample-inspection-dashboard/sample-inspection-dashboard.zip` |
| `广东创新精细化工实业有限公司.zip` | `packages/chuangxin-production/广东创新精细化工实业有限公司.zip` |

## 边界

未改业务逻辑，不调用真实试衣供应商，不修改项目验收结论。历史审查记录不改写；不再维护的历史路径可保留。ZIP 不进入 Git。未引入旧路径软链接，避免今后项目继续写入旧入口。

## 迁移验证

- 完整副本逐文件 SHA-256 对照：24,420 个文件；分类移动后未编辑文件再次核对一致。
- 奥拼 Node 测试 44/44；Xmax 本地测试 4/4。
- 奥拼和创新 Vite 构建通过；奥拼存在体积提示，未在目录迁移中调整业务打包策略。
- 121 份 HTML／Markdown 相对链接对照无新增缺失；静态页面及本地资源 192 次 HTTP HEAD 检查通过。
- 逸动检查脚本语法检查通过，更新仓库根预览路径及截图工作目录；未执行会改写验收截图的完整历史业务测试。
- cr-demo skill 校验及工具仓库 Radar 配置校验通过。
- 未调用真实供应商 API，未做全项目浏览器视觉或业务重新验收；本轮结论限于迁移完整性与上述检查。

## 创新项目阶段修正

2026-12-07：用户确认创新为售后项目，已将 `chuangxin-production` 从售前目录迁至 `post-sales/chuangxin-production`，同步更新项目索引与复用引用。产物类型和验收状态保持原记录。
