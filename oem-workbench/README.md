# 奥拼工作台

静态演示可以继续用左下角的「当前员工」切换身份。演示版默认由林总管理授权。管理员可在「员工角色」中指定其他管理员。报价权限按业务角色勾选。

## 账号登录模式

需要 Node.js 24 和 pnpm。进入本目录执行 `pnpm install --frozen-lockfile`。在服务进程环境中配置以下变量。

| 变量 | 用途 |
|---|---|
| `BETTER_AUTH_URL` | 浏览器访问的源，例如 `http://127.0.0.1:8768`，正式环境使用 HTTPS |
| `BETTER_AUTH_SECRET` | 随机生成的服务端密钥，至少 32 个字符 |
| `WORKBENCH_DB` | 位于网站目录之外的 SQLite 文件绝对路径，父目录需已存在 |
| `PORT` | 可选的内部监听端口，默认使用上述 URL 的端口 |
| `WORKBENCH_HOST` | 可选的监听地址，默认 `127.0.0.1` |

使用以下命令配置账号。每条命令从标准输入读取一个至少 12 个字符的密码。通过安全的方式传入密码，避免把它写进命令行参数或 shell 历史。示例邮箱为占位值。

```sh
node auth-server.mjs add-account owner@example.com 林总 owner 老板
node auth-server.mjs add-account designer@example.com 小钟 member 设计师
node auth-server.mjs add-account admin@example.com 示例管理员 admin
node auth-server.mjs
```

先创建 Owner。每个账号可在命令末尾填写多个业务角色。Owner 和 Admin 可以在页面中管理报价授权。账号开通和业务角色分配目前由上面的命令完成。网站不开放自助注册。登录模式通过退出后重新登录切换员工。

Better Auth 管理账号、会话和组织成员。报价权限配置保存在 SQLite 中。报价、草稿、订单和附件仍属于各浏览器的本地工作数据。上线共享报价前，需要把业务数据迁到服务端，并在对应的读写接口校验报价权限。
