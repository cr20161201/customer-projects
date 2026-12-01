# 创新生产协同平台｜项目业务方案

版本：v1.19 · 2026-11-23

## 项目概览

系统用于面料生产订单的录入、按工厂拆单、审核、生产跟进、质量检验和发货，记录各环节进展及历次检验结果。业务员可以分享订单查询链接，方便客户查看允许公开的生产进度和质检报告。

- **PC 端**：维护基础资料、配置流程，录入和审核订单、登记生产进度、填写质检结果，并查看相关记录和报告。
- **微信小程序**：扫描生产单查看订单，登记生产进度、填写和提交质检结果，与 PC 端共用同一份订单、进度及质检记录。
- **客户查询页**：通过分享链接查看允许公开的订单信息、生产进度和质检报告，以及业务员联系方式。

## 1. 角色与职责

- **系统维护人员**：维护基础资料、员工及角色，配置生产节点。
- **录单人员**：创建订单、填写客户及生产要求、提交审核。
- **审核人员**：在线查看订单，记录审核通过或失败及意见。
- **业务员**：接收审核通过的订单，打印交厂，到厂跟进并登记进度。
- **质检人员**：接收待检事项，按质检表填写、提交结果。
- **客户**：通过业务员分享的入口查看允许公开的进度和报告。

工厂人员只接收生产通知单，不登录管理端或微信小程序，不参与订单进度和质检记录的系统操作。

同一人员可以兼任多个职责。建议订单审核通过后，再打印生产单交厂。

## 2. 基础维护

系统维护人员维护基础资料、人员权限及流程节点，并在资料和岗位变化时更新。

```mermaid
flowchart LR
    A[系统维护人员] --> B[维护面料、客户、工厂等资料]
    A --> C[维护员工、角色及操作权限]
    A --> D[配置生产节点、顺序和负责岗位]
    B --> E[供录单与业务操作选用]
    C --> E
    D --> E
```

### 2.1 基础资料

以下为基础资料的字段样例，结合实际使用情况确认保留和补充内容。

<table style="width:100%;table-layout:fixed;border-collapse:collapse;">
<colgroup><col style="width:25%;"><col style="width:75%;"></colgroup>
<thead><tr><th style="text-align:left;vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">资料</th><th style="text-align:left;vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">字段</th></tr></thead>
<tbody>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">面料</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">编码、名称、分类、成分、克重规格、幅宽、单位、颜色、状态</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">客户</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">编码、名称、联系人、联系电话、客户等级、地址、账期、状态</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">工厂</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">编码、名称、类型、负责人、联系电话、工艺能力、日产能、状态</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">员工</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">工号、姓名、部门、角色、电话、状态</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">供应商</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">编码、名称、类型、联系人、联系电话、供应物料、评级、状态</td></tr>
</tbody>
</table>

供应商先按基础资料管理，支持查询、新增、编辑、停用及删除。

例如，面料 ZJ-RM-2401 为40S精梳棉单面布，成分为100%棉，克重为180g/m² ±5%，幅宽为185cm，计量单位为kg。

录单时选择已有基础资料，系统带入面料编码、名称和单位等信息。生产单和质检单均关联订单及对应的工厂、面料信息，避免重复填写。

### 2.2 业务流程与节点类型

当前先采用四个核心节点：**审核 → 生产中 → 质检 → 发货**。后续可在“生产中”进一步细化生产环节。

| 节点 | 处理内容 | 处理结果 |
| --- | --- | --- |
| 审核 | 审核人员核对订单及工厂生产内容 | 通过后进入生产中；失败时停留在审核节点并显示失败 |
| 生产中 | 业务员跟进工厂生产并登记进度 | 完成后进入质检 |
| 质检 | 质检人员按面料填写质检单 | 失败时停留在质检节点并显示失败；后续完成时更新节点状态 |
| 发货 | 记录发货信息 | 记录运单号后完成发货节点；本期不考虑部分发货 |

