# Cloudflare 多人版

[返回首页](../README.md) · [Workers 文档](https://developers.cloudflare.com/workers/)

先部署普通用户站，再按需配置独立管理员站。多人版需要自己的 Cloudflare 账号、已接入的域名、D1 和 R2。开通前查看各项服务的用量限制及计费。仓库中的域名属于示例站，**请先替换，避免向原站发送登录或分享请求**。

## 1. 创建资源

在仓库根目录安装依赖，确认没有设置 `NEXT_PUBLIC_STATIC_ONLY`。以下命令假设使用新建的数据库和存储桶，名字可自行替换。

```sh
pnpm install --frozen-lockfile
pnpm dlx wrangler@4.47.0 login
pnpm dlx wrangler@4.47.0 whoami
pnpm dlx wrangler@4.47.0 d1 create resume-studio-users
pnpm dlx wrangler@4.47.0 r2 bucket create resume-studio-users
```

修改 [cloud/www.jsonc](../cloud/www.jsonc)。把 Worker 名改为自己的名称，填入上一步返回的 D1 ID，核对数据库和存储桶名称。保留绑定名 `DB`、`FILES` 和 `ASSETS`。把 routes 中的域名换成自己的完整主机名，如 `cv.example.com`，不含协议和路径。保持存储桶私有。

## 2. 配置入口

- 在 [session.ts](../src/services/session.ts) 将 home 改为自己的 HTTPS 地址，如 `https://cv.example.com`，末尾不要加斜杠。将 publicApp 的来源列表改为仅包含自己的来源，包含所有实际开放的别名。只用自定义域时可将配置中的 workers_dev 设为 false。
- 在 [Login.tsx](../src/features/Login.tsx) 替换管理员入口。没有管理站时删除该链接。核对 [share.ts](../src/services/share.ts) 中的独立工作台和分享地址。
- 用 `git grep -nE 'busyrat[.]cv|jianli[.]workers[.]dev' -- src cloud wrangler.jsonc` 检查残留引用。每次修改前端地址后重新构建。

## 3. 初始化并发布

```sh
pnpm dlx wrangler@4.47.0 d1 execute resume-studio-users --remote --config cloud/www.jsonc --file cloud/users.sql
pnpm dlx wrangler@4.47.0 d1 execute resume-studio-users --remote --config cloud/www.jsonc --file cloud/permissions.sql
pnpm build
pnpm dlx wrangler@4.47.0 deploy --config cloud/www.jsonc --dry-run
pnpm dlx wrangler@4.47.0 deploy --config cloud/www.jsonc --keep-vars
```

用无痕窗口访问主站。未登录时 `/api/session` 应返回空对象。用测试账号注册登录，上传加密备份，恢复为副本，再创建并撤销测试分享。普通账号需要主动上传备份。管理员个人工作台的自动同步是独立功能。

## 4. 可选的管理后台

[私有 Worker](../cloud/worker.mjs) 依赖 Cloudflare Access 和服务端身份校验。管理员配置需要手动完成。

1. 在 [wrangler.jsonc](../wrangler.jsonc) 设置独立 Worker 名、独立管理域名、同一 D1 和两个独立私有 R2 桶，绑定为 VAULT 和 SHARES。只用自定义域时关闭 workers_dev。
2. 在 [worker.mjs](../cloud/worker.mjs) 和 [Workspace.tsx](../src/features/Workspace.tsx) 同步替换管理域名。在 Cloudflare Access 中保护整个管理域名，仅允许管理员邮箱登录，普通用户主站保持独立。
3. 重新构建后使用 `pnpm dlx wrangler@4.47.0 deploy --config wrangler.jsonc --keep-vars` 发布。通过 Worker 设置配置 ISSUER（Access 签发者完整 HTTPS 地址）、AUDIENCE（应用 AUD）和 OWNER（允许的邮箱）。未配置时服务端会拒绝访问。
4. 若启用个人云同步，另设 OWNER_IMPORT_KEY，值为随机 32 字节的 Base64 编码。妥善备份密钥。全新存储桶没有原站私有原稿，首次使用可先本地创建简历后刷新。管理统计和权限开关不依赖原稿。
5. 验证匿名用户不能读取后台，管理员能查看注册人数。用测试账号检查关闭分享权限后无法新建分享。已有链接需单独撤销。

## 5. 原仓库自动发布

仅 `busyrat/jianli` 的 main 分支在推送或手动运行后发布。PR 和其他仓库仅执行检查与预演。发布前校验 main 最新提交，避免重新发布旧版本。

在 GitHub Actions 仓库密钥中配置 `CLOUDFLARE_API_TOKEN` 和 `CLOUDFLARE_ACCOUNT_ID`。默认从 www Worker 的 DB 绑定读取数据库 ID，也可以设置 `CLOUDFLARE_D1_DATABASE_ID`。占位符仅在 CI 临时工作区替换。发布沿用现有变量，依次更新六个 Worker，不执行数据库迁移。不要提交真实令牌、密钥、数据库导出或个人简历。
