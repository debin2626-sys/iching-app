# 51yijing RUNBOOK(部署 + 运维记录)

> 最后更新:2026-07-31 · 维护者:devon
>
> 核心铁律:改完代码先把属主还原成 ubuntu;运行期需要的新文件必须提交(否则部署的 `git clean` 会删掉)。

本文件是 Notion 版 RUNBOOK 的仓库镜像。两边都要维护;以内容较新的一份为准。

---

## 1. 部署流程(push 到 main 即自动部署)

推送到 `main` 会自动触发 CI -> 部署,无需手动上机、build 或重启 pm2。

- 线上仓库:`/home/ubuntu/iching-app`
- 仓库:`debin2626-sys/iching-app`(**私有**,2026-07-30 起)
- 域名:`.com` = 直连 `43.163.4.94`;`.cn` = 腾讯云 CDN -> 同一台源站
- 健康检查:`https://51yijing.com/api/health`(返回 `status: ok`,不查数据库)

### 标准发布步骤

```bash
# 1. 改完代码修属主(尤其以 root 改过)
chown -R ubuntu:ubuntu /home/ubuntu/iching-app

# 2. 以 ubuntu 提交(需要的新文件务必一起 add)
sudo -u ubuntu bash -lc "cd /home/ubuntu/iching-app && git add <文件> && git commit -m '说明'"

# 3. 以 root 推送(ubuntu 无推送凭据),推完还原 .git 属主
git -C /home/ubuntu/iching-app push origin main
chown -R ubuntu:ubuntu /home/ubuntu/iching-app/.git

# 4. 验证:GitHub Actions 里 CI 绿 -> Deploy 绿,再:
curl -s https://51yijing.com/api/health
```

### 两个铁律