审核或质检失败后的线下处理、返工不在系统中流转。处理完成后更新当前节点状态；具体由谁操作、如何重新确认及进入下一节点的条件见第7节。

每个节点均记录开始时间、结束时间和预计完成时间；预计完成时间在节点开始时可选填写。

## 3. 订单流程与节点处理

### 3.1 订单与拆单

一张订单可以包含多个工厂、多种面料，系统根据工厂自动拆分处理。业务填写订单时，明确每种面料对应的工厂及数量。审核统一针对整张订单。

### 3.2 订单主流程

```mermaid
flowchart TD
    A[录入订单及工厂面料明细] --> B[按工厂自动处理]
    B --> C[整单审核]
    C -->|失败| D[审核节点显示失败，线下处理]
    D --> E[处理完成后更新审核状态]
    E --> C
    C -->|通过| F[生产中：交厂并跟进生产]
    F --> G[质检：按面料填写质检单]
    G -->|失败| H[质检节点显示失败，线下返工]
    H --> I[返工完成后更新质检状态]
    I --> G
    G -->|全部质检完成| J[发货：记录运单号]
```

四个核心节点是当前确认的业务流程。审核或质检失败时仍停留在当前节点，线下处理完成后通过修改入口更新状态；质检完成后需执行发货操作，不自动进入发货。

### 3.3 订单录入

录单人员在 PC 端创建面料生产订单，选择客户，录入多个工厂及其面料明细，填写颜色、数量、价格、交期及生产要求，并指定负责跟进的业务员。系统带入已有基础资料，保存后生成订单号，并按工厂自动处理。

以下为订单字段及填写样例，工厂名称、人员及订购内容均用于说明填写方式：

<table style="width:100%;table-layout:fixed;border-collapse:collapse;">
<colgroup><col style="width:20%;"><col style="width:45%;"><col style="width:35%;"></colgroup>
<thead><tr><th style="text-align:left;vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">分组</th><th style="text-align:left;vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">内容</th><th style="text-align:left;vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">填写样例</th></tr></thead>
<tbody>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">订单标识</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">保存后生成订单号</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">ORD-20261018-001</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">客户</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">选择客户，带入联系人、联系电话，可核对</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">客户名称；联系人；联系电话</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">负责人员</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">业务员</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">王雅琴</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">日期</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">下单日期、交货日期</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">2026-10-18；2026-11-02</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">工厂</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">选择一个或多个生产工厂，明确各面料的工厂分配</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">创新精细化工广州一厂</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">面料</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">添加一个或多个面料明细，带入编码、名称和单位</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">ZJ-RM-2401；40S精梳棉单面布；kg</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">订购明细</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">颜色、数量、单价，计算金额</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">藏青；3,200kg；28.50元/kg；金额91,200元</td></tr>
<tr><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">生产要求</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">生产要求／备注</td><td style="vertical-align:top;overflow-wrap:anywhere;padding:10px 12px;border:1px solid #d8dee6;">大货颜色按已确认色卡，分批色差按约定标准控制</td></tr>
</tbody>
</table>

### 3.4 线上审核

审核人员在线核对客户要求、面料、数量、工厂、价格和交期。审核通过后进入生产中；审核失败时填写原因，当前节点显示失败，不变更节点。相关人员在线下处理问题，处理完成后更新审核节点状态。审核按整张订单进行。

### 3.5 生产通知单

生产通知单（以下简称生产单）支持 A4 预览和打印，必须包含二维码。业务员将生产单交给工厂安排生产，扫码打开对应订单及当前可执行操作。

- **抬头及标识**：公司名称、生产通知单标题、订单号、制单日期、二维码。
- **客户与交期**：客户名称、联系人、联系电话、交货日期。
- **人员及工厂**：负责业务员、生产工厂。
- **明细**：序号、面料编码、品名／规格、颜色、数量、单位、合计。
- **要求与签署**：生产要求、制单／生产确认／审核签字区域、打印时间。

