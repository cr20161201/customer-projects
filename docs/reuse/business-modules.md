# 业务模块 → 项目 → 具体参考位置

[返回索引](README.md) · v0.1 / 2026-11-17

逸动旧版条目可从 Git 提交 `139be21` 下的 `yidong-ecommerce/site/` 查看原页面。现存同名脚本供定位参考。当前三端及验收口径见[逸动项目说明](../../pre-sales/yidong-ecommerce/README.md)。

路径均相对此文档；页面用于查看交互，代码用于定位实现，方案用于了解业务边界。每行仅说明可参考部分，不默认继承整个项目。

## B01 商品展示与 B2B 批发交易

| 模块 | 首选项目与位置 | 补充参考 / 差异 |
| --- | --- | --- |
| 当前三端渠道交易、商品授权与模板配置 | [采购商](../../pre-sales/yidong-ecommerce/index.html)、[经销商](../../pre-sales/yidong-ecommerce/intermediary.html)、[供应商](../../pre-sales/yidong-ecommerce/supplier.html) | [渠道演示说明](../../pre-sales/yidong-ecommerce/README.md) |
| 商品列表、颜色尺码配量、同款阶梯价、购物车 | 逸动旧版：`site/index.html#catalog`、[app.js](../../pre-sales/yidong-ecommerce/js/app.js)，`detail`、`table`、`addToCart` | 帽子：[商城](../../pre-sales/hat-demo/shop.html)、[shop.js](../../pre-sales/hat-demo/shop.js)，`renderProducts`、`renderProductDetail`；起订与计价口径按客户确认 |
| 多款订单、订单摘要与再次订购 | 逸动旧版：[order-cards.js](../../pre-sales/yidong-ecommerce/js/order-cards.js)、[business.js](../../pre-sales/yidong-ecommerce/js/business.js)、`site/index.html#account` | Ramatex：[app.js](../../pre-sales/ramatex-demo/app.js)，`renderBasketPage`、`renderOrdersPage` |
| 按单收款、账期、未出账、账单、凭证核对 | 逸动旧版：[settlement.js](../../pre-sales/yidong-ecommerce/js/settlement.js)、[admin-international.js](../../pre-sales/yidong-ecommerce/js/admin-international.js)、`site/admin.html#bills` | 帽子：[admin.js](../../pre-sales/hat-demo/admin.js)，`renderVoucherReview`；逸动无在线支付、部分结清、逾期逻辑，这些不是通用规则 |
| 商品编辑、品类、首页与导航配置 | 逸动旧版：[admin-catalog.js](../../pre-sales/yidong-ecommerce/js/admin-catalog.js)，`productEditorPage`、`categoriesPage`、`homeManagerPage`；`site/admin.html#products` | 首页并排预览参考同文件 `enhanceHomeWorkspace`；双语展示参考 [international.js](../../pre-sales/yidong-ecommerce/js/international.js) |
| 独立面料、色卡、图案库与商品关联 | 逸动旧版：[admin-libraries.js](../../pre-sales/yidong-ecommerce/js/admin-libraries.js)，`librariesPage`、`editLibrary`；[admin-customize.js](../../pre-sales/yidong-ecommerce/js/admin-customize.js) | `site/admin.html#materials`、`site/admin.html#patterns`；资料维护与关联范围分开 |
| 款式库存与共享素材数量 | 逸动旧版：[inventory.js](../../pre-sales/yidong-ecommerce/js/inventory.js)，`stockDemands`、`stockIssues`、`applyStockDemand` | 默认不限量；面料按可制作件数是逸动口径。代码为本地演示，不具备真实并发事务 |

## B02 方案配置与定制

