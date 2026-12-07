# 模块、细节组件与使用规则

M／C编号用于检索。C01/C02/C03/C05/C06/C07/C08已有独立实现和可运行状态样例，见[组件API](components/README.md)；其他条目仍是来源参考。保留各风格，客户业务层在目标项目独立接入。

## 局部模块参考

| 编号／模块 | 适用任务 | 来源与定位 | 选择及组合规则 |
| --- | --- | --- | --- |
| M01 商品图录与详情 | 选款、浏览、购买 | [逸动设计](../../../pre-sales/yidong-ecommerce/DESIGN.md)、[球服 app](../../../pre-sales/jersey-demo/app.js) `renderList`、`jerseyVisual` | 图框比例固定，商品完整图与氛围图分别选 contain／cover；价格、规格与下单行为另接业务 |
| M02 定制工作区 | 受限选项、效果与报价 | [帽子 shop](../../../pre-sales/hat-demo/shop.js) `currentProduct`、`activePlan`、`unitPrice`；[球服 app](../../../pre-sales/jersey-demo/app.js) `defaultDesign`、`unitPrice` | 选项、预览、摘要分区；明确哪些属性允许改。伪3D不作为生产模型参考 |
| M03 复杂录入与摘要 | 多款、多资料区录入 | [奥拼 main](../../../post-sales/oem-workbench/src/main.js)、[样式](../../../post-sales/oem-workbench/src/quotation.css) `.vue-quotation-page` | 主录入＋稳定宽度摘要；切款不丢输入；全单参数不混入单款；窄屏上下排列 |
| M04 连续修改录入 | 同对象多条修改建议 | [代客选品 app](../../../unclassified/assisted-selection-demo/app.js)、[设计记录](../../../unclassified/assisted-selection-demo/DESIGN.md) | 区分录入草稿、加入列表、最终完成。类别可保留，编辑替换原项，取消不写入 |
| M05 分析与下钻 | 指标、排行、汇总、导出 | [ANALYTICS](../../../unclassified/assisted-selection-demo/ANALYTICS.md)、[analytics.js](../../../unclassified/assisted-selection-demo/analytics.js) | 顶部筛选与局部聚合分开；下钻带条件，返回恢复来源；导出对象明确 |
| M06 报告与推荐 | 先结论后解释、商品推荐 | [Fit摘要 main](../../../unclassified/fit-vision-report-summary-demo/main.js)、[推荐脚本](../../../unclassified/fit-vision-report-summary-demo/recommendations.js)；[苏美达 app](../../../pre-sales/sumeida-demo/app.js) `reportView` | 摘要、完整解释、推荐集合独立层级；不在每张卡重复长篇报告 |
| M07 资料库、任务篮与审核 | 批量选择素材并生产内容 | [UQCN app](../../../pre-sales/UQCN-demo/app.js) `renderStyleLibrary`、`renderStyleGrid`；[方案](../../../pre-sales/UQCN-demo/产品方案.md) | 选择集合与任务状态分开；审核前后动作明确。实现深度需另核，不因方案有导出就宣称真实产物已可导出 |
| M08 实时体验与预检 | 摄像头、接口与实时输出 | [Xmax README](../../../experiments/xmax-realtime-tryon-demo/README.md)、[设计](../../../experiments/xmax-realtime-tryon-demo/DESIGN.md) | 预检页只承担设备／接口准备，诊断收起；真实接口需安全环境与凭证，不能当普通静态模块 |
| M09 当日运行看板 | 当前队列、当日完成与轮播 | [质检 dashboard](../../../unclassified/sample-inspection-dashboard/dashboard.js) `snapshot`、`detail`、`summary` | 指标集合与列表分页独立；自动轮播不改变统计集合；固定画布与流式布局分别实现 |

## 细节组件参考

