# 历史整体风格与页面配方

新任务先看[视觉方向](../design-directions/README.md)和[外部案例](../cases/external/README.md)。本页为来源记录；奥拼样式待调整，其尺寸与配方暂不作为定稿推荐。

本库保存不同方向，不规定唯一外观。先按业务类别找候选，再按受众、设备、信息密度和客户品牌选方向。下面数值是来源配方，不是永久个人偏好。

## 电商与品牌展示

| 方向 | 来源与定位 | 可以参考 | 使用边界 |
| --- | --- | --- | --- |
| 黑白商品图录 | [逸动 DESIGN](../../../pre-sales/yidong-ecommerce/DESIGN.md)；[球服 CSS](../../../pre-sales/jersey-demo/styles.css) 后段 `:root` | 商品主图优先、低装饰导航、稳定比例、商品详情与购买区 | 逸动的 1580px 容器、四列、2:3 图框是其设计锚点；球服早期蓝色变量被后段黑白方案覆盖，不能只取首个 root |
| 深蓝与紫色模块化品牌站 | [Ramatex视觉规范](../../../pre-sales/ramatex-demo/视觉规范.md)；[CSS](../../../pre-sales/ramatex-demo/styles.css) `--primary`、`.commerce-detail` | 服装 Banner、系列、视频、面料分区；公开站与品牌项目空间 | 深蓝 #0a1530、紫色 #5645d4；服装业务图面承担主视觉，不直接复制参考品牌文案与装饰 |
| 灰白时装图录 | [AI Fashion设计规范](../../../pre-sales/ai-fashion-demo/设计规范.md)；[CSS](../../../pre-sales/ai-fashion-demo/styles.css) | 移动 lookbook、图片内容、低饱和状态色；后台沿用颜色但提高密度 | 灰底 #d9d9d6、面板 #f7f7f4；展示端衬线标题不自动用于密集表格 |
| 绿色受限定制商城 | [帽子 shared.css](../../../pre-sales/hat-demo/shared.css)；[shop.js](../../../pre-sales/hat-demo/shop.js) | 商品、选项、效果、数量与价格组合 | #1f5f4a 是该项目强调色；配置规则与客户商品分离 |

## 工作台与数据分析

| 方向 | 来源与定位 | 可以参考 | 使用边界 |
| --- | --- | --- | --- |
| 浅灰蓝业务工作台 | [奥拼规范](../../../post-sales/oem-workbench/docs/UI-DESIGN-SYSTEM.md)；[CSS](../../../post-sales/oem-workbench/src/quotation.css) | 面包屑、页签／工具栏／列表、双栏录入、对象详情 | 桌面正文 24px、区域间距16px、编辑工具按钮32px；小屏和触屏另定。412px卡片高不推广到所有项目；334+76不等于412，实际盒模型需渲染核对 |
| 深绿生产协同 | [创新样式](../../../post-sales/chuangxin-production/src/styles.css) `.app-shell`、`.sidebar`、`.topbar` | 分组侧栏、角色切换、生产进度、共享订单页 | 侧栏248px、折叠76px、顶栏64px是来源实现；Google字体导入不能原样视为离线安全 |
| 红色强调内容工作台 | [UQCN样式](../../../pre-sales/UQCN-demo/styles.css) | 紧凑资源列表、任务与审核组织、工具栏密度 | 控件36px／小控件32px、页面横边距28px、间距16px；品牌红 #ed1d24 是可替换主题，不作为所有后台默认色 |
| 宿主系统内分析模块 | [代客选品 DESIGN](../../../unclassified/assisted-selection-demo/DESIGN.md)；[分析样式](../../../unclassified/assisted-selection-demo/analytics.css) | 紧凑筛选、指标横栏、排行、聚合与导出操作 | 桌面宿主黑顶栏与移动端蓝按钮是两套适配场景；模拟宿主外观不等于已集成 |

## 移动与展示设备

- **移动连续录入**：[代客选品 DESIGN](../../../unclassified/assisted-selection-demo/DESIGN.md)、[app.js](../../../unclassified/assisted-selection-demo/app.js)。白底、蓝主操作、固定完成区，内容整页滚动。文档保留多轮方案，应识别“最新”与已替代方案，不把所有描述拼成一页。
- **报告摘要**：[Fit Vision摘要样式](../../../unclassified/fit-vision-report-summary-demo/styles.css)。中性灰、明确正文层级，摘要／展开内容／推荐集合分层；报告是可阅读内容，不等同固定画布。
- **暖色触控首页**：[Fit Vision首页样式](../../../unclassified/fit-vision-55-home/styles.css)。1080×1920、暖米色与衬线标题，只适合其首页验证；不沿用其客户背景图。
- **竖屏试衣体验**：[苏美达说明](../../../pre-sales/sumeida-demo/README.md)、[Xmax设计](../../../experiments/xmax-realtime-tryon-demo/DESIGN.md)。1215×2160等比画布、主画面优先、底部款式轨道。Xmax按钮触控高度不少于54px；不套桌面32px控件。
- **横屏运行看板**：[质检 dashboard.js](../../../unclassified/sample-inspection-dashboard/dashboard.js) `snapshot`、`fit`、`beginCycle`。2080×1040与3840×2160是两组画布。先确认设备及业务时间，再配置分页与轮播。
- **Logo 动效展示**：[性能报告](../../../unclassified/logo/性能优化报告.md)。可参考读写批处理、按需动画层和分帧调度；不复制客户 Logo，也不把“模糊一律无法GPU加速”等历史归因写成通用结论。

具体旧版、冲突与适用范围见[来源差异表](reference-boundaries.md)。

## 如何组合

整站风格决定基调，局部模块可跨项目借鉴结构，但在目标站统一字体、颜色、间距和动作语义。例如：逸动图录外观＋帽子选项结构＋奥拼数量矩阵，只借结构与行为，不直接叠加三份全局 CSS。

[tokens.css](tokens.css) 提供五种有作用域的颜色起点，组件样式另见[components.css](components/components.css)，包含间距、圆角、系统字体、三种控件密度和窄屏规则。两者都可按需取用，不要求各项目迁移到同一外观。
