# 外层项目与资源分类索引

更新：2026-12-02。范围为 `/Users/cr_weng/code` 的直接子目录；仅做分类登记，未运行服务、连接数据库、测试、复盘或提取经验，未修改外层项目。下表是文档与目录层面的初步判断，不代表生产成熟度或当前完成状态；生命周期除已有用户说明外均待确认。

[返回总入口](README.md) · [内层项目索引](project-index.md)

沿用内层的形态、目的、范围、真实性和证据维度，外层另增加“业务工程、工具基础设施、SDK、参考资料、资源集合、备份、用途待确认”。资料不足时不凭名称确定业务或集成关系。所有条目本轮均为“仅分类，后续未启动”。

## 业务工程与原型

| 目录／依据 | 形态与目的 | 范围／真实性边界 | 标签与后续检索方向 |
| --- | --- | --- | --- |
| [fit-vision](../../../fit-vision/) | 完整业务项目；用户明确区别于内层简单验证 | 多端、API 与管理服务；本轮未验证运行或部署 | 业务工程、AI 体验、前后端、系统集成；内层两项仅局部验证 |
| [aio_admin](../../../aio_admin/README.md) | MixPlay 独立超管子系统 | 客户、商户账号、套餐点数与能力绑定；README 描述真实服务与数据库，未实测 | 管理后台、平台子系统、账号与计费配置；不是完整 MixPlay 平台 |
| [customer-operations-1](../../../customer-operations-1/) | 客户运营业务工程 | 有 server/web、分算分说明及规则修改文档；部署和数据接入待核实 | 客户运营、规则计算、前后端；根 README 多为初始化模板 |
| [dishang-resource](../../../dishang-resource/README.md) | 高保真前端业务 Demo | 项目规则明确当前仅前端，不视为已有后台或真实财务集成 | 业务原型、工程化前端、配置与模拟数据 |
| [fuen](../../../fuen/)／[fabric-demo](../../../fuen/fabric-demo/README.md) | 项目容器＋福恩业务中台 Demo | 面料库、廓形库、字段管理与 AI 中台入口；真实对接未核实 | 资源管理、业务补充原型、3D 预览；根 README 不足以说明完整项目状态 |
| [lt_dam_front](../../../lt_dam_front/README.md) | DAM 前端工程 | Nuxt monorepo 与 BFF/外部接口配置；本轮未验证接入 | 素材管理、既有系统前端、多应用工程 |
| [mirror](../../../mirror/) | 终端体验 Demo，暂定 | package 名为 atelier-luxe-terminal-demo，React/Vite；详细业务及接口待确认 | 大屏／终端候选、需求探索；不能仅凭目录名认定真实试衣 |
| [poly-hash](../../../poly-hash/README.md) | 素材管理全栈工程 | README 描述 Laravel、Vue、MySQL、OSS 与队列；未实测 | 业务工程、素材管理、存储与后台任务 |
| [ramatex](../../../ramatex/README.md) | 正式项目规划＋独立原型容器 | README 明确正式需求首轮梳理，前后端工程待技术方案初始化；不按已完成全栈系统登记 | 服装展示、品牌站点、3D 定制；prototypes 独立于生产构建，与内层同名项目版本关系待核实 |
| [style_forge](../../../style_forge/README.md) | 独立试衣体验应用分支 | 大屏与手机结果页；接口真实程度待核实 | 单业务链路、多端、拍照试衣、结果带走 |
| [sweater](../../../sweater/README.md) | Nuxt 竖屏演示工程 | AI 推荐、找款与试衣；有服务端目录但真实接口未核实 | 大屏、业务 Demo、工程化实现；与内层毛衫项目关系待核实 |
| [video-maker](../../../video-maker/README.md) | 视频模板生成系统＋宿主系统补充应用 | 数据驱动渲染、多段合并、数据库及 Cloud iframe 集成说明；未运行验证 | 内容生产、Remotion、任务与模板、宿主鉴权 |

## 工具、能力验证与参考

| 目录／依据 | 形态与目的 | 边界与证据 |
| --- | --- | --- |
| [cr-ai-assistants](../../../cr-ai-assistants/README.md) | CR 工具集合与自动化基础设施 | skills、安装脚本、shared、AI Radar；登记为工具体系，不在本轮同步或修改 skill |
| [heness-product](../../../heness-product/README.md) | Honeycomb AI 开发 Harness／starter kit | 项目规则明确用于可安装、可升级的研发基础层；不是客户业务系统 |
| [XmaxSDK-Web](../../../XmaxSDK-Web/README.md) | SDK 与接入示例参考 | 实时视频生成 SDK、文档与 examples；本地副本来源和修改情况未核实，不视为已验证业务能力 |
| [tldraw-test](../../../tldraw-test/) | 混合实验工作区 | tldraw-app 为画布能力验证候选；Aretyn 为销售订单原型候选（package 名），demo 用途待确认；hutool 为第三方工具参考；不将所有子目录视为同一实验 |
| [awesome-design-md](../../../awesome-design-md/README.md) | 第三方设计规范参考集合 | DESIGN.md 分析资料；参考资产，不是业务项目或本次自研成果 |
| [claude-code-main](../../../claude-code-main/README.md) | 第三方源码研究快照 | README 自述研究用途；本轮仅登记，不核实其来源声明或深入源码 |
| [src](../../../src/) | 源码集合，用途待确认 | 可见 CLI、工具与会话相关 TypeScript 目录；无顶层说明，不认定独立自研工程，也不据相似名称断定与上一条重复 |
| [sensor-cli](../../../sensor-cli/) | 用途待确认 | 本轮顶层未见可分类的公开说明或项目文件；不据名称认定为已安装神策 CLI 工程 |
| [untitled folder 2](../../../untitled%20folder%202/) | 量体能力项目／资源容器，暂定 | body-measurement/readme.md 仅标“BodyMeasurement 量体”，另有同名 ZIP；验证方式、完整度与接入待确认 |

## 资源、备份与汇总容器

| 目录 | 分类 | 边界 |
| --- | --- | --- |
| [pre-sales-demo](../../) | 内层 Demo 与验证工作区 | 使用独立内层索引，不重复统计所有子项目；奥拼仍进行中且排除内容分析 |
| [fit-vision-workspace-backups](../../../fit-vision-workspace-backups/) | 备份容器（按目录命名暂定） | 不重复计为 Fit Vision 独立项目；未恢复或分析备份内容 |
| [pre-sales-demo-backups](../../../pre-sales-demo-backups/) | 备份容器 | 可见逸动子目录；不重复计独立项目 |
| [untitled folder](../../../untitled%20folder/) | 测试素材容器 | 可见“测试素材”目录；不据此认定可运行项目 |

根目录散落的图片、文本、API 说明、ZIP（含源码包、审查工具包和奥拼交接包）按附件或待归属资源处理，不自动解压、不逐文件建立项目。奥拼交接包不进入本轮分析。

## 关系记录与后续边界

- Fit Vision 内层验证与外层完整项目的区别已经用户确认；本次只补外层分类。
- Ramatex、毛衫内外层存在同名或相近主题，尚未确认代码继承、版本或替代关系，不合并资料、不默认搬用业务规则或客户素材。
- CR 工具仓库与本机 skill 的安装及同步关系仅作后续候选，本次不检查或改动。
- 本索引临时放在当前工作区作为统一导航，不意味着外层正式工程遵循 Demo 简化标准，也未确定这里是整个 CR 体系的永久知识库。
- 今天到分类与索引为止，不启动后续处理。
