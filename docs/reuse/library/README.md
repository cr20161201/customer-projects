# 历史图示与实现资源

设计选择请先从[设计与交互参考库](../README.md)及[选择板](../index.html)进入；本页保留既有资源路径。奥拼样式待调整，不作为定稿方向。

2026-12-07 · v0.2（历史提取记录）。覆盖当前工作区17个项目，提供可筛选图示、源码定位、7个独立Vue组件和3类页面骨架。不是完整生产组件框架。

- [打开图示与组件样例](index.html)：业务、层级和关键词筛选；运行方法见下文。
- [独立组件API与移植](components/README.md)、[独立复制示例](examples/standalone.html)。
- [来源差异与边界](reference-boundaries.md)、[开发原型检查](prototype-checklist.md)、[业务变更检查](change-impact-checklist.md)。
- [按业务类别查参考](categories.md)：电商、工作台、移动业务、分析看板、大屏与AI体验等交叉分类。
- [页面风格与样式配方](styles.md)：按场景选风格，不统一客户品牌。
- [组件与使用规则](components.md)：选型、布局、状态、参数和反例。
- [业务逻辑与认知](business.md)：对象、引用、状态、统计和模拟边界。
- [样式变量](tokens.css)：五组有作用域的颜色变量，可复制到新项目后适配；不加载客户素材。
- [来源与指纹](sources.json)：项目、文件、内容 SHA-256 和源码定位线索。
- [今天的交付进度](progress.md)、[验证记录](verification.md)：前三批已完成，后续真实复用效果单列。

## 启动预览

在仓库根运行 `node docs/reuse/library/server.mjs`，打开 `http://127.0.0.1:8870/docs/reuse/library/`。仅监听本机。组件无需npm安装或联网；来源项目如需服务，图示中的链接进入其启动说明。

## 使用

先确定产物是 Demo、开发原型还是正式工程，再按页面任务选风格和组件。打开来源实现，核对当前版本后在目标项目独立适配；不导入其他客户项目的路径。HTML 与 Vue 可共享语义和变量，不共享依赖客户业务状态的代码。

修改组件时先指出修改的是颜色／尺寸、布局、交互还是业务规则，避免用 CSS 修业务问题。只改暴露的参数仍不能满足需求时，再增加变体。

## 项目覆盖

| 来源 | 提取方向 | 本轮证据 |
| --- | --- | --- |
| [奥拼](../../../post-sales/oem-workbench/docs/UI-DESIGN-SYSTEM.md) | 业务工作台；多轮资料、数量矩阵、保存与追溯 | 静态提取；采用前复核 |
| [逸动](../../../pre-sales/yidong-ecommerce/DESIGN.md) | 黑白商品图录；渠道交易与确认触发 | 静态提取；采用前复核 |
| [创新](../../../post-sales/chuangxin-production/src/styles.css) | 深绿生产协同工作台；可配置节点与系统节点 | 静态提取；采用前复核 |
| [代客选品](../../../unclassified/assisted-selection-demo/DESIGN.md) | 宿主系统分析页、移动连续录入；聚合、下钻与导出 | 静态提取；采用前复核 |
| [Ramatex](../../../pre-sales/ramatex-demo/视觉规范.md) | 深蓝紫色品牌展示；公开空间与品牌空间 | 静态提取；采用前复核 |
| [帽子](../../../pre-sales/hat-demo/shared.css) | 绿色商品与定制工作区；受限配置与阶梯价 | 静态提取；采用前复核 |
| [球服](../../../pre-sales/jersey-demo/styles.css) | 黑白定制电商；成品与白板分流、团队数量 | 静态提取；采用前复核 |
| [UQCN](../../../pre-sales/UQCN-demo/styles.css) | 红色强调内容工作台；任务篮、审核与导出方案 | 静态提取；采用前复核 |
| [AI Fashion](../../../pre-sales/ai-fashion-demo/设计规范.md) | 灰白时装图录；Looks与Items、多角色内容组织 | 静态提取；采用前复核 |
| [苏美达](../../../pre-sales/sumeida-demo/README.md) | 深绿竖屏体验；预制媒体映射与来源返回 | 静态提取；采用前复核 |
| [毛衫](../../../pre-sales/sweater-demo/竖屏大屏问题记录.md) | 现场大屏约束；款式、结果与设备适配 | 静态提取；采用前复核 |
| [Fit Vision摘要](../../../unclassified/fit-vision-report-summary-demo/README.md) | 中性灰报告；摘要、展开全文与推荐集合 | 静态提取；采用前复核 |
| [Fit Vision首页](../../../unclassified/fit-vision-55-home/README.md) | 暖色竖屏入口；固定画布与触控反馈 | 静态提取；采用前复核 |
| [质检看板](../../../unclassified/sample-inspection-dashboard/docs/PRD.md) | 横屏指标与轮播列表；业务日期与状态集合 | 静态提取；采用前复核 |
| [Logo墙](../../../unclassified/logo/index.html) | 展示动效；读写批处理与设备性能复测 | 静态提取；采用前复核 |
| [Xmax](../../../experiments/xmax-realtime-tryon-demo/README.md) | 真实接口体验；设备预检、会话与凭证边界 | 静态提取；采用前复核 |
| [VTON评测](../../../experiments/vton-benchmark/README.md) | 评测方法；固定输入、有效样本与失败记录 | 静态提取；采用前复核 |

## 边界

来源中已有的“通过”属于历史材料，不代表本轮实测。规范与源码有出入时保留差异，不自动替客户选择业务口径。性能报告中的数字和硬件归因须复测。客户 Logo、图片、人物、订单和密钥不纳入共享资产。未移动、改写或提交各项目业务代码。14个来源首屏截图只是本轮视觉参考，不是全部业务流程验收；3张历史截图、2个结构示意和7个中性组件样例分别标注。实际节省调组件时间仍待后续真实复用观察。
