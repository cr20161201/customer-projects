# GitHub设计与交互来源预读索引

2026-12-07。范围为上一轮推荐的8个候选仓库，不是搜索结果中所有相关项目。已核对8份README及8份许可，另保存8份具体章节／样本；Carbon官方正文沿用前一轮证据。未安装技能或组件、未执行第三方代码、未克隆全部工程、未做渲染或真实用户测试。

所有建议是选型候选。上游对“production-grade”“像素一致”“200组”等表述属于上游自述，不作为本轮验证结论。样本可用不代表整个库质量一致。

## 按任务直接找

| 任务 | 先读 | 补充 | 采用边界 |
| --- | --- | --- | --- |
| 密集业务列表与批量操作 | Carbon的Data table | Ant Design的反馈与录入 | 不先决定用某组件库 |
| 复杂建单、资料选择与上传 | Ant Design Data Entry | Carbon Forms、GOV.UK核对答案 | 默认值、校验、取消和恢复由项目确定 |
| 手机现场任务、连续登记 | 本库P02＋移动库Todoist样本 | Ant Design Mobile Form | 消费者任务不是生产流程，平台尺寸需适配 |
| 客户说明、报告与知识内容 | 本地Notion／Claude等视觉候选 | 移动Notion样本 | 阅读层级与编辑器能力分开 |
| 低频填写、错误恢复、提交确认 | GOV.UK Check answers、Error summary | Ant Design Feedback | 不将分步模式强加给熟练高频用户 |
| HTML企业界面实现候选 | SAP Fundamental README | 所需组件Storybook，尚需按任务展开 | 先核主题依赖及离线交付 |
| 更多品牌／陌生行业 | awesome-design-systems | awesome-claude-design新增14品牌链接 | 目录是发现入口，不是验收或授权 |

## 逐仓库记录

### claude-design