1. 部署以 **ubuntu** 身份跑 `git clean` / `build`。工作区若有 **root 属主**文件 -> permission denied,部署失败(2026-07-21 的 Deploy #163 就是这么挂的)。所以改完必须 `chown -R ubuntu`。
2. 部署会 `git clean -fd`,**未跟踪文件会被删**。运行期需要的文件(如 `scripts/healthcheck.sh`、`scripts/validate-data.mjs`)必须提交进 git。

### 不要在线上手跑 `pnpm run build`

`build` 会 `rm -rf .next`,而 pm2 正在用 `.next` 跑线上站。只想做类型检查用:

```bash
sudo -u ubuntu bash -lc "cd /home/ubuntu/iching-app && npx tsc --noEmit"
```

---

## 2. CI / 部署管线结构

**CI(`.github/workflows/ci.yml`)** — 三个 job:

- **Lint**:`pnpm run lint`(真门禁,2026-07-31 起去掉 || true,commit 2afb22b。当时全库 0 error / 57 warning,ESLint 只有 warning 时退出码为 0)
- **Test**:`pnpm run test`(**真门禁**,51 个测试)
- **Build**:`pnpm run build`(**真门禁**,2026-07-29 起去掉 `|| true`;CI 用占位 env)

**Deploy(`.github/workflows/deploy.yml`)** — CI 成功且是 push 时触发:SSH 上机(ubuntu)-> 备份 `.next` -> `git checkout -- .` -> `git clean -fd` -> `git pull` -> `pnpm install --frozen-lockfile` -> 用服务器真实 `.env` 构建 -> 失败自动回滚 -> `pm2 restart` -> 健康检查。

构建有两道门禁:CI 里用占位 env 构建(catch 编译/类型错误)+ 部署时用服务器真实 `.env` 再构建一次(失败自动回滚)。

改动 `.github/workflows/` 需要 PAT 带 **`workflow`** 权限,只有 `repo` 会被 GitHub 拒绝推送。

### 数据完整性门禁(2026-07-31 新增)

`package.json` 的 build 脚本:

```json
"build": "node scripts/validate-data.mjs && rm -rf .next && next build"
```

`scripts/validate-data.mjs` 在构建前校验每日课语料:文件存在、非空、合法 JSON、是数组、**条数精确**(yijing 384 / daoist 120)、每条 `slug`/`title`/`wisdom` 非空、`school` 字段一致、slug 唯一、`dayIndex` 为整数且连续无缺口。任何一项不过就 `exit 1`,构建当场失败。

这道门禁专门防 2026-07-21 那次事故:语料数组变空 -> 卦页 500,而当时构建照样成功。

**注意**:不要改用 `prebuild` 钩子。pnpm 7+ 默认 `enable-pre-post-scripts=false`,`prebuild` 会静默不执行,等于没设防。必须把校验串进 `build` 本身。

---

## 3. 其它运维要点

- **pm2**:必须以 ubuntu 跑 —— `sudo -u ubuntu PM2_HOME=/home/ubuntu/.pm2 pm2 …`;应用名 `iching-app`。本机有两个 pm2 daemon,不带 `PM2_HOME` 会操作到 root 那个空的。
- 改了 env 后重启必须带 `--update-env`,否则沿用启动时缓存的环境变量。
- **推送凭据**:root 有(已配 `safe.directory`),提交用 ubuntu、推送用 root。
- **ubuntu 的读凭据(私有化后必需)**:仓库转为私有后,部署脚本里以 ubuntu 跑的 `git pull` 会失败并报 `fatal: could not read Username for 'https://github.com'`。已把 root 的凭据复制给 ubuntu:`/home/ubuntu/.git-credentials`(属主 ubuntu,600)+ `sudo -u ubuntu git config --global credential.helper store`。换 PAT 时**两个文件都要更新**。
- **粘贴风险**:大段 heredoc、含 `${{ }}` / `|` / `!` / `[^ ]` 的命令在终端粘贴易损坏(已踩多次)。改文件优先用 `git checkout <commit> -- <文件>`、单行 `sed`(用 `#` 作分隔符)、或 gzip+base64 整文件落盘 + `sha256sum` 校验。
- **备份放仓库外**:放仓库里会被部署的 `git clean -fd` 删掉。统一放 `/home/ubuntu/`。

---

## 4. 数据库(Neon)

- 项目 `iching-app`,AWS ap-southeast-1,约 37 MB。
- 连接串走 pooler:`ep-morning-water-a1ltch5j-pooler.ap-southeast-1.aws.neon.tech`。
- 免费额度按 **compute 运行时长**计费,不是按查询次数。空闲约 5 分钟且**连接数为零**才会自动休眠。

### 2026-07-31:配额耗尽的真实原因

7 月用掉 110.26 CU-hrs,数据库被暂停,线上报 `Your account or project has exceeded the compute time quota.`

排查结论(先证伪了两个错误猜想):

- `/api/health` **不碰数据库**,`*/10` 的健康检查 cron 无辜。
- 所有页面/SSR **都不碰数据库**,只有 25 个 `/api/*` 路由碰。爬虫浏览页面不会唤醒数据库。
- `session: { strategy: "jwt" }`,所以访问量最高的 `/api/auth/session` 也不查库。
- 实际流量极低:nginx 日志 11 小时只有约 150 次 API 请求。

**真因**:`src/lib/prisma.ts` 在模块顶层 `new pg.Pool({ connectionString })`,而 pm2 进程常驻不退出 -> 空闲 TCP 连接永不关闭 -> Neon 永远不休眠 -> 每月约 720 小时 compute。**和流量无关。**

**修复**(commit `36993ec`):给连接池加 `max: 5`、`idleTimeoutMillis: 10000`、`allowExitOnIdle: true`,空闲 10 秒断开,数据库得以休眠。

验收方式:8/1 配额重置后看 Neon 控制台的 compute 活跃曲线,应从「满负荷直线」变成「零星尖峰」。

---

## 5. 密钥管理

### Next.js 环境文件优先级

`.env.local` > `.env.production` > `.env`。**只改 `.env` 会被 `.env.local` 静默覆盖,必须全改。**

本项目 4 个文件都有 `DEEPSEEK_API_KEY`:`.env`、`.env.local`、`.env.production`、`/root/.hermes/.env`。

先枚举再改,改完只验证前 6 位:

```bash
grep -o '^DEEPSEEK_API_KEY=sk-......' <四个文件>
```

几个文件就该出现几行,且前缀一致。`sed` 用 `#` 作分隔符(key 和 base64 里有 `/`)。改完 pm2 带 `--update-env` 重启。

### 验证 key 是否有效(不要把密钥写进命令行)

```bash
grep '^DEEPSEEK_API_KEY=' /home/ubuntu/iching-app/.env | sed 's#^DEEPSEEK_API_KEY=#Authorization: Bearer #' > /root/dsauth.txt
curl -s -m 30 https://api.deepseek.com/v1/chat/completions -H @/root/dsauth.txt -H "Content-Type: application/json" -d '{"model":"deepseek-chat","messages":[{"role":"user","content":"hi"}],"max_tokens":5}' | head -c 300
rm /root/dsauth.txt
```

注意:`/v1/models` 成功**不能**证明 key 可用(它不看余额)。只有 `/v1/chat/completions` 算数。余额不足报 402 也说明 key 有效,`Authentication Fails` 才是真错。

### 全库扫密钥的正确探针

```bash
# 按密钥形态扫,不要只按某一个 key 的前缀扫
git grep -lE 'sk-[A-Za-z0-9]{10,}|re_[A-Za-z0-9]{10,}|postgresql://[a-z_]+:[^@]+@|NEXTAUTH_SECRET=.|AKID[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{10,}|github_pat_' HEAD

# 只打印前 4 位,避免密钥落进聊天记录或日志
git grep -noE 'sk-[A-Za-z0-9]{4}' HEAD -- <文件>

# 查历史提交:查 key 的「值」,不要查变量名
git log --all --oneline -S 'sk-前6位'
```

2026-07-31 全库审计结果:仅 `ci.yml`(占位假值)、`DEPLOYMENT_GUIDE.md`、`TECH_REVIEW_SUMMARY.md` 命中,**全部是占位符**,无真密钥残留。百度推送 token 从未进过仓库。

### 2026-07-30 事件:DeepSeek API key 泄露(P0,已闭环)

- **现象**:DeepSeek 月消费 ¥615.40(正常近乎为零),7/26–7/28 出现两天 ¥250+ 的尖峰,随后账户欠费。
- **根因(两处,都在当时公开的 GitHub 仓库里)**:
  1. `SECURITY_ISSUES.md` —— 一份安全审计报告,为了举例把 `.env` 真实内容原文抄了进去,并提交上了 `main`。审计报告自己成了泄露源。
  2. `src/app/api/report/monthly/route.ts:7` —— 真 key 被写成硬编码兜底 `process.env.DEEPSEEK_API_KEY || "sk-…"`,是线上代码,不只是文档。
- **不是入侵**:`last` 无陌生登录;`/root/.hermes` 权限 600;`.openclaw` 的 cron 与 DeepSeek 无关。Neon 数据库密码未泄露。
- **处置**:仓库转私有 -> 删除旧 key -> 新 key 写入 4 个文件 -> 删硬编码兜底 + 删审计文档 -> 轮换 `NEXTAUTH_SECRET`。

#### 五条教训

1. `grep -rl 'sk-'` 是**废探针**:三个字符会命中 minified JS、CSS、woff2 字体、`package-lock.json`,结果全是噪音。
2. `.env` 未被 git 跟踪 **不等于安全**。key 可能藏在源码兜底或 markdown 文档里,要搜「值」而不是搜文件名。
3. **仓库转私有是唯一能真正止血的动作**。GitHub 永久缓存公开提交,删文件或改写历史都没用,旧提交仍可按 commit SHA 直接访问;公开期间 jsdelivr 之类的 CDN 也是一条读取通道。
4. **先换 key、验证通过,再充值**。欠费只是暂停盗刷,一充值对方立刻恢复可用。
5. 涉及密钥的审计/事故文档**永远不要提交进仓库**。

`NEXTAUTH_SECRET` 轮换:`openssl rand -base64 32` -> 写进三个应用 env 文件 -> pm2 `--update-env` 重启。副作用:所有用户被登出一次,数据不丢。

---

## 6. 监控 / 预防措施

### 本机定时巡检 + 飞书告警

- cron(root):`*/10 * * * * /home/ubuntu/hc-alert.sh`
- `hc-alert.sh`(放在 `/home/ubuntu/`,repo 外,免被部署的 `git clean` 删)跑 `scripts/healthcheck.sh`,结果写 `/home/ubuntu/healthcheck.log`;**非全绿自动发飞书告警**。
- 飞书 webhook 存 `/home/ubuntu/.feishu_webhook`(chmod 600);告警文案含关键词「告警」以匹配自定义机器人安全设置。

### UptimeRobot 外部拨测

补「整机/网络挂了本机 cron 也跟着挂」的盲区。3 个 Keyword 监控,5 分钟间隔,关键词消失即告警:

- `/en/hexagrams/26` — 关键词 `Career`
- `/zh-TW/hexagrams/26` — 关键词 `事業`
- `/en/daily` — 关键词 `Daily Meditation`

### 提交前本地门禁(Husky + lint-staged)

- `git commit` 时对本次改动的 `.js/.jsx/.ts/.tsx/.cjs/.mjs` 跑 `eslint --fix`:能自动修的自动修,修不了的挡下这次提交。
- 配置:`.lintstagedrc.json` + `.husky/pre-commit`(钩子内写死 `PNPM_HOME`+PATH,解决非登录 shell 找不到 pnpm);`package.json` 的 `prepare: husky || true` 保证部署 `install` 不被 husky 拖挂。
- **注意**:`eslint --fix` 会在提交时重写文件,所以提交后的文件 sha256 可能和落盘时不一致,这是正常的。
- **应急退路**:紧急上线被历史 lint 错误挡住时,用 `git commit --no-verify` 跳过钩子(别滥用)。

---

## 7. Hermes 网关(小葵葵)运维

- 服务形态:root 的 **user 级** systemd 单元 -> 所有操作和看日志都要带 `--user`,不带会说找不到单元。
- **本机有两个单元,只能留一个**(两者都带 `--replace`,共存必然互踢):
  - `hermes-gateway-work.service` —— 小葵葵,**唯一该运行的**(飞书 + 每天 9:00 早报 cron)
  - `hermes-gateway.service` —— 默认 profile(大牛牛),**已于 2026-07-30 stop + disable**
- 重启**只用**这条。**不要**用裸的 `hermes gateway restart` —— 它作用在默认 profile 上,会唤醒默认单元把小葵葵踢死:

```bash
systemctl --user restart hermes-gateway-work.service
sleep 20
systemctl --user status hermes-gateway-work.service --no-pager
journalctl --user -u hermes-gateway-work -n 40 --no-pager
```

- **判读**:要 `active (running)`;`activating (auto-restart)` = 崩溃循环。`status=75/TEMPFAIL` + 日志里 `Shutdown diagnostic — other hermes processes running` 且那个进程**不带 `--profile work`** = 默认单元又被唤醒了,`systemctl --user stop/disable hermes-gateway.service` 即可。
- 它是 systemd 托管 + `Restart=always`,`pkill` 杀不掉,只会让它 2 秒后重生。必须走 systemctl。
- 已知缺陷:`gateway restart` 在真正起来之前就返回成功,别信那个 ✓,等 20 秒再查 status。
- 改了 `/root/.hermes/.env`(如 API key)**必须重启网关**才生效(只有 `model.context_length` 和压缩配置能热重载)。

---

## 8. SEO / 收录

- sitemap:`https://51yijing.com/sitemap.xml`(666 条)、`https://51yijing.cn/sitemap_cn.xml`(580 条)。
- 验证 hreflang:`curl -s <url> | tr '<' '\n' | grep hrefLang`(Next.js 渲染出来是 `hrefLang`,不是 `hreflang`)。
- **百度主动推送**(脚本在仓库外,免被 `git clean` 删):
  - `/home/ubuntu/baidu-push.sh`(700)、队列 `/home/ubuntu/baidu-queue.txt`、进度 `/home/ubuntu/baidu-push.offset`、日志 `/home/ubuntu/baidu-push.log`
  - cron:`10 9 * * *`,每天推 10 条
  - 配额 **10/天,超额整批拒绝**(不是推前 N 条,是整批 400)。成功返回 `{"remain":N,"success":M}`
  - 进度查看:`tail -3 /home/ubuntu/baidu-push.log`

---

## 9. 证书

- `.com`:Let's Encrypt,`/etc/letsencrypt/live/51yijing.com/`,ECDSA,到期 **2026-08-29**,`certbot.timer` 自动续。
- `.cn`:腾讯云证书 `ZYHDY7zE`,到期 **2026-10-26**,已开启**证书托管**。
- 注意:「自动续费」不等于「证书托管」;证书「签发成功」也不等于「已部署到 CDN」。要在消息设置里勾上「旧证书云资源替换的结果反馈」,否则续期失败你不会收到任何通知。
- DNSPod:`.cn` 的 `_cdnauth` TXT 记录是 CDN 域名归属校验,**永远不要删**。

---

## 10. 事故简记

### 2026-07-21:CI 覆盖 + 卦页 500

- **起因**:误把完整的 3-job CI 覆盖成「只 typecheck」版并推上线,唤醒了休眠的自动部署 -> Deploy #163 因 root 属主文件失败。同期每日课语料数组为空导致卦页 500,而构建照样成功。
- **修复**:恢复原版 ci.yml、`chown -R ubuntu` 修地基、纳入 `healthcheck.sh`、以 ubuntu 提交 + root 推送。
- **结果**:CI #188 绿、Deploy #164 绿,自动部署端到端跑通。
- **后续**:2026-07-31 补上构建期数据校验门禁(见第 2 节),堵死「数据坏了但构建成功」这条路。

### 2026-07-30:DeepSeek key 泄露

见第 5 节。

### 2026-07-31:Neon 配额耗尽

见第 4 节。

---

## 11. 排查经验(通用)

- **意图不等于结果**:执行完一定要用独立命令验证,别信「命令没报错」。
- **narrowing 类改动必须配一个反证测试**:证明门禁真的会拦下坏数据,而不只是让好数据通过。
- **窄探针会给假阴性**:只按某一个 key 前缀搜,搜不到不代表没有;要按形态搜。
- **一份日志可能同时藏着两个故障**,要从头看完再下结论。
- `grep -c` 在匹配 0 次时退出码非 0,`ls a b c` 有一个不存在就整条非 0 —— 都会让「检查通过」的判断出错。用 `grep … | wc -l` 更稳。
- 慢服务(systemd、pm2、CDN)改完先 `sleep 20` 再查状态。
- 最终验收永远看**公网 URL**,不看本机 curl。

---

## 12. 时间敏感提醒

- [ ] **Neon 配额**:8/1 重置。重置后确认连接池修复生效(compute 曲线从满负荷变尖峰)。
- [ ] **百度主动推送**:队列剩约 571 条,每天 10 条,约 58 天跑完。
- [ ] **DeepSeek 余额**:当前 ¥49.16,已开启余额预警。
- [x] **SSL 已全自动**:`.com` 到期 8/29 自动续;`.cn` 到期 10/26 已托管。
- [x] **构建期数据门禁**:2026-07-31 上线(commit `0b59d91`)。
- [x] **Neon 空闲连接修复**:2026-07-31 上线(commit `36993ec`),待 8/1 验收。