生产通知单不显示单价和金额。

实物单据暂统一使用生产单，建议按以下顺序流转：

1. 审核通过后，业务员按系统处理结果打印生产单，交给对应工厂安排生产；单据仅列出该工厂负责的面料明细。
2. 生产过程中使用生产单对应订单，业务员通过单上二维码查看订单并登记进度。
3. 送检时，生产单随待检实物交接给质检人员，用于核对订单、面料及检验要求。
4. 质检完成后，生产单交给仓库。系统进入发货节点，由具备权限的人员执行发货操作并记录整单运单号；本期不考虑部分发货。是否需要登记入库另行确认。

### 3.6 生产进度登记

业务员在 PC 端或微信小程序查看订单，登记“生产中”的进展、异常或说明。提交后记录人员和时间；生产完成后进入质检。当前先使用一个生产中节点，后续再按需要配置更细的生产环节。

### 3.7 送检与质检处理

生产完成后进入质检。质检人员扫描生产单后，进入一个质检入口并选择面料；系统随后为每个选中的面料生成独立质检单，分别关联订单及对应面料。面料是质检的最小单位；多个颜色按多个面料处理。当前不单独引入批次作为质检拆分单位。

质检失败时，当前质检节点显示失败，不变更节点；返工在线下进行，完成后由具备权限的人员通过修改入口更新当前节点状态。质检完成后不会自动进入发货，需执行发货节点操作。PC 端可集中处理待检事项和查看报告，也可从订单查看相关记录。

### 3.8 检验内容与报告保存

质检表填写以下内容：

- **订单与面料**：质检单号、关联订单、工厂和面料；如现场仍需批次标识，作为备注或可选信息记录。
- **检验人员与日期**：检验日期、质检员。
- **抽检数量**：记录抽检匹数。
- **检验指标**：实测克重、实测幅宽、缩水率、色差等级及外观情况。
- **检验结果**：合格、待复检或不合格，以及质量问题、处置措施和备注。

未提交的质检记录可以保存并继续修改；正式提交后报告锁定，不允许直接修改。

建议保留初检和后续复检的结果及关联关系，不覆盖既有记录；复检是否另行出具报告、与“一面料一质检单”的关系待确认。

已提交报告填错时，按第6节的作废重出方式处理。查询时优先展示有效报告，作废报告保留作废标识及原记录。

## 4. 客户分享与查看

业务员选择订单，生成查询链接或二维码并发送给客户。客户打开后，可查看该订单允许公开的内容。

```mermaid
flowchart LR
    A[业务员选择订单] --> B[生成查询链接或二维码]
    B --> C[发送给客户]
    C --> D[客户打开查询页]
    D --> E[查看允许公开的订单及生产进度]
    D --> F[查看允许公开的质检报告]
```

查询页提供以下内容，具体公开范围见第7节：

- **订单概况**：订单号、客户名称、状态、下单日期、交期、节点完成进度。
- **生产进度**：节点名称、状态、登记时间、进度说明及最新进展。
- **订单明细**：面料名称、编码、颜色、数量、单位；当前不显示单价、金额。
- **质检报告**：对应订单、工厂及面料的检验结论、检验数据、问题、处置措施和备注。
- **联系方式**：展示负责业务员的姓名和联系方式。
- **语言**：中文／English 切换。

查询页优先展示允许公开的有效报告。已公开报告作废后，保留明确的作废标识；重新出具的报告与原报告关联，避免客户将旧报告当作有效结果。

## 5. 资料与单据样本

- **一张包含多个工厂、多种面料的实际订单及其生产过程**：用于核对录单字段、工厂归属、审核职责、节点和交接。
- **一份生产通知单**：用于核对打印字段、签署、价格可见范围和随单流转。
- **一份质检报告，有复检或不合格案例更好**：用于核对检验项目、填写规则、结论及整改交接。
- **面料、客户、工厂等现用资料表**：用于核对字段、单位、编码和必要信息。

