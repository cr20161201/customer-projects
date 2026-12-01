# easemotion 一期前台

本地入口：../index.html。无需服务器。

页面：品牌首页、商品列表、款式详情及尺码配量、购物袋、结算、订单提交结果、企业账户、订单详情、付款凭证、对账单导出、企业资料。

确认规则：桌面适配，不制作移动端。单款独立阶梯价格，颜色起订量30。详情页完成配量再加入购物袋。同款重复加入累计数量，按当前阶梯重算。无跨款优惠。一期不含定制或AI试穿。

素材：当前客户项目中12组款式图片，原文件不移动；压缩副本位于assets。未新增其他颜色或伪造对应图片。业务配置样例记录于catalog.js。

能力：浏览、搜索、筛选、配量、金额校验、购物袋、创建本地订单、重复订购、企业资料本地保存、对账单CSV导出。订单不提交真实业务服务；付款无真实交易；凭证只保存文件名与流水号，本版不上传文件内容。页面刷新后使用当前浏览器本地存储恢复，file协议下跨浏览器行为可能不同。

视觉：以客户Alo截图为准，2560宽截图中列表主体约1580，4列、2:3图片、51列间距；顶部横向筛选。详情最大1680，左右图库和订购区。主色白黑、辅助逸动蓝，保留素材整体比例。

更新：长袖运动套装位于首页精选和全部款式首位；由原14与原1组素材合并展示鸢尾紫及酒红。色卡切换图库，多色配量不丢失，购物袋与订单对应图片。详情页下滑后显示顶部订购条。

## Billing update
8 preset orders, 6 bills, 3 styles in bag. Unified order stages: awaiting payment -> awaiting confirmation -> preparing -> shipped -> completed. Credit qualification automatically advances payment stage, with history retained. Single orders create an individual bill immediately. Confirmed credit orders enter payables. Billing overview includes all outstanding items, manual creation of bills from eligible unbilled whole orders, and bill records. Order settlement view includes all eligible orders, including settled records. Bill states: awaiting payment, under review, settled, void. Receipt submission is full-bill only, local metadata storage; no online transaction, partial settlement, deadlines or overdue logic. Scheduled bills and review results are preset; no backend scheduler/reviewer exists. tools/reset.html restores fixtures and switches settlement mode for new orders.

## Settlement revision
Single settlement orders pay directly against the order; no automatic bill is created. Full receipt upload marks payment under review while the order remains awaiting payment. Eligible unpaid orders can switch to periodic settlement, automatically advance to awaiting confirmation, and enter payables only after confirmation. Periodic bills alone appear in unbilled/bill views; the order settlement view includes both methods. Shipping is settled separately from merchandise. Payment verification remains an external operation represented by preset settled records. No customer-side verification control is provided.

## Backend update · 2026-11-16

- Implemented grouped navigation: overview, catalog/customers, orders/fulfillment, finance, system.
- Added product creation with base information, color images, quantity tiers, bilingual content; tab changes preserve entered values. New products persist locally and load into the storefront.
- Added local staff accounts, five preset roles, enabled status, role-based navigation and mutation restrictions, and named operation logs.
- Split production, shipping, export history, receivables and bills into distinct navigation entries; retained Excel exports.
- Verified all 13 routes, product tab retention, finance role visibility, 1280px page width, and local references.
- Scope: local browser state and role simulation only; server authentication and server-side authorization remain outside this HTML version.

## Catalog and storefront management · 2026-11-17

- Replaced new/edit product dialogs with one full-page editor: basic information, color images, sizes/MOQ, wholesale tiers, bilingual content. Added image previews, ordering/removal, a size chart table, inline validation, save, preview and publish actions.
- Incomplete products can be saved off-sale. Published products validate before saving; off-sale products are excluded from storefront lists and recommendations.
- Added category CRUD with bilingual names, ordering, enable/disable and product counts. Category renames update product assignments and linked navigation/home destinations.
- Added separately ordered header navigation. Product list pills read enabled categories; disabled categories hide their linked navigation.
- Added fixed-layout homepage management: two Banner images, bilingual headings/copy/buttons, category destinations, service benefits, two ordered recommendation groups and brand content. Preview supports unsaved content.
- Frontend uses stored product colors, tiers, bilingual details, available sizes and size charts. New products survive reload.
- Verified all new routes, incomplete save/publish validation, complete product publishing and reload, homepage form persistence, category disabling, navigation/home/detail linkage, bilingual home switching, 1280px editor width and rendered editor/home-manager screenshots. Test content was restored after checks. Local reference validation: 78 references passed.
- Data remains in local browser storage; this version does not provide a server CMS or authentication.

