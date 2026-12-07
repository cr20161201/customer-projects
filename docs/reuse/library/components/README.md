# 独立组件与页面骨架

Vue 3、原生 HTML 控件，无 Arco、业务仓库、客户图片或后端依赖。适合新 Demo／开发原型的起点，不是完整生产设计系统。直接打开 HTML 不能加载 ES 模块，需本地 HTTP 服务。

## 打开与移植

在仓库根目录运行 `node docs/reuse/library/server.mjs`，打开 `http://127.0.0.1:8870/docs/reuse/library/`，选择“组件样例”或“页面骨架”。结束时停止该服务。

Vue 项目复制整个 `components/`，按需引入组件及 `components.css`，从 `tokens.css` 选择颜色配方。不复制 `vendor/` 到已有 Vue 工程，沿用工程自己的 Vue 3。无构建样例使用 import map 指向本地 `vendor/vue.esm-browser.prod.js`；本库保留其 MIT 许可证，不依赖 CDN。

```js
import { FilterBar, QuantityMatrix } from './components/index.js';
import './components/components.css';
// 父容器 class="ref-ui" data-reference-theme="catalog-mono"
// 可选 data-density="compact" 或 "touch"
```

`model.mjs` 为纯业务辅助函数；`sizes.mjs` 从奥拼尺码解析逻辑提取，去除了客户预设；组件重组为中性实现。取消／确认草稿与未保存保护参考代客选品，按钮、图片卡与保存状态参考奥拼。来源与差异见上级 `components.md`、`sources.json`。

独立起点也可查看 [standalone.html](../examples/standalone.html)。本轮已复制组件、vendor、tokens和examples到临时目录，用独立HTTP服务验证，未加载任何原项目文件。

## API

| 组件 | 输入 | 输出／接入责任 |
| --- | --- | --- |
| ActionGroup | `primary`文字、`secondary:[{id,label,disabled?,danger?}]`、`loading`、`disabled` | `primary`、`secondary(id)`事件；保存服务由调用方实现，等待真实成功后提示；loading时禁用动作 |
| FilterBar | `modelValue:{search,status}`、`statuses:string[]`、`disabled` | 编辑只改变内部草稿，查询或Enter才发`update:modelValue`和`apply`；清空立即应用并发`clear` |
| ImageCard | `title,code,src,meta,amount,selected,disabled,fit` | `select`事件；金额传格式化字符串；缺图和加载失败有占位，长标题title提示，选择状态使用aria-pressed |
| QuantityMatrix | `modelValue:{sizes:string[],colors:[{id,name,values:{[size]:number|null}}]}`、`disabled` | 不修改传入对象，发新`update:modelValue`；ID标识颜色，改名不改ID；格值非负安全整数或null；越界提示并恢复原值 |
| AssetPicker | 自由文字`modelValue`、`assets:[{id,name,code,category,active?}]`、`category`、`allowCreate`、`disabled` | 输入只更新文字；选档案发`select(snapshot)`；新增只发`create({name,category})`请求。父级负责鉴权、校验重复、保存成功后回填。停用项不进入候选；同名按编码区分 |
| TagPicker | `modelValue:string[]`、`options:[{id,label}]`、`disabled` | 打开后独立草稿；确定才发`update:modelValue`，过滤无效ID；Esc、遮罩、关闭、取消不提交；清空作用于草稿 |
| UnsavedGuard | `dirty`布尔 | 通过ref调用`await confirmLeave()`；未修改直接true，明确放弃true，继续编辑／Esc／遮罩false。调用方收到true再执行路由与清理 |
| BaseDialog | `open`、`title`；默认slot、footer slot | `close`事件；原生dialog提供焦点约束，关闭后恢复触发焦点；调用方处理关闭语义 |

## 参数与边界

- 颜色：`--ref-canvas/surface/ink/muted/border/action/danger`。不要为每个页面追加全局覆盖。
- 间距：4／8／12／16／24px；圆角默认8px，控件4px。通过局部CSS变量覆盖。
- 字体：系统字体，默认14px／1.6；紧凑13px。没有共享客户字体文件。
- 控件密度：常规36px、紧凑32px、触控48px。实际大屏如需54px可设置`--ref-control-height:54px`，不要等比套桌面小按钮。
- 数量矩阵：颜色ID稳定；应用新尺码只保留仍存在的格。缩减尺码会删除对应数量，正式工程可加二次确认／撤销；目前样例文案明确说明这一行为。空和零语义分别保留。
- 数据必须为可JSON序列化的普通业务数据；不传函数、File或循环对象。金额与数量合计无隐含转换。
- ImageCard 的示意服装为本库中性SVG，不是客户商品。客户图片应由目标项目自行提供。
- 原生dialog需要现代浏览器；本轮Chrome实测。触屏键盘、读屏器和其他浏览器尚未全面验收。
- 未提供真实上传服务、服务端权限、远程联想、分页请求、并发版本或库存计算。这些由项目业务层定义。

## 页面骨架

“页面骨架”页提供列表、对象详情、双栏编辑三个中性示例，复用相同组件与变量，分别对应M01/M03等结构参考。它们不是完整业务页面；编辑骨架的只读字段用于布局预览，完整可编辑行为在组件页验证。新页面应保留业务状态与接口层，替换示例数据及字段后复验。

## 验证

- 纯逻辑：`node --test docs/reuse/library/tests/model.test.mjs`。
- 浏览器回归：见 `tests/README.md`；脚本通过环境指定本机 Playwright，不把其他项目依赖写进组件。
- 截图、浏览器与范围见上级 `verification.md`。本轮验证是组件本地样例，不等于原项目或未来客户工程验收。