## 6. 异常处理

**审核失败**：审核节点显示失败并记录原因，不切换节点；相关人员线下处理，完成后更新当前节点状态。

**质检失败**：质检节点显示失败并记录结果，不切换节点；返工在线下完成，之后更新当前节点状态。复检记录方式及多个面料的汇总规则待确认。

**报告填错**：已提交报告通过作废后重新出具处理，保留原报告及作废原因，不覆盖或删除原记录。

## 7. 业务确认范围

本节只保留需要客户确认的业务内容。系统字段、母子单关系、自动拆单、节点配置、权限实现、系统通知和操作日志不作为业务字段确认项，由产品和系统设计确定。

当前已确认的业务规则：

- 一张订单可填写多个工厂和多个面料，系统按工厂自动拆分处理。
- 审核按整张订单进行。
- 质检以面料为最小单位；扫码进入一个质检入口后选择面料，并分别形成质检单。
- 多个颜色按多个面料处理，不以批次拆分质检单。
- 审核失败、质检失败停留在当前节点，返工在线下处理，系统提供修改入口。
- 质检完成后需要执行发货操作，不自动进入发货。
- 本期不考虑部分发货，整张订单记录一个运单号。
- 生产通知单必须包含二维码。
- 每个节点记录开始时间、预计完成时间和结束时间，预计完成时间在节点开始时可选填写。

仍需客户确认的业务内容，集中见文末附录。

## 附录：业务字段确认表

说明：以下表格只列需要客户确认的业务字段和业务展示内容。请确认字段是否需要、名称是否准确、是否必填以及填写方式。订单编号、质检单编号、节点编号、创建时间、更新时间、操作人、操作日志、系统通知等系统字段不列入本附录。

### 附录 A：基础资料

#### A.1 面料

| 字段 | 是否必填 | 填写方式 / 备注 | 客户确认 |
|---|---:|---|---|
| 面料编码 | 是 | 文本 |  |
| 面料名称 | 是 | 文本 |  |
| 面料分类 | 待确认 | 选择 |  |
| 成分 | 待确认 | 文本 |  |
| 克重规格 | 待确认 | 数值或文本 |  |
| 幅宽 | 待确认 | 数值及单位 |  |
| 计量单位 | 是 | 选择 |  |
| 颜色 | 待确认 | 文本或选择 |  |
| 状态 | 是 | 启用 / 停用 |  |

#### A.2 客户、工厂、员工、供应商

| 资料 | 业务字段 | 是否必填 | 客户确认 |
|---|---|---:|---|
| 客户 | 名称、编码、联系人、联系电话、地址、客户等级 | 待确认 |  |
| 工厂 | 名称、编码、类型、负责人、联系电话、工艺能力 | 待确认 |  |
| 员工 | 工号、姓名、部门、岗位、联系电话 | 待确认 |  |
| 供应商 | 名称、编码、类型、联系人、联系电话、供应物料、评级 | 待确认 |  |

### 附录 B：订单填写字段

一张订单可以填写多个工厂和多个面料；工厂拆分及关联关系由系统处理，业务只确认以下填写内容。

| 字段 | 是否必填 | 填写方式 / 备注 | 客户确认 |
|---|---:|---|---|
| 客户 | 是 | 选择客户 |  |
| 业务员 | 是 | 选择人员 |  |
| 下单日期 | 是 | 日期 |  |
| 交货日期 | 是 | 日期 |  |
| 工厂 | 是 | 每项面料明确对应工厂 |  |
| 面料 | 是 | 可填写多个 |  |
| 颜色 | 待确认 | 多个颜色按多个面料处理 |  |
| 数量 | 是 | 数值 |  |
| 单位 | 是 | 选择 |  |
| 单价 | 待确认 | 内部字段 |  |
| 金额 | 待确认 | 可由系统计算 |  |
| 生产要求 | 待确认 | 多行文本 |  |
| 备注 | 否 | 多行文本 |  |