## Editing workspace layout · 2026-11-17

- Product editor now uses four tabs (product information, colors/images, ordering rules, bilingual details), top save/preview/publish actions and a live product summary. Fields remain in the form across tab switches. Color selection shows one gallery at a time; detail language switching preserves both languages. Publish errors select the relevant tab.
- Homepage editor now shows one configuration block on the left and an iframe preview using the actual storefront markup on the right. Changes update unsaved preview content, preview language is selectable, and the matching section scrolls into view. Save and full-page preview remain available.
- Verified tab retention, summary updates, color gallery selection, English detail fields, unsaved home preview updates, actual preview rendering, 1280px non-overlap/no horizontal overflow, 1440px rendered screenshots and 80 local references.

## International wholesale · 2026-11-17

- Fixed USD pricing throughout storefront and operations, with newly authored wholesale tiers (e.g. EM26-014: USD 26 / 24 / 22). Local order and bill amounts migrate once and reconcile to line quantities; no currency selector or FX service.
- Customer records prioritize email and country, support international phone/WhatsApp and structured shipping address plus company address. Checkout captures international fields in order snapshots.
- Added USD bank settings consumed by frontend order and bill payment views. Actual account number/SWIFT are unprovided and shown as awaiting confirmation.
- International shipping choices read saved settings, including courier, forwarder, pickup and custom carrier. No rate calculation/tracking API.
- Finance menu consolidated into settlement workspace with orders, bills and receipt verification. Manual bills validate same-customer eligibility.
- Excel rows include currency, unit price, contact email and international address fields.
- Verified USD product/order amounts, bill reconciliation, payment settings display, customer email fields, checkout address fields, three finance tabs, export row content and local references.

## Order workflow and staff permissions · 2026-11-17

- Consolidated navigation into dashboard, catalog, customers/orders, storefront content, settlement and system. Removed standalone production/shipping/export-history menu entries.
- Orders support shipment registration and editing (carrier, tracking/reference, actual ship date); registration changes preparing orders to shipped, edits preserve completed status and store an audit history. Frontend progress/detail reads actual carrier, reference and date.
- Production export history moved to a searchable, date-filtered, paginated modal; detail returns to the preserved filters. Shipping file exports are no longer exposed.
- Staff accounts and roles use separate tabs; accounts include login email, role, status. Removed viewer role/sample. Four initial roles: administrator, catalog operator, order coordinator, finance. Role permissions are grouped by concrete business actions; protected administrator role cannot be edited.
- Checked menu visibility and hidden export operations for finance, coordinator shipment controls, end-to-end registration/frontend display (test order restored), four accounts/four roles, history modal and 85 local references.
- Authentication/authorization remain local HTML interaction behavior, not server security.

## Data overview · 2026-11-17

- Replaced task dashboard with one shared analytics page: 7/30-day and custom date ranges, visits, unique visitors, confirmed order amount/count, metric-switching trend and top 10 ordered styles.
- USD order metrics and ranking use confirmed orders and exclude freight; receipts remain distinct. Traffic uses clearly disclosed preset aggregates, not actual collection.
- Added independent analytics permission to role editor. Default administrator only; granted roles see the same sitewide report without gaining order or finance operations. Unauthorized routes redirect to permitted role landing; finance defaults to receipt verification.
- Verified four metrics/chart/ranking, temporary finance grant and access (restored after test), denied finance navigation, custom empty date range, and 1280px page width. Local reference check: 86 passed.

## Phase-one demo closure · 2026-11-17 (current acceptance)