| 模块 | 首选项目与位置 | 补充参考 / 差异 |
| --- | --- | --- |
| 指定素材、固定位置、多方案、保存与配量 | 逸动旧版：[customize.js](../../pre-sales/yidong-ecommerce/js/customize.js)，`customPage`、`saveScheme`、`customAddToCart`、`designsPage`；`site/index.html#product/14` | 中间为款式图示，模型地址仅保存；不能当成已接入真实 3D |
| 帽型、材质、Logo、工艺分步配置 | 帽子：[shop.js](../../pre-sales/hat-demo/shop.js)，`renderCustomizer`、`renderHatStep`、`renderDetailStep`、`renderPlanPreviewList`；[商城](../../pre-sales/hat-demo/shop.html) | [业务方案](../../pre-sales/hat-demo/%E4%BA%A7%E5%93%81%E6%96%B9%E6%A1%88.md)；用于参考品类差异及步骤组织 |
| 公开站与客户品牌空间、款式和面料浏览 | Ramatex：[公开站](../../pre-sales/ramatex-demo/index.html)、[品牌空间](../../pre-sales/ramatex-demo/brand-space.html)、[app.js](../../pre-sales/ramatex-demo/app.js)，`renderClientHome`、`renderMaterialDetail`、`renderProduct` | [方案](../../pre-sales/ramatex-demo/%E4%BA%A7%E5%93%81%E6%96%B9%E6%A1%88.md)；品牌空间访问方式需按项目确认 |
| 球员姓名、号码、指定区域、SDK 与生产文件 | 球服：[功能模块方案](../../pre-sales/jersey-demo/%E7%90%83%E6%9C%8D%E5%AE%9A%E5%88%B6%E7%B3%BB%E7%BB%9F%E5%8A%9F%E8%83%BD%E6%A8%A1%E5%9D%97.md)、[开发计划](../../pre-sales/jersey-demo/development-plan.md) | **方案参考**：3D SDK、Cloud API、支付和生产文件对接是规划范围，不能视为本轮验证的已接入能力 |
| 版型／织片选择、颜色／图案／局部改款 | 毛衫：[优化方案](../../pre-sales/sweater-demo/AI%E6%8E%A8%E8%8D%90%E6%89%BE%E6%AC%BE%E8%AF%95%E8%A1%A3%E4%BC%98%E5%8C%96%E6%96%B9%E6%A1%88.md)、[大屏](../../pre-sales/sweater-demo/sweater-screen.html)、[配置](../../pre-sales/sweater-demo/sweater-config.js) | 区分枚举配置、AI 改款与真实编辑能力，先看方案边界 |

## B03 AI 内容生产与供给审核

| 模块 | 项目与具体参考位置 | 复用范围 / 边界 |
| --- | --- | --- |
| 款式 CMS、生成任务、任务篮、审核、素材导出 | UQCN：[入口](../../pre-sales/UQCN-demo/index.html)、[app.js](../../pre-sales/UQCN-demo/app.js)，`renderOperator`、`renderStyleLibrary`、`renderStyleContentHome`、`renderAiCreateDrawer`；[方案](../../pre-sales/UQCN-demo/%E4%BA%A7%E5%93%81%E6%96%B9%E6%A1%88.md) | 参考“商品 → 任务 → 结果 → 审核 → 导出”组织；生成、审核与导出各环节需逐项确认实际实现 |
| 设计师提交、运营审核上架 | AI Fashion：[入口](../../pre-sales/ai-fashion-demo/index.html)、[app.js](../../pre-sales/ai-fashion-demo/app.js)，`renderAdmin`、`renderStyleList`、`renderStylePreview`；[方案](../../pre-sales/ai-fashion-demo/%E4%BA%A7%E5%93%81%E6%96%B9%E6%A1%88.md) | 区分供给审核与 AI 结果审核；设计师、运营、用户职责分别定义 |

## B04 推荐、报告与试衣

| 模块 | 项目与具体参考位置 | 复用范围 / 边界 |
| --- | --- | --- |
| Looks／Items、搭配推荐、试穿、衣橱 | AI Fashion：[app.js](../../pre-sales/ai-fashion-demo/app.js)，`renderRecommendations`、`renderTrySetup`、`renderTryResult`、`renderWardrobe`；[入口](../../pre-sales/ai-fashion-demo/index.html) | 移动端消费体验参考；不是批发下单规则 |
| 报告摘要、展开全文、全部推荐 | Fit Vision：[报告](../../unclassified/fit-vision-report-summary-demo/index.html)、[推荐页](../../unclassified/fit-vision-report-summary-demo/recommendations.html)、[说明](../../unclassified/fit-vision-report-summary-demo/README.md) | 摘要优先、搭配／单品筛选、完整图片展示；试穿按钮不代表真实服务 |
| 大屏推荐、图片试穿、结果集、扫码带走 | 苏美达：[大屏](../../pre-sales/sumeida-demo/index.html)、[手机结果](../../pre-sales/sumeida-demo/mobile-result.html)、[配置映射](../../pre-sales/sumeida-demo/sumeida-config.js)、[说明](../../pre-sales/sumeida-demo/README.md) | 预制素材；扫码手机结果不与当前大屏会话同步 |
| 真实摄像头与实时换装 | Xmax：[运行说明](../../experiments/xmax-realtime-tryon-demo/README.md)、[项目](../../experiments/xmax-realtime-tryon-demo/) | **真实接口参考**：本地服务、临时凭证、摄像头、HTTPS、会话断开；调用会产生费用，不自动运行 |
| 多供应商效果与耗时对比 | VTON：[测试说明](../../experiments/vton-benchmark/README.md)、[需求边界](../../experiments/vton-benchmark/docs/REQUIREMENTS.md) | **真实接口参考**：输入一致、耗时口径、关键帧、成本与超时；不等于业务产品模板 |

