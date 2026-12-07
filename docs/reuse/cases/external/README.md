# 外部设计与交互案例提取

查阅日期：2026-12-07。首批4个官方页面及2份本地第三方视觉分析。官方页面通过curl校验证书并提取正文，未进行浏览器视觉或交互实测；[抓取记录](evidence/sources.json)保留最终URL、状态与指纹。Adobe Spectrum候选返回404，未纳入依据。Python证书链失败后改用系统curl成功获取，没有关闭TLS验证。

## 预读与按需查阅

[统一预读入口](../../catalogs/README.md)提供本地54组逐项预读和GitHub 8个来源的阅读范围。GitHub大库保存精选文档而非完整工程；本地库原文件保持完整。

## 完整视觉资料库

用户提供的 awesome-design-md 原目录已核对，与稳定副本222个文件完全一致，实际含54组设计说明及明暗预览。见[接入评估与完整目录](awesome-design-md.md)。原始资料作为参考，按需提取后再用项目验证，不能视为54套官方或已验收规范。

## E01 Carbon：密集数据工作区

来源：[Data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines)、[Forms](https://www.carbondesignsystem.com/building-blocks/core/patterns/forms)。官方指南，非当前客户适用性结论。

- 正文依据：数据表 Overview、Sizing、Table toolbar、Batch actions；表单 Labels、Optional vs. mandatory。
- 提取：用工具栏集中全表操作；行内动作与批量模式分开；表格、工具栏与分页密度协调；通过列对齐与渐进展开控制信息量。
- 表单提取：标签靠近输入、相关字段按逻辑排列、减少键盘鼠标切换；必填／选填标记策略保持一致。
- 本库适配：面向熟练岗位优先稳定列和可扫描文字，颜色主要承担状态与操作语义；不按品牌复制IBM配色。
- 限制：不是每个列表都需要批量模式；触屏与长中文另测，不将官方所有尺寸直接变成本地默认。

## E02 GOV.UK：专注填写与错误恢复

来源：[Question pages](https://design-system.service.gov.uk/patterns/question-pages/)、[Error summary](https://design-system.service.gov.uk/components/error-summary/)。官方指南。

- 正文依据：Question pages 的 Start by asking one question per page；Error summary 的 When to use、How it works。
- 提取：从用户能理解的问题组织内容；较长、低频任务可分步；错误摘要与字段错误共同帮助定位。
- 本库适配：移动现场页保留明确任务标题、短提示、可定位错误和输入上下文；同一对象的少量关联字段可放在一起。
- 限制：不把“一页一问”强制用于高频质检或批量录入，避免增加操作次数；不复制政府网站品牌样式。

## E03 Airbnb视觉分析：图片优先浏览

来源：本机 awesome-design-md/design-md/airbnb/DESIGN.md 及 preview.html，第三方分析，不是Airbnb官方设计规范。摘要、指纹与许可见[本地来源](local-sources.json)。

- 提取：图片优先、标题与次要信息层级清楚、主要强调色节制、不同宽度下网格重排。
- 适用：商品图录、方案浏览、客户选款；不适用于密集生产调度。
- 调整：换用客户合法图片与系统中文字体；图片完整展示或裁切按商品任务决定。
- 不继承：品牌红、专有字体、旅行预订交互；原文中的具体数值与推断均为第三方观察，不作通用标准。

## E04 Stripe视觉分析：品牌叙事与产品说明

来源：本机 awesome-design-md/design-md/stripe/DESIGN.md 及 preview.html，第三方分析。

- 提取：标题层级与留白节奏、浅色内容面、有限强调色、产品示意与说明交替、克制的层次感。
- 适用：售前产品介绍与品牌页面；不直接套入员工高密度后台。
- 调整：中文标题字重和行高独立验证，替换专有字体；渐变和投影按内容需要选择。
- 不继承：原文对字体的强制要求、品牌标识、特征性构图、微小文字与未经核对的技术归因。

## 可视入口与继续研究

[设计选择板](../../index.html)提供本库自绘的4种方向示意，属于候选解释，不是外部网站截图或完整系统模板。第三方原预览仍保留在本机参考库，采用前按需打开；本次未复制整站、字体或客户素材。

后续按真实任务补充：例如服装选款查商品浏览和配置案例，现场质检查移动采集及操作视频。先记录岗位问题、候选、选择理由和验证边界，再决定是否实现组件。无需一次收集大量网站。
