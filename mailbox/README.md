# 访客收件箱

GitHub Pages 只托管表单。生产环境使用 GitHub Actions 仓库变量 `PUBLIC_LETTER_ENDPOINT`，指向 Worker 的 `/api/letters/`。没有这个变量时不显示表单。不要把签名密钥放在前端、GitHub 公开变量或仓库里。

## 查看和处理留言

在 Windows 上双击「打开收件箱.cmd」。需要带 Tk 的 Python 3、Node.js 和已登录的 Wrangler。首次使用可在本目录运行 `npx --yes wrangler@4.176.0 login`，启动器之后使用本地 npm 缓存。

每页显示 200 封，可按本页昵称、正文或当日编号搜索。已读、收藏和归档标记保存在本机 `%LOCALAPPDATA%\WanglesInbox\flags.db`，不写入信件正文。禁言和解除禁言会在确认后修改线上 D1，当日编号仅在北京时间当天有效。管理程序不启动网络服务。

在 Cloudflare 控制台打开 D1 的 wangles-letters，进入 Console。查看最新 50 条来信可执行

```sql
SELECT * FROM inbox LIMIT 50;
```

留言时间按北京时间显示。visitor_id 是使用 Worker 密钥对日期和网络出口 IP 计算的短编号，每天零点更换。共享网络可能共用编号，设备和浏览器分类也可能不准确。仅将这些字段作为辅助线索。

要暂停某条留言对应的当日编号，替换下面的 123 为留言 id。禁言到下个北京时间零点。

```sql
INSERT OR REPLACE INTO muted(visitor_id,until_utc)
SELECT visitor_id,strftime('%Y-%m-%dT%H:%M:%fZ',received_at,'+8 hours','start of day','+16 hours')
FROM letters WHERE id=123;
```

撤销该编号的禁言

```sql
DELETE FROM muted WHERE visitor_id=(SELECT visitor_id FROM letters WHERE id=123);
```

## 部署

1. 在免费账户创建名为 wangles-letters 的 D1，填入 wrangler.toml 的 database_id。
2. 执行 `wrangler d1 execute wangles-letters --remote --file schema.sql --config wrangler.toml`。
3. 通过 Wrangler secret 配置至少 32 字节的随机密钥 VISITOR_KEY，部署 worker.mjs。云端密钥与本地开发独立。
4. 设置 GitHub Actions 变量，重新构建 Pages。只允许 https://wch727.github.io 来源。更换域名需同步修改 Worker。
5. 本地开发使用独立的 .env.letters.jsonl，仅测试表单。生产 D1 逻辑用 `node mailbox/test.mjs` 在内存中验证。

留言只接受 POST。每个编号每分钟最多 5 次请求，15 秒内只接收一封，10 分钟内拒绝相同正文，每小时最多接收 10 封。收件箱不记录完整 IP 或完整 User-Agent。基础设施提供商会处理网络请求。
