# Visagno Official Website (`visagno.com`)

纯静态、零构建依赖的 **Visagno** 独立开源工具工作室官网，专为 **Cloudflare Pages** 优化设计。

## 页面路由

- `/` — 工作室首页（阿尔卑斯山峰主视觉、PageRecall 交互式模拟搜索体验、作品矩阵筛选、Visagno 命名由来、工程四原则）
- `/pagerecall/` — **PageRecall v1.1** 产品专属页（中/英/罗三语标题、四大能力、权限透明表、FAQ）
- `/pagerecall/privacy/` — **Chrome Web Store 审核专用公开隐私政策页**（`https://visagno.com/pagerecall/privacy/`）
- `/support/` — 开源支持与社区共建页（预留 Ko-fi / GitHub Sponsors / 爱发电 `#TODO` 位置）
- `/404.html` — Cloudflare Pages 自动识别的 404 页面

## 2 步关联 Cloudflare Pages 上线

### 第 1 步：推送代码到 GitHub
解压本目录后，双击运行 `deploy-visagno.bat`，或在终端执行：

```bash
git init
git add .
git commit -m "feat: launch visagno.com official website"
git branch -M main
git remote add origin https://github.com/loemkie/visagno-site.git
git push -u origin main
```

### 第 2 步：在 Cloudflare Pages 绑定仓库与域名
1. 打开 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 左侧 **Workers & Pages** → **Create** → 切到 **Pages** 标签 → **Connect to Git**。
2. 选择 `loemkie/visagno-site` 仓库，生产分支选 `main`；**Framework preset** 选 `None`，**Build command** 留空，**Build output directory** 留空（或填 `/`），点 **Save and Deploy**（约 30 秒完成）。
3. 部署完成后进入该项目的 **Custom domains** → **Set up a custom domain**：
   - 添加 `visagno.com`
   - 再添加 `www.visagno.com`（可选）
   - 因为 DNS 已在 Cloudflare 托管，系统会自动创建 DNS 记录并签发 HTTPS 证书。

## 上线后待替换的 `#TODO` 占位符

等 Chrome 商店过审或开通赞赏渠道后，全局搜索 `#TODO` 替换为真实链接，再 `git push` 即可在 30 秒内自动热更新：
- PageRecall Chrome Web Store 上架链接（`index.html`、`pagerecall/index.html`）
- Ko-fi / GitHub Sponsors / 爱发电主页链接（`support/index.html`）

联系邮箱：`loemkie@163.com`
