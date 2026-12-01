# easemotion 渠道电商 Demo

旧版本 Git 备份：`139be21`。当前版本为供应商、中间商、采购商三端 Demo。

## 打开
在仓库目录执行 `python3 -m http.server 8765`，访问：
- 采购商：http://localhost:8765/yidong-ecommerce/index.html
- 供应商：http://localhost:8765/yidong-ecommerce/supplier.html
- 中间商：http://localhost:8765/yidong-ecommerce/intermediary.html

也可双击 `index.html`；为了跨页面共享本地数据，建议使用本地 HTTP 服务。

演示路径：采购商下单付款 → 中间商确认销售订单 → 供应商采购订单接单、生产、发货 → 采购商确认收货。凭证支付需中间商审核通过；PayPal是模拟支付。

成品试衣视频：EM26-042；定制试衣视频：EM26-014。其他款式保留入口并提示暂无预制视频。

定制为可旋转的立体示意，非真实3D服装模型。试衣使用现有照片生成的6秒图片动效，不调用摄像头、AI或真实支付。

详细范围、验证与剩余限制见 `docs/v2-plan-and-acceptance.md`。

## 目录
- `index.html`、`supplier.html`、`intermediary.html`：三个实际入口
- `js/`：业务脚本
- `css/`：样式
- `assets/`：图片、纹理和视频
- `vendor/`：第三方依赖
- `tools/`：检查脚本和数据恢复工具（`reset.html`）
- `docs/`：方案、验收和截图
