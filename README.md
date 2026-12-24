# Jianli · 简历工作台

[**在线制作简历 ↗**](https://jianli.busyrat.cv/)　·　[自己部署](#自己部署)　·　[让 ChatGPT 帮你部署](#让-chatgpt-帮你部署)　·　[使用与开发手册](docs/guide.md)

用浏览器写中文简历，边改边看 A4 分页。选一套模板开始，针对不同岗位复制和调整内容，最后导出无水印 PDF。游客也可以直接编辑。

[![简历工作台首页，展示简历示例、配色和模板入口](docs/home.png)](https://jianli.busyrat.cv/)

## 第一次使用

1. 打开[在线版](https://jianli.busyrat.cv/)，点击「免费制作简历」，或从 32 套模板里选一个起点。
2. 填写经历，在预览中点击对应段落即可定位编辑。想试别的版式时，先用当前内容预览，再决定是否应用。
3. 点击「导出 PDF」。在 Chrome 打印窗口选择「另存为 PDF」、A4、100% 缩放、无边距，关闭页眉页脚。
4. 留一份可编辑的 JSON。投递新岗位时复制原简历，保留之前的版本。

> **换电脑、清理浏览器或更换域名前，先导出备份。** 游客草稿保存在当前浏览器。即使部署的是同一份代码，换网址后也需要重新导入。PDF 适合投递，JSON 适合继续编辑。

## 自己部署

| 目标 | 方式 | 数据保存在哪里 |
| --- | --- | --- |
| 有自己的网址，无需维护服务器 | [Netlify 一键部署](https://app.netlify.com/start/deploy?repository=https://github.com/busyrat/jianli) | 使用者自己的浏览器 |
| 只在自己电脑上用 | [本地启动](#本地启动) | 当前浏览器，可导出文件 |
| 已有静态网站空间 | [上传静态文件](#上传静态文件) | 当前浏览器 |
| 开放注册、云备份和限时分享 | [Cloudflare 部署指南](docs/cloudflare.md) | 草稿在浏览器，账号在 D1，上传的备份和分享在 R2 |

### Netlify 一键部署

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/busyrat/jianli)

点击按钮，按提示登录 Netlify、连接 GitHub，确认仓库和站点名称后开始部署。构建成功后打开分配的站点地址，用虚构内容新建简历，刷新后检查草稿是否保留，再试一次 PDF 导出。

[netlify.toml](netlify.toml) 已配置 Node.js 22、构建命令和发布目录。**按钮部署的是个人静态版**，可编辑、预览、导出 PDF 和下载备份。它不提供账号、云同步、在线分享或管理后台。站点地址可能公开，切勿把真实简历、照片或备份放进仓库或发布目录。

### 本地启动

准备 Git、Node.js 22 和 pnpm 10。没有 pnpm 时先运行 `npm install -g pnpm@10.10.0`。

```sh
git clone https://github.com/busyrat/jianli.git
cd jianli
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

打开 [http://127.0.0.1:4178](http://127.0.0.1:4178/)。下次使用只需在项目目录运行 `pnpm start`。修改代码后需要重新构建并重启服务。

### 上传静态文件

完成上面的依赖安装后，在项目根目录新建 `.env.local`，已有文件则追加以下一行。

```dotenv
NEXT_PUBLIC_STATIC_ONLY=1
```

执行 `pnpm build`，仅上传 `out/` 里的内容到网站根目录。使用 HTTPS，确保 `/index.html`、`/_next/` 和 `/assets/` 可以访问。若出现白屏，先检查是否把整个目录误传到了 `/out/` 子路径。切回云端版前移除该变量并重新构建。

## 让 ChatGPT 帮你部署

**把下面这段话复制发给 ChatGPT 即可。** 如果使用的工具无法直接操作电脑，可以让它逐步指导你。

```text
请帮我部署这个中文简历工作台 https://github.com/busyrat/jianli
先阅读最新 README 和 netlify.toml，问我想在本机运行、部署个人静态站，还是搭建多人账号版。
如果我只想自己写简历，优先带我用 Netlify 部署静态版。每一步告诉我点哪里、填什么、怎样判断成功。
如果我需要多人版，请先读 docs/cloudflare.md，列出需要的资源和可能费用，使用我自己的域名和资源。
不要让我把密码、令牌或真实简历发到聊天里。涉及付费、覆盖现有站点或修改 DNS 时先问我。
完成后用虚构简历验证新建、刷新保存、跨页预览和 PDF 导出，并告诉我如何备份与更新。
```

## 继续阅读

- [简历管理、历史恢复、局域网使用和回归测试](docs/guide.md)
- [Cloudflare 多人版配置、权限与上线检查](docs/cloudflare.md)
- [反馈问题](https://github.com/busyrat/jianli/issues) 时请附浏览器版本、模板名称和复现步骤。涉及分页时，用虚构内容截图并注明打印参数。