## B05 生产协同与客户查询

| 模块 | 项目与具体参考位置 | 复用范围 / 边界 |
| --- | --- | --- |
| 订单、生产通知单、节点、岗位登记 | 创新：[运行入口说明](../../post-sales/chuangxin-production/README.md)、[App.jsx](../../post-sales/chuangxin-production/src/App.jsx)、[workflow.js](../../post-sales/chuangxin-production/src/workflow.js)，`normalizeWorkflow` | React/Vite 项目需启动；节点顺序、负责角色、完成条件按客户确认 |
| 客户分享进度、质检结果 | 创新：[SharedOrderPage.jsx](../../post-sales/chuangxin-production/src/SharedOrderPage.jsx)、[PRD](../../post-sales/chuangxin-production/docs/PRD.md)、[业务流程确认](../../post-sales/chuangxin-production/docs/BUSINESS-FLOW.md) | 免登录分享、有效期、客户可见内容等要单独确认；规划中的小程序不视为现成实现 |
| 仅导出生产资料、不跟踪生产 | 逸动旧版：[production.js](../../pre-sales/yidong-ecommerce/js/production.js)、[admin-workflow.js](../../pre-sales/yidong-ecommerce/js/admin-workflow.js)、`site/admin.html#orders` | 可作为轻量版本；登记实际发货与物流，不自动扩展生产管理 |

## B06 质检任务、记录与看板

| 模块 | 项目与具体参考位置 | 复用范围 / 边界 |
| --- | --- | --- |
| 待检／在检／完成／取消、人员与当天统计 | 样衣质检：[2080 看板](../../unclassified/sample-inspection-dashboard/index-2080.html)、[4K 看板](../../unclassified/sample-inspection-dashboard/index-4k.html)、[dashboard.js](../../unclassified/sample-inspection-dashboard/dashboard.js)、[demo-data.js](../../unclassified/sample-inspection-dashboard/demo-data.js) | 自然日时区、进行中记录与当天完成记录的统计范围要明确；当前看板分别提供入口 |
| 后台列表、流入流出、记录匹配规则 | 样衣质检：[后台](../../unclassified/sample-inspection-dashboard/backend.html)、[PRD](../../unclassified/sample-inspection-dashboard/docs/PRD.md)，REQ-001～009 | 白名单、匹配、流出补记及自动适配包含正式需求，不能把 PRD 全部当成当前静态实现 |
| 批次质检报告与生产节点联动 | 创新：[App.jsx](../../post-sales/chuangxin-production/src/App.jsx)、[PRD](../../post-sales/chuangxin-production/docs/PRD.md)、[业务流程确认](../../post-sales/chuangxin-production/docs/BUSINESS-FLOW.md) | 报告结论、流程完成状态、客户公开范围分开 |

## B07 代客选品采集与业务分析

| 模块 | 项目与具体参考位置 | 复用范围 / 边界 |
| --- | --- | --- |
| 多方案、修改项、照片、报价、颜色数量 | 代客选品：[录入](../../unclassified/assisted-selection-demo/mobile.html)、[方案显示说明](../../unclassified/assisted-selection-demo/ORDER-DISPLAY.md)、[README](../../unclassified/assisted-selection-demo/README.md) | 多层明细、连续录入、修改项附图、配色校验；默认示例可独立讲解 |
| PC 抽屉与移动订单方案详情 | 代客选品：[ORDER-DISPLAY.md](../../unclassified/assisted-selection-demo/ORDER-DISPLAY.md)、[入口](../../unclassified/assisted-selection-demo/index.html) | 原地展开、单方案详情、图片预览、返回位置保留 |
| 选款／修改／颜色分析、源数据导出 | 代客选品：[分析页](../../unclassified/assisted-selection-demo/analytics.html)、[指标与导出说明](../../unclassified/assisted-selection-demo/ANALYTICS.md) | 指标口径和原始数据对应；当前多个页面各读固定示例，不代表运行时已联动 |