- Historical order lines now retain USD unit price and product snapshot; new frontend orders bind to C001 and capture international delivery details. Catalog edits no longer change historical order details. Existing fixture snapshots initialize from current reconciled totals.
- Local receipt submissions preserve image/PDF content, reference and MIME; finance can preview uploaded files. Storage failures retain the previous payment state. Receipt-return reasons are shown to customers.
- Content/navigation mutations check content permission independently of catalog maintenance. Order modal mutation buttons respect action permissions.
- International order details show complete shipping address and email. Checkout/profile prioritize mandatory email and optional international phone. New product tiers default to USD 26/24/22; fixture publication dates supplied without adding management scope.
- Production exports use captured USD line prices; order and statement CSV files include currency identifiers. CSV values are quoted.
- Browser validation: per-order checkout -> local PDF -> finance preview/verification -> confirmation -> shipment; periodic checkout -> confirmation -> same-customer manual bill -> image receipt -> verification and order settlement; content-only role saves homepage without catalog permission; historical detail unchanged after price mutation; English checkout and optional phone. Test orders/bills/cart/profile and temporary role changes restored.
- Deferred intentionally: real identity/authentication, server file storage, multi-user synchronization, traffic collection, scheduled billing, large-volume query features. These do not block the local walkthrough.

## Phase two customization · 2026-11-17

- Added standalone desktop customization workspace: material menu and fixed-position pattern menu, garment illustration, multiple schemes and per-size quantities. Material colors are constrained to that material's cards; no free color picker or AI try-on.
- Save design does not require quantity. Saved designs retain configuration without ordering quantities; resume/duplicate/delete supported. Per-scheme MOQ and same-style aggregate tier pricing apply; different named schemes create separate cart lines and preserve design snapshots in orders.
- Product editor includes customization enablement, model URL, allowed materials/patterns (empty means all enabled), fixed front/back positions. Product management includes a lightweight material/color-card and pattern library. No independent template module.
- Orders display design configuration; production export includes design ID, name and configuration. Model URL is stored only; illustration is used instead of a real 3D renderer.
- Validated two-scheme save/cart, saved design entry, editor configuration tab, syntax and 90 references. Temporary walkthrough designs/cart lines removed.

## Homepage selection groups · 2026-11-17

- First recommendation group contains four ready-to-wear styles only; second contains four custom-enabled styles (EM26-014, EM26-010, EM26-012, EM26-017), with customization badges and existing detail/start-design entry.
- Homepage configuration filters selection options by customization eligibility and labels the groups separately. Existing full-image Banner positions remain unchanged.
- Verified both four-card groups (0 and 4 customization badges), enabled product count, filtered admin selectors and group navigation labels.

## 2026-11-17 · 独立素材管理与件数库存

- 商品分组新增面料管理、图案管理；商品编辑只管理启用定制、模型地址、关联范围及固定位置。
- 面料独立新增、编辑、搜索、状态筛选、分页；色卡使用结构化表单，管理颜色名称、色值与可制作件数。图案支持本地 PNG/JPG/WebP 图片及文字标识。
- 面料与图案列表先勾选，再出现批量启用、停用操作；全选仅当前页。商品批量推荐同样从商品列表勾选，弹窗仅填写调整参数。
- 商品运营权限覆盖两个素材页，新建/编辑角色保持此映射。
- 库存默认不限量；成品按颜色/尺码维护可售件数，定制款按尺码维护可接单数量，面料按色卡维护可制作件数。不计算米数或耗料。
- 跨款式、跨方案共享面料色卡件数；加入购物车与提交订单校验，提交订单占用并记录占用项，已取消状态释放一次。保存设计与购物车不占用库存。
- 保存设计保留素材快照；停用素材、取消商品关联后，原设计仍可查看，重新下单须校验当前可用范围；已下单设计保留快照。
- 保持本地 HTML/localStorage 范围，不包含真实多人并发库存锁或服务端事务。现有订单流程不新增取消入口，释放逻辑跟随已取消状态保存。
- 验证：94 个本地引用通过；1280 宽面料列表、库存页人工检查；跨款面料 45 件超过剩余 40 件被拦截；款式规格 11 超过 10 被拦截；不限量允许；50 件库存下单 30 后剩余 20，取消后恢复 50，重复保存不重复释放；商品当前页勾选五款后才出现批量推荐按钮。测试业务数据已恢复。

## 三层渠道版本 · 2026-11-22（当前入口）
旧版备份提交139be21。现入口为供应商 supplier.html、中间商 intermediary.html、采购商 index.html。新数据独立存储，完整需求核对、验证和媒体限制见 [v2-plan-and-acceptance.md](v2-plan-and-acceptance.md)。不包含工作台、库存或开放供应商平台。
