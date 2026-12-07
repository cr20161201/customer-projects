# 交互与方法 → 项目 → 具体参考位置

[返回索引](README.md) · v0.1 / 2026-11-17

逸动旧版条目可从 Git 提交 `139be21` 下的 `yidong-ecommerce/site/` 查看原页面。现存同名脚本供定位参考。当前三端及验收口径见[逸动项目说明](../../pre-sales/yidong-ecommerce/README.md)。

## 交互模式

| 模式 | 可参考的位置 | 使用要点 |
| --- | --- | --- |
| 列表勾选后批量操作 | 逸动旧版 [admin-libraries.js](../../pre-sales/yidong-ecommerce/js/admin-libraries.js)：`librariesPage`、`libraryPickAll`、`libraryBulk`、`pickCatalogPage` | 勾选后显示操作栏；全选范围明确；弹窗只填写操作参数，不另开选数据界面 |
| 查看详情保留列表上下文 | 逸动旧版 [drawer.js](../../pre-sales/yidong-ecommerce/js/drawer.js)；代客选品 [订单显示](../../unclassified/assisted-selection-demo/ORDER-DISPLAY.md) | 按详情复杂度选抽屉、弹窗或独立页；保留筛选、页码、滚动位置 |
| 复杂商品新增与编辑 | 逸动旧版 [admin-catalog.js](../../pre-sales/yidong-ecommerce/js/admin-catalog.js)：`productEditorPage`、`enhanceProductWorkspace`、`productErrors` | 完整编辑页、分组标签、摘要、保存／预览／上架；切换分区不丢输入 |
| 内容配置与真实页面并排预览 | 逸动旧版 [admin-catalog.js](../../pre-sales/yidong-ecommerce/js/admin-catalog.js)：`homeManagerPage`、`enhanceHomeWorkspace` | 预览当前未保存内容，保存动作明确；不是另外拼一套脱离前台的预览 |
| 连续录入与多层方案 | 代客选品 [mobile.html](../../unclassified/assisted-selection-demo/mobile.html)、[README](../../unclassified/assisted-selection-demo/README.md) | 添加到列表、回填编辑、未处理输入提示；方案、修改项、颜色数量层级清楚 |
| 配置工作区 | 逸动旧版 [customize.js](../../pre-sales/yidong-ecommerce/js/customize.js)：`customPage`；帽子 [shop.js](../../pre-sales/hat-demo/shop.js)：`renderCustomizer` | 菜单、属性、效果、方案信息分区；根据桌面有效宽度配置左右区，不盲目放大中间预览 |
| 报告摘要与完整内容 | Fit Vision [报告](../../unclassified/fit-vision-report-summary-demo/index.html)、[说明](../../unclassified/fit-vision-report-summary-demo/README.md) | 先呈现结论，展开分析；推荐集合有独立入口，不在每处重复全文 |
| 来源明确的返回与结果历史 | 苏美达 [app.js](../../pre-sales/sumeida-demo/app.js)、[配置](../../pre-sales/sumeida-demo/sumeida-config.js)；毛衫 [配置](../../pre-sales/sweater-demo/sweater-config.js) | 推荐、图库、报告等不同入口进入结果后，按来源返回；结果媒体显式映射 |
| 角色与动作权限 | 逸动旧版 [admin-workflow.js](../../pre-sales/yidong-ecommerce/js/admin-workflow.js)：`permissionGroups`、`staffRoles`、`permitted`；创新 [workflow.js](../../post-sales/chuangxin-production/src/workflow.js) | 账号与角色分开；菜单可见和实际操作都核对。Demo 身份切换不等于真实认证 |

## 规划、实现与交付方法

