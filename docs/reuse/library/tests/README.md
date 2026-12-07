# 本地验证

运行样例服务后：

```sh
node --test docs/reuse/library/tests/model.test.mjs
PLAYWRIGHT_MODULE=/本机已安装的/playwright node docs/reuse/library/tests/browser.cjs
```

浏览器脚本用独立无持久化Context，不读写用户原有浏览器数据。不调用供应商接口。可用`LIBRARY_URL`覆盖地址、`BROWSER_CHANNEL`覆盖Chrome channel。Playwright路径来自调用环境，不是组件依赖；本轮使用本机已有安装，没有新增全局依赖。

结果写入`evidence/browser-results.json`，组件与视口截图同目录。纯模型验证关注数值边界、保留数量、选择隔离和资料ID；浏览器验证真实点击、取消、Esc、保存失败重试、主题和布局。来源项目截图只用于参考，不是重新业务验收。

验证独立复制运行：

```sh
PLAYWRIGHT_MODULE=/本机已安装的/playwright node docs/reuse/library/tests/portable.cjs
```

该脚本创建自己的临时目录和HTTP服务，复制必要文件后验证挂载与交互，完成后清理其临时目录。
