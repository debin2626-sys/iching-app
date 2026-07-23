# 51yijing RUNBOOK(部署 + 运维记录)

> 最后更新:2026-07-23 · 维护者:devon
>
> **核心铁律:改完代码先把属主还原成 ubuntu;运行期需要的新文件必须提交(否则部署的 `git clean` 会删掉)。**

---

## 给 Hermes / Agent 的部署清单(务必照此执行)

**部署全自动:推送到 `main` 即触发 CI → 部署。不要手动 build 或重启 pm2。**

Agent 改代码 + 上线的最小步骤:

```bash
# 1. 在线上仓库改代码
cd /home/ubuntu/iching-app
# ...编辑文件...

# 2. 改完还原属主(尤其以 root 改过)
chown -R ubuntu:ubuntu /home/ubuntu/iching-app

# 3. 以 ubuntu 提交(新增文件必须一起 add,否则部署 git clean 会删)
sudo -u ubuntu git -C /home/ubuntu/iching-app add <改动或新增的文件>
sudo -u ubuntu git -C /home/ubuntu/iching-app commit -m "说明"

# 4. 以 root 推送(ubuntu 无推送凭据),推完还原 .git 属主
git -C /home/ubuntu/iching-app push origin main
chown -R ubuntu:ubuntu /home/ubuntu/iching-app/.git

# 5. 验证:GitHub Actions 里 CI 绿 -> Deploy 绿,再:
curl -s https://51yijing.com/api/health   # 期望 status ok
```

**⚠️ Agent 必须注意的坑:**

1. **pre-commit 钩子(husky + lint-staged)**:`git commit` 会对本次改动的 `.js/.jsx/.ts/.tsx/.cjs/.mjs` 跑 `eslint --fix`。有修不了的 lint 错误 -> 提交被挡下。要么修掉,要么紧急上线时加 `--no-verify` 跳过(`sudo -u ubuntu git -C /home/ubuntu/iching-app commit --no-verify -m "..."`)。
2. **提交用 ubuntu、推送用 root**:两个身份分工固定,别混。
3. **未跟踪文件会被删**:部署会 `git clean -fd`,运行期需要的新文件必须提交进 git。
4. **部署失败会自动回滚**:build 失败会恢复上一版 `.next` 并重启 pm2,线上不会挂;看 Actions 的 Deploy 日志定位原因。
5. **每次部署后必须验证**:别假设成功,用 `curl .../api/health` 和 Actions 状态确认。

---

## 基本信息

- 线上仓库:`/home/ubuntu/iching-app`
- 远程:`https://github.com/debin2626-sys/iching-app.git`
- 域名:`.com` = 直连 `43.163.4.94`;`.cn` = 腾讯云 CDN
- 健康检查:`https://51yijing.com/api/health`(返回 `status: ok`)

## CI / 部署管线结构

- **CI(`.github/workflows/ci.yml`)** — 三个 job:
  - **Lint**:`pnpm run lint || true`(非阻塞,786 个历史 lint 错误不卡流水线)
  - **Test**:`pnpm run test`(**真门禁**,51 个测试)
  - **Build**:`pnpm run build || true`(非阻塞;CI 用占位 env)
- **Deploy(`.github/workflows/deploy.yml`)** — CI 成功且是 push 时触发:SSH 上机(ubuntu)-> `git pull` -> `pnpm install` -> 用服务器真实 `.env` 构建 -> 失败自动回滚 -> `pm2 restart` -> 健康检查。

> 真正的构建门禁在**部署**这一步(真实 `.env` + 真 DATABASE_URL,失败自动回滚),不在 CI。CI 的 build 只是形式检查。

## 其它运维要点

- **pm2**:必须以 ubuntu 跑 —— `sudo -u ubuntu PM2_HOME=/home/ubuntu/.pm2 pm2 …`;应用名 `iching-app`。
- **推送凭据**:ubuntu 无、root 有(已配 `safe.directory`)。故提交用 ubuntu、推送用 root。
- **粘贴风险**:大段 heredoc、含 `${{ }}` 或 `|` 的命令在终端粘贴易损坏。改文件优先用 `git checkout <commit> -- <文件>` + 单行 `sed`(用 `#` 作分隔符),或 base64 落地,少用 heredoc。

## 监控 / 预防措施(已落地 2026-07-23)

### 1. 本机定时巡检 + 飞书告警
- cron(root):`*/10 * * * * /home/ubuntu/hc-alert.sh`
- `hc-alert.sh`(在 `/home/ubuntu/`,repo 外,免被 `git clean` 删)跑 `scripts/healthcheck.sh`,结果写 `/home/ubuntu/healthcheck.log`;**非全绿自动发飞书**。
- 飞书 webhook 存 `/home/ubuntu/.feishu_webhook`(chmod 600);告警文案含关键词「告警」。

### 2. UptimeRobot 外部拨测
- 3 个 Keyword 监控,5 分钟间隔,关键词消失即告警:
  - `/en/hexagrams/26` — 关键词 `Career`
  - `/zh-TW/hexagrams/26` — 关键词 `事業`
  - `/en/daily` — 关键词 `Daily Meditation`

### 3. 提交前本地门禁(Husky + lint-staged)
- `git commit` 时对本次改动的 `.js/.jsx/.ts/.tsx/.cjs/.mjs` 跑 `eslint --fix`:能自动修的自动修,修不了的挡下提交。
- 配置:`.lintstagedrc.json` + `.husky/pre-commit`(钩子内写死 `PNPM_HOME` + PATH);`package.json` 的 `prepare: husky || true` 保证部署 install 不被拖挂。
- 应急退路:`git commit --no-verify` 跳过。

## 2026-07-21 事件简记

- **起因**:误把完整的 3-job CI 覆盖成「只 typecheck」版并推上线,唤醒了休眠的自动部署 -> Deploy #163 因 root 属主文件失败。
- **修复**:恢复原版 ci.yml、`chown -R ubuntu` 修地基、纳入 `healthcheck.sh`、以 ubuntu 提交 + root 推送。
- **结果**:CI #188 绿、Deploy #164 绿,自动部署端到端跑通。

## GSC 现状(2026-07-23,51yijing.com)

| 类别 | 数量 | 判读 |
|---|---|---|
| 服务器错误 (5xx) | 4 | hexagram 3/26 的 en+zh-TW;已修复并确认返回 200,7/23 已点验证修复,等重抓 |
| 被 noindex 排除 | 121 | 每日课页有意 noindex,正常 |
| 网页会自动重定向 | 248 | `/zh*->.cn`、`/pricing->/features` 等 301,按设计 |
| 备用网页(规范标记) | 43 | canonical 收敛,基本正常 |
| 重复网页(规范不同) | 6 | canonical,基本正常 |
| 已发现-未编入索引 | 389 | 新站限速抓取,常态;趋势有小尖峰,留意 |
| 已抓取-未编入索引 | 135 | 同上,常态 |
| 未找到 (404) | 19 | 有空扫一眼是否有本该存在的页 |

## 时间敏感提醒

- [ ] **SSL 续期**:Let's Encrypt `51yijing.com` 8/27 到期,**7/28 前续**。
- [ ] **GSC 5xx 复查**:7/23 已点验证修复,1–2 周后确认 4 个 URL 移出错误桶。