[VoltAgent/awesome-claude-design](https://github.com/VoltAgent/awesome-claude-design) · 视觉增量候选 · 第三方品牌分析集合

- 已读：README全篇、Collection及License & disclaimer；新增14个外链正文已另行预读并本机预存，未精读全部68个。
- 候选用途：品牌官网、零售和品牌叙事。
- 提取：68个getdesign.md品牌链接，按slug比较包含本地全部54个，另增14个；链接重合不证明文档内容相同。
- 下次读：先比较新增Nike／Shopify等是否贴合当前任务，再去外链核对原文与下载条件；新增14项已有本机正文，见增量索引。
- 慎用：不要作为另一套默认模板；README对产品能力的描述只是上游陈述，本轮未验证。
- 保存：链接索引＋README快照；14项外链正文依网站许可只在本机内部预存；[首读资料](../cases/external/github-evidence/claude-design--readme.md)。
- 许可：MIT；[仓库许可原文](../cases/external/github-evidence/claude-design--license.md)，外部资产另核。

### ios-design

[Meliwat/awesome-ios-design-md](https://github.com/Meliwat/awesome-ios-design-md) · 移动设计候选 · 第三方逆向分析

- 已读：README、许可及Todoist／Notion通用DESIGN全文概述、布局、响应式；未验证全部200组。
- 候选用途：手机任务列表、快速录入、内容阅读。
- 提取：Todoist可借鉴任务行、上下文元信息与快速新增；Notion可借鉴阅读节奏、文档层级和移动键盘布局关注点。
- 下次读：先看README Productivity，再读所选通用DESIGN；需要平台代码时才读SwiftUI／Expo／Android版本。
- 慎用：pt不能直接当CSS px；原文有小触控区域、固定文字等需再核平台规范，不能把精确数值和平台归因当事实。
- 保存：精选样本快照＋索引；未下载全库；[首读资料](../cases/external/github-evidence/ios-design--todoist.md)。
- 许可：MIT；[仓库许可原文](../cases/external/github-evidence/ios-design--license.md)，外部资产另核。

### design-systems

[alexpate/awesome-design-systems](https://github.com/alexpate/awesome-design-systems) · 发现目录 · 社区设计系统链接集

- 已读：README表格与标签、许可；抽查其中Carbon／GOV.UK／SAP入口映射。
- 候选用途：新行业与陌生设计方向检索。
- 提取：可按组件、语言风格、设计资源、源码筛选；不是所有收录内容均可自由复制。
- 下次读：遇到资料缺口先从目录找官方站，再读取具体任务章节；旧IBM／SAP链接以本索引已核对仓库为准。
- 慎用：目录含旧路径和外链，不能把收录当可用性保证或将目录许可扩展至被链接资料。
- 保存：目录快照；按需访问来源；[首读资料](../cases/external/github-evidence/design-systems--readme.md)。
- 许可：Unlicense；[仓库许可原文](../cases/external/github-evidence/design-systems--license.md)，外部资产另核。

### carbon

[carbon-design-system/carbon](https://github.com/carbon-design-system/carbon) · 企业交互优先 · 官方设计系统与实现

- 已读：README Packages与许可；此前已读官方Data table及Forms正文。
- 候选用途：密集桌面列表、筛选、批量操作、复杂表单。
- 提取：全表工具栏与行操作分开、选择后显示批量动作、表格密度协调；表单标签与必填策略一致。
- 下次读：先读本库E01摘要，再读官方Table toolbar／Batch actions／Sizing及Forms；需要实现才看包。
- 慎用：不默认安装React组件或继承IBM品牌；源文字给出的尺寸配对也要按中文设备验证。
- 保存：官方正文快照＋README；不复制整套工程；[首读资料](../cases/external/github-evidence/carbon--readme.md)。
- 许可：Apache-2.0；[仓库许可原文](../cases/external/github-evidence/carbon--license.md)，外部资产另核。

### sap

[SAP/fundamental-styles](https://github.com/SAP/fundamental-styles) · 专业工作区候选 · 官方CSS实现与参考HTML

- 已读：README完整Quick Start、Features、Versioning与许可；未逐组件运行。
- 候选用途：企业应用、桌面业务控件、HTML实现备选。
- 提取：framework-agnostic，可用于HTML；主题变量与组件CSS分开，参考HTML的语义和属性也属于契约。
- 下次读：先读Quick Start与Features，再到所需组件Storybook核对状态与主题依赖；本轮未展开组件代码。
- 慎用：有独立主题与字体／图标等依赖需要核对，不能承诺复制一个CSS就离线可用；不是SAP业务规则大全。
- 保存：README快照；具体组件按需提取；[首读资料](../cases/external/github-evidence/sap--readme.md)。
- 许可：Apache-2.0；[仓库许可原文](../cases/external/github-evidence/sap--license.md)，外部资产另核。

### antd

[ant-design/ant-design](https://github.com/ant-design/ant-design) · 企业交互优先 · 官方设计语言与React实现

- 已读：README、许可、设计模式Overview、Data Entry、Feedback正文。
- 候选用途：复杂录入、资料选择、上传、反馈与确认。
- 提取：区分新手与专家标签，用上下文和默认值减少猜测；区分过程反馈、结果反馈与是否阻断操作。
- 下次读：先读Data Entry的输入／选择／上传，再读Feedback的过程／结果反馈；需要实现再看组件API。
- 慎用：不直接照搬截图、旧外链或默认标签位置；设计原则可用于HTML／Vue，代码库为React。
- 保存：精选设计文档快照；不整体引入组件库；[首读资料](../cases/external/github-evidence/antd--data-entry.md)。
- 许可：MIT；[仓库许可原文](../cases/external/github-evidence/antd--license.md)，外部资产另核。

### antd-mobile

[ant-design/ant-design-mobile](https://github.com/ant-design/ant-design-mobile) · 移动实现备选 · 官方移动Web组件

- 已读：README、LICENSE.txt及Form文档适用条件、Props、字段和校验接口。
- 候选用途：移动创建对象、字段校验、动态表单。
- 提取：默认垂直布局，校验结果与提交成功失败分开；保留移除字段值、校验时机等需要明确选择。
- 下次读：先读Form When to Use及提交成功／失败、preserve和validateTrigger；业务确认后再选择实现。
- 慎用：React组件不是小程序原生组件；默认onChange等不是所有场景最佳策略；文档示例未运行。
- 保存：Form文档快照；交互原则与实现API分开；[首读资料](../cases/external/github-evidence/antd-mobile--form.md)。
- 许可：MIT；[仓库许可原文](../cases/external/github-evidence/antd-mobile--license.md)，外部资产另核。

### govuk

[alphagov/govuk-design-system](https://github.com/alphagov/govuk-design-system) · 任务与恢复优先 · 官方设计系统网站源码

- 已读：README、许可、Check answers与Error summary源码；此前读Question pages。
- 候选用途：低频填写、提交前核对、错误定位、返回修改。
- 提取：提交前让用户确认并可返回修改；错误摘要与字段提示一致，可定位错误并管理焦点。
- 下次读：先读Check answers的When to use和Let users go back，再读Error summary的How it works与Linking。
- 慎用：不强制高频任务一页一问；示例含Nunjucks模板，本地Markdown只作资料不是可运行页；政府品牌不照搬。
- 保存：精选模式正文快照＋README，不安装整站；[首读资料](../cases/external/github-evidence/govuk--check-answers.md)。
- 许可：MIT（仓库LICENSE）；具体内容及资产按源站声明核对；[仓库许可原文](../cases/external/github-evidence/govuk--license.md)，外部资产另核。

## 重复、版本及证据

awesome-claude-design README实际列出68个品牌外链，以slug比较与本地54组全部重合；另外14个为：binance, bugatti, ferrari, lamborghini, mastercard, meta, nike, playstation, renault, shopify, tesla, theverge, vodafone, wired。这是链接名称比较，没有证明正文相同或14个外链完整可下载。新增14项随后已获取正文并预读，见[增量预读与预存](design-increments.md)；原54组与这14组采用不同许可及存储方式，不把链接重合当正文相同。

[机器索引](github-designs.json)记录每仓库用途与实际阅读范围；[抓取清单](../cases/external/github-evidence/manifest.json)记录24个原始URL、HTTP状态、日期和保存文本SHA-256。抓取使用HEAD，不是固定发布版本；尝试解析commit的git ls-remote超时，GitHub API元数据不可用，未据此宣称维护活跃或锁定版本。后续实际复制代码或依赖时再固定版本。

快照中的相对图片、模板及链接属于原仓库上下文，不保证在本地直接显示；入口以本索引和原始URL为准。保存文档用于查阅，不把这些片段当完整可运行组件。
