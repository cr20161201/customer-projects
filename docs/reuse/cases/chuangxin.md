# 创新精细化工：生产协同案例

2026-12-07。状态：参考案例／部分实现，非完整原型验收；本轮只做文档和源码核对，未操作页面、手机或访谈用户。沉淀对象是面料生产协同任务，不因客户名称推导通用化工行业规则。

## 来源与范围

- [PRD](../../../post-sales/chuangxin-production/docs/PRD.md)：岗位与目标规则。
- [当前入口](../../../post-sales/chuangxin-production/src/App.jsx)、[工作区](../../../post-sales/chuangxin-production/src/DemoWorkspace.jsx)、[流程](../../../post-sales/chuangxin-production/src/demoFlow.js)、[配置](../../../post-sales/chuangxin-production/src/DemoAdmin.jsx)。
- 既有本地对齐审查位于项目 docs/audits/prototype-alignment-20261207-153222/，影响评估位于 prototype-impact-20261207-154621/；本地排除档案不保证随远端克隆存在，以当前可访问源码及PRD为依据。
- [本轮来源指纹](chuangxin-sources.json)。后续源码变化需要复核，不冻结为通用正确实现。

## 可迁移认知

| 观察／规则 | 可参考的设计选择 | 证据与限制 |
| --- | --- | --- |
| 订单包含多个工厂及面料明细，各厂可独立推进 | 分离业务对象与执行对象，用总览＋分项办理表达 | makeOrder、factoriesOf、nodeKey、canStart；源代码存在，未验证岗位效率 |
| 报告结论与流程完成是不同操作 | 报告保存后明确反馈，另行确认节点完成 | Inspection 与 changeNode；不能把“有报告”显示成“通过” |
| PC与现场手机共同办理 | 两端共享规则，按各端任务安排入口 | MiniProgram 为网页模拟，不是真实微信服务 |
| 客户只关心可公开进度 | 内外信息结构分开，不直接复用内部详情 | CustomerProgress；公开规则是本客户约定 |
| 通知单内容修改后旧码失效 | 实体凭据需版本语义与失效提示，保留手动查单 | lookupProductionNotice；字段变更覆盖范围仍需核对 |

对应[S01–S03](../scenarios/README.md)、[P01–P03](../interaction-patterns/README.md)。

## 不应继承的缺口

- Shipping 仅紧邻上一节点为 quality 时校验面料结论，不能作为任意流程下的通用发货守卫。
- FlowConfig 调序／删除直接保存，缺少完整流程合法性限制。
- 审核失败原因、独立动作权限、多角色及引用资料保护与当前PRD存在差距。
- 本地保存失败语义与日志细节不完整，不能复制为成熟持久化方案。

## 客户特例与模拟边界

整单一个运单号、不支持部分发货、按工厂分组和按面料质检均需在新项目重新确认。演示身份、本地浏览器数据、小程序绑定和邮件订阅不代表真实认证、跨设备同步或邮件服务。

## 后续验证任务

用实际岗位走读：多工厂定位、扫码失败转查询、逐项报告保存、返回保留上下文、未满足条件的下游动作、外部进度理解。记录观察，不用主观评分代替。无需为沉淀任务修改本项目。
