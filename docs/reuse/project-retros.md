# 内层项目快速复盘

按现有方案、页面入口、验收脚本和历史报告整理。工具只记录材料能确认的用法，历史耗时与返工原因缺少记录时不作推断。

## 逸动渠道电商

- **当前业务**：采购商下单付款，经销商确认已付款的销售订单后生成一笔采购单，供应商查看并打印。采购单线下付款，供应商登记收款。生产和发货目前按方案在线下完成。演示的支付和业务存储为本地模拟。[业务方案](../../pre-sales/yidong-ecommerce/docs/PROJECT-BUSINESS-EVALUATION.md) · [当前入口](../../pre-sales/yidong-ecommerce/README.md)
- **变化与验证**：11 月版记录的是付款触发采购单，并演示生产与发货。当前方案已改变触发点和履约范围。旧归档及其测试保留历史参考价值，当前版本已有 Playwright 对齐脚本可用于核对文档所指页面。此次未重跑。[旧版验收](../../pre-sales/yidong-ecommerce/docs/v2-plan-and-acceptance.md) · [当前对齐脚本](../../pre-sales/yidong-ecommerce/tools/check-document-alignment.cjs)
- **可复用做法**：改动订单触发点时，同时核对关联单据的生成、防重、页面入口、方案截图和验收用例。优先验证「付款后尚未确认」与「重复确认」两个边界。

## 代客选品

- **当前业务**：录入、PC 与移动端订单展示、选款及配色分析各有入口。当前订单演示读取同一组固定示例，录入修改不跨页回写。导出按筛选范围取全量记录，纱线按原料与颜色编码组合。[项目说明](../../unclassified/assisted-selection-demo/README.md) · [分析口径](../../unclassified/assisted-selection-demo/ANALYTICS.md)
- **变化与验证**：历史记录曾验收暂存恢复和照片保留，当前验收已切换到静态数据边界、默认方案和颜色必填等 Playwright 检查。旧记录适合查交互迭代，当前行为以 README 和对应测试入口为准。[历史验收](../../unclassified/assisted-selection-demo/evidence/acceptance.md) · [静态边界检查](../../unclassified/assisted-selection-demo/tests/static-demo-check.cjs)
- **可复用做法**：在多入口演示中写清页面内操作、跨页回写和刷新恢复各自的承诺。切换成固定示例时，同步更新验收，而不是用旧版持久化记录证明当前能力。

## VTON Benchmark

- **评测对象**：真实接口下的实时试衣体验。固定人物视频、服装素材、切换顺序和时长，供应商顺序执行。每次用独立 run ID 保存配置、日志、截图与结果。[评测设计](../../experiments/vton-benchmark/docs/BLUEPRINT.md)
- **验证工具与边界**：评测脚本采集首帧、切换、帧率和输出指标，截图用于人工判断。零输出帧的测试作废，仅首帧有效的测试保留部分结果。用户可见换装耗时和 API 返回后的帧差耗时分别记录，成本标记为估算。[实测汇总](../../experiments/vton-benchmark/reports/summary.md)
- **可复用做法**：评测前固定输入和有效样本条件。执行时保留失败 run 及排除原因，报告中注明模型版本、样本数和每项指标的起止点。历史结果仅对应当轮环境和服务版本，本次未调用供应商接口。

## 其他内层项目速记

| 项目 | 下次可参考的内容 | 证据边界 |
| --- | --- | --- |
| 样衣质检看板 | 分开记录样衣流入、质检状态和当天汇总范围。对比 2080 与 4K 布局时先确认设备与有效显示区域。[PRD](../../unclassified/sample-inspection-dashboard/docs/PRD.md) | 自动适配属于 PRD 要求。目录提供两个独立看板入口。 |
| 毛衫推荐试衣 | 最初按较小竖屏构想，现场后来确认 85 寸 2160×3840。开工前确认物理尺寸、全屏模式和站立触控范围。[问题与确认记录](../../pre-sales/sweater-demo/%E7%AB%96%E5%B1%8F%E5%A4%A7%E5%B1%8F%E9%97%AE%E9%A2%98%E8%AE%B0%E5%BD%95.md) | 具体触控高度和分辨率是项目约束。 |
| 苏美达 | 用明确的款式、面料、组合和预制结果映射串起推荐与试穿，注明扫码结果是否共享大屏会话。[说明](../../pre-sales/sumeida-demo/README.md) | 当前扫码页为静态结果，独立于大屏会话。 |
| Fit Vision 两项内层验证 | 报告摘要和完整报告分层。独立考察 55 寸首页画布与入口反馈。[报告摘要](../../unclassified/fit-vision-report-summary-demo/README.md) · [55 寸首页](../../unclassified/fit-vision-55-home/README.md) | 两项均为局部验证，外层工程另有索引。 |
| Xmax 实时试衣 | 接入前检查摄像头权限和 HTTPS，服务端持有长期凭证，浏览器领取临时凭证。同一会话切款，结束时断开。[接入说明](../../experiments/xmax-realtime-tryon-demo/README.md) | 真实接口依赖账号、设备与网络。 |
| Ramatex | 用核对清单区分「前台已体现」「后台需要」「规则待确认」，适合从品牌空间原型收敛最简功能。[核对清单](../../pre-sales/ramatex-demo/%E5%AE%A2%E6%88%B7%E5%8A%9F%E8%83%BD%E6%A0%B8%E5%AF%B9%E6%B8%85%E5%8D%95.md) | 正式认证和后台能力需独立确认。 |
| 帽子定制批发 | 用帽型、面料、Logo 和工艺组织分步定制，随后进入数量与订单流程。[产品方案](../../pre-sales/hat-demo/%E4%BA%A7%E5%93%81%E6%96%B9%E6%A1%88.md) | 立体效果按图像模拟理解。 |
| 球服定制 | 成品与白板先分流，再共用姓名、号码和团定流程。[开发计划](../../pre-sales/jersey-demo/development-plan.md) | 真实 SDK、支付和生产文件能力需另行核验。 |
| UQCN | 双语 Demo 先辨认哪些字符串同时用于逻辑与展示，再决定独立英文入口或正式国际化。[改造计划](../../pre-sales/UQCN-demo/%E8%8B%B1%E6%96%87%E7%89%88%E6%94%B9%E9%80%A0%E8%AE%A1%E5%88%92.md) | 双应用方案服务于当时交付，维护成本尚未量化。 |
| AI Fashion | 可参考设计师提交、运营审核与用户穿搭的职责划分，以及 Looks／Items 的内容组织。[产品方案](../../pre-sales/ai-fashion-demo/%E4%BA%A7%E5%93%81%E6%96%B9%E6%A1%88.md) | 文档支撑流程参考，真实服务未核实。 |
| Logo 展示 | 将动画与触控优化拆成可对照的写入次数、合成层、响应和设备条件。[性能报告](../../unclassified/logo/%E6%80%A7%E8%83%BD%E4%BC%98%E5%8C%96%E6%8A%A5%E5%91%8A.md) | 数值和硬件归因先作为复测线索。 |