| 方法 | 证据与参考位置 | 可沉淀做法 |
| --- | --- | --- |
| 状态与操作核对 | 逸动旧版 [settlement.js](../../pre-sales/yidong-ecommerce/js/settlement.js)、创新 [业务流程确认](../../post-sales/chuangxin-production/docs/BUSINESS-FLOW.md)、质检 [PRD](../../unclassified/sample-inspection-dashboard/docs/PRD.md) | 分清业务类型、流程状态、付款状态、检验结论；核对触发、前置条件、动作和结果 |
| 默认有内容且可重新体验 | 逸动旧版 [business.js](../../pre-sales/yidong-ecommerce/js/business.js)、[重置页](../../pre-sales/yidong-ecommerce/tools/reset.html)；代客选品 [README](../../unclassified/assisted-selection-demo/README.md) | 覆盖多款、多方案、主要状态；区分固定示例和可持续操作的数据，金额数量自洽 |
| 资料关联与历史快照 | 逸动旧版 [demo-polish.js](../../pre-sales/yidong-ecommerce/js/demo-polish.js)、[inventory.js](../../pre-sales/yidong-ecommerce/js/inventory.js)：`snapshotScheme`；创新 [基础维护及字段样例](../../post-sales/chuangxin-production/docs/BUSINESS-FLOW.md) | 维护资料与选择关系分开；新业务使用当前配置，历史保留当时内容 |
| 大屏与桌面适配 | 逸动 [DESIGN](../../pre-sales/yidong-ecommerce/DESIGN.md)；质检 [双版看板](../../unclassified/sample-inspection-dashboard/docs/PRD.md)；Fit Vision [55 寸画布](../../unclassified/fit-vision-55-home/README.md)；毛衫 [竖屏问题](../../pre-sales/sweater-demo/%E7%AB%96%E5%B1%8F%E5%A4%A7%E5%B1%8F%E9%97%AE%E9%A2%98%E8%AE%B0%E5%BD%95.md) | PC 流式布局、固定比例展示画布、按分辨率调整看板是不同方案；先确认设备与浏览器有效区域 |
| 素材映射与模拟边界 | 苏美达 [sumeida-config.js](../../pre-sales/sumeida-demo/sumeida-config.js)、[README](../../pre-sales/sumeida-demo/README.md)；VTON [指标口径](../../experiments/vton-benchmark/README.md) | 商品、组合、人物与结果稳定 ID；区分预制效果、真实调用和仅保存接口参数 |
| 素材备份与压缩 | 逸动 [备份记录](../../pre-sales/yidong-ecommerce/docs/asset-backup.md) | 原始素材放交付项目外、校验哈希；演示用图按显示尺寸压缩；Logo 透明格式、引用及文件名保持正确 |
| 当前方案与待确认问题分开 | 创新 [PRD](../../post-sales/chuangxin-production/docs/PRD.md) + [业务流程确认](../../post-sales/chuangxin-production/docs/BUSINESS-FLOW.md)；逸动 [迭代记录](../../pre-sales/yidong-ecommerce/docs/page-plan.md) | 维护当前有效范围，历史记录不代替现行说明；已确认未实现不能静默遗漏 |
| 浏览器验收与数据恢复 | 代客选品 [evidence/acceptance.md](../../unclassified/assisted-selection-demo/evidence/acceptance.md)、[tests](../../unclassified/assisted-selection-demo/tests/)；逸动 [验收记录](../../pre-sales/yidong-ecommerce/docs/page-plan.md) | 按主路径与关键异常核验；保留截图；测试后恢复业务数据，避免交付留有测试痕迹 |
| 连续迭代后的结构整理 | 逸动旧版 `site/admin.html`、`site/index.html` | 作为反面检查点：多次包装全局函数会增加顺序依赖；模板提取前先整理模块边界，不照搬补丁结构 |

## 后续模板细化顺序（待做）

1. 业务：B2B 批发交易、生产协同优先；结算、定制、质检作为可选组合。
2. 交互：列表批量操作、详情上下文、复杂编辑、配置预览优先。
3. 每次细化再补：通用数据结构、可配置规则、示例数据、验收路径、运行说明。
4. 不将项目特殊规则提升为默认值；不在本轮复制代码或制作共享模板。