### 附录 C：生产通知单

生产通知单必须包含二维码。二维码扫码后打开对应订单及当前可执行操作。

| 字段 | 是否显示 | 是否必填 | 客户确认 |
|---|---:|---:|---|
| 公司名称 | 是 | 是 |  |
| 生产通知单标题 | 是 | 是 |  |
| 订单二维码 | 是 | 是 |  |
| 订单号 | 是 | 是 |  |
| 制单日期 | 是 | 是 |  |
| 客户名称 | 是 | 是 |  |
| 客户联系人及电话 | 待确认 | 待确认 |  |
| 交货日期 | 是 | 是 |  |
| 业务员 | 待确认 | 待确认 |  |
| 工厂 | 是 | 是 |  |
| 面料、颜色、数量、单位 | 是 | 是 |  |
| 单价和金额 | 否 | — | 默认不显示 |
| 生产要求 | 待确认 | 待确认 |  |
| 签字区域 | 待确认 | 待确认 |  |
| 打印时间 | 待确认 | 待确认 |  |

### 附录 D：生产中登记字段

| 字段 | 是否必填 | 填写方式 / 备注 | 客户确认 |
|---|---:|---|---|
| 生产进展 | 是 | 多行文本 |  |
| 进度状态 | 是 | 进行中 / 已完成 |  |
| 异常说明 | 否 | 多行文本 |  |
| 预计完成时间 | 否 | 日期时间 |  |
| 附件或现场照片 | 待确认 | 图片 / 文件 |  |

### 附录 E：质检单字段

质检扫码后先进入一个入口，再选择面料；每个选中的面料分别形成质检单。面料是最小质检单位，多个颜色按多个面料处理。

| 字段 | 是否必填 | 填写方式 / 备注 | 客户确认 |
|---|---:|---|---|
| 面料 | 是 | 扫码后选择 |  |
| 检验日期 | 是 | 日期 |  |
| 质检员 | 是 | 当前质检人员 |  |
| 抽检数量 | 待确认 | 数值及单位 |  |
| 实测克重 | 待确认 | 数值及单位 |  |
| 实测幅宽 | 待确认 | 数值及单位 |  |
| 缩水率 | 待确认 | 数值 |  |
| 色差等级 | 待确认 | 选择或文本 |  |
| 外观情况 | 待确认 | 文本或选择 |  |
| 检验结论 | 是 | 合格 / 待复检 / 不合格 |  |
| 质量问题 | 失败时必填 | 多行文本 |  |
| 处置措施 | 失败时必填 | 多行文本 |  |
| 现场照片 | 待确认 | 图片 |  |
| 批次标识 | 否 | 可选追溯信息，不用于拆分质检单 |  |
| 备注 | 否 | 多行文本 |  |

### 附录 F：发货记录

本期不考虑部分发货，整张订单记录一个运单号。

| 字段 | 是否必填 | 填写方式 / 备注 | 客户确认 |
|---|---:|---|---|
| 运单号 | 是 | 文本 |  |
| 发货日期 | 待确认 | 日期 |  |
| 发货备注 | 否 | 多行文本 |  |

### 附录 G：客户查询页展示内容

| 内容 | 是否公开 | 客户确认 |
|---|---:|---|
| 订单号 | 待确认 |  |
| 客户名称 | 待确认 |  |
| 下单日期 | 待确认 |  |
| 交货日期 | 待确认 |  |
| 工厂 | 待确认 |  |
| 面料、颜色、数量、单位 | 待确认 |  |
| 节点名称和状态 | 待确认 | 是否展示失败状态 |
| 节点开始、预计完成、结束时间 | 待确认 |  |
| 生产进度说明 | 待确认 |  |
| 质检结论和检验数据 | 待确认 |  |
| 质量问题和处置措施 | 待确认 |  |
| 现场照片或附件 | 待确认 |  |
| 业务员姓名和联系方式 | 待确认 |  |
| 中文 / English | 待确认 |  |