| 编号／组件 | 规则与必须覆盖的状态 | 可调参数 | 来源 |
| --- | --- | --- | --- |
| C01 操作按钮组 | 每个操作区域突出一个主动作；次要、文字、危险动作分层；保存中防重，失败保留输入 | 尺寸、排列、标签、危险确认 | [奥拼规范](../../../post-sales/oem-workbench/docs/UI-DESIGN-SYSTEM.md)；桌面32px不套触屏 |
| C02 搜索筛选工具栏 | 页签先于筛选；定义即时或查询后应用，不能混用；清空回到完整结果；无结果保留清空入口 | 搜索字段、常用／更多条件、应用时机 | [quotationFilters](../../../post-sales/oem-workbench/src/quotationFilters.js) |
| C03 图片卡与选中态 | 边框表示当前选择；长标题省略并可查看全文，金额不被挤掉；覆盖无图、长名、禁用、选中 | 比例、最小宽、信息行、操作显隐 | [奥拼 CSS](../../../post-sales/oem-workbench/src/quotation.css)、[球服 CSS](../../../pre-sales/jersey-demo/styles.css) |
| C04 图片上传与替换 | 显式入口；取消／解码失败保留原图；单款替换不新增对象；键盘可触达 | 数量、格式、预览适配、删除规则 | [奥拼 main](../../../post-sales/oem-workbench/src/main.js)及其规范；规范有不同轮次描述，当前实现需现场核对 |
| C05 颜色尺码矩阵 | 改名与范围变化保留仍存在的数量；零与空分开；显示小计，避免内嵌表分页 | 行列方向、尺码范围、数值精度、汇总 | [quotationMatrix](../../../post-sales/oem-workbench/src/quotationMatrix.js)、[测试](../../../post-sales/oem-workbench/test/quotation-matrix.test.cjs) |
| C06 资料联想＋检索＋快速新增 | 输入文字、选中既有资料、新建资料是三个动作；新建遵守权限；取消不落库 | 类别、返回字段、自由输入、创建许可 | [MaterialNameInput](../../../post-sales/oem-workbench/src/MaterialNameInput.js) |
| C07 多选标签底部弹层 | 临时选择与已应用选择分开；确认显示计数；取消／关闭不修改原表单；长标签换行 | 选项、搜索、清空、最大选择数 | [代客选品设计](../../../unclassified/assisted-selection-demo/DESIGN.md)及[app](../../../unclassified/assisted-selection-demo/app.js) |
| C08 未保存退出确认 | 有改动才拦截；继续编辑、关闭、遮罩保留输入；明确放弃才执行原操作 | 脏状态、目标动作、提示文案 | 同上；不把“弹窗关闭”等同放弃 |
| C09 来源返回与历史缩略轨道 | 结果保存来源；从推荐、图库进入后分别返回；删除／切换历史不串记录 | 来源路由、结果ID、会话范围 | [苏美达 app](../../../pre-sales/sumeida-demo/app.js) `go`、`back`、`tryOnThumb` |
| C10 图片／视频固定容器 | 商品完整展示用contain；氛围图按裁切目标用cover；结果图与款式图分别标识 | 比例、fit、焦点、背景 | [mediaPresentationStyle](../../../pre-sales/sumeida-demo/app.js)、[Xmax设计](../../../experiments/xmax-realtime-tryon-demo/DESIGN.md) |
| C11 汇总／源数据导出 | 两个入口导出不同对象；跨分页全量；零结果禁用；文本不得作为公式执行 | 范围、列、排序、文件名、空态 | [代客选品导出](../../../unclassified/assisted-selection-demo/source-export.js)、[口径](../../../unclassified/assisted-selection-demo/ANALYTICS.md) |
| C12 状态与进度 | 区分流程状态、质检结论、支付状态；颜色辅助文字；不因“报告已登记”推导“质检合格” | 状态表、动作权限、前置、终态 | [创新 workflow](../../../post-sales/chuangxin-production/src/workflow.js)、[奥拼轮次](../../../post-sales/oem-workbench/src/sampleProjectModel.js) |
| C13 关联详情入口 | 开详情保留原筛选和录入；关联按真实ID；无权限、无关联、来源缺失分开 | 新页／抽屉／弹窗、空态策略 | [奥拼业务说明](../../../post-sales/oem-workbench/docs/业务说明.md)；零关联入口策略按项目决定，不当全局规则 |
| C14 动效展开 | 先批量读布局再写；减少常驻合成层；触控不得依赖hover；降级动画需可用 | 时长、并发元素、减弱动态模式 | [Logo性能记录](../../../unclassified/logo/性能优化报告.md)，性能效果待设备复测 |

## 减少反复调整的方法

1. 先选一个整体方向和一个模块参考，再列具体细节组件；不从不同项目各取一套全局样式。
2. 把颜色、字体、间距、密度、图框比例当可配置参数；把提交、取消、状态前置当行为契约。
3. 复用前检查正常、空、长文本、缺图、禁用／只读、错误、重复点击和窄视口。按产物范围裁剪；Demo重点覆盖核心演示路径，开发原型覆盖约定细节。
4. Vue表单上下文、响应式数据、权限和保存服务独立核对；HTML样式相似不能证明行为可直接复用。
5. 细节一次定到所属层：全局改token，同类组件改变体，单页布局改页面。避免继续追加全局覆盖规则。

本轮已实现C01/C02/C03/C05/C06/C07/C08及列表、详情、编辑骨架，见[可运行样例](index.html#components)。没有发布npm包，页面骨架不代表完整业务实现。
