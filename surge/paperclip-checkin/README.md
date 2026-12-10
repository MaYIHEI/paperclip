<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-checkin.png" width="80" alt="Paperclip 签到合集" />
</p>

# Paperclip 签到合集 · Surge

> 🧪 待验证 · Surge iOS 5.11.0+ / Mac 5.7.0+（需要模块参数和带链接的通知）

一个模块装好 paperclip 全部在用的签到脚本，和 Loon 版「[签到合集](../../loon/paperclip-checkin/)」功能一致：每个脚本一个签到开关，统一通知每天一条汇总，点通知看签到战报；另外多一个面板，显示今天的签到汇总。

## 文件

- `paperclip-checkin.sgmodule` — Surge 模块（定时签到 + 签到汇总 + 签到战报 + 面板 + 小组件入口，不含 MITM）

## 使用步骤

1. 安装模块（地址见下）
2. 抓 Cookie：装「[Cookie 抓取合集](../paperclip-cookie/)」模块，进对应 App / 小程序页面，收到 `✅ <名称> Cookie 获取成功` 后关掉该模块
3. 签到开关默认全开，不想签的脚本在模块参数里把它的值改成 `#`
4. 每天按各脚本 README 的时间自动签到；到汇总时间（默认 11:30）收到一条「签到汇总」，点开是签到战报

安装地址：

```
https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/surge/paperclip-checkin/paperclip-checkin.sgmodule
```

## 模块参数

在 Surge 的模块列表里点本模块，编辑参数：

- `merge`：统一通知，默认 `true`。打开时各脚本不再单独弹通知，每天在汇总时间弹一条汇总，只统计打开了签到开关的脚本；改成 `false` 则各脚本各自通知，也不发汇总
- `summary_cron`：汇总时间，默认 `30 11 * * *`（每天 11:30），按 cron「分 时 * * *」改，例如 `0 21 * * *` 是每天 21:00
- 签到开关：每个脚本一项（如 `pan1`、`tenvideo`），默认值是它的定时任务名。**改成 `#` 就关掉这个脚本**：定时签到和立即签到都不再运行，汇总、战报和面板里也不显示；想重新打开，填回原来的名字（或任意不以 `#` 开头的名字）
- `push_key` / `widget_targets` / `activity_start_target` / `template_version`：小组件推送，选填，含义和填法同 Loon 版「小组件推送」，留空不推送

账号、任务开关等设置在 BoxJS 里填（AgentRouter、网上国网账号、WPS 各项任务等）。

## 签到战报与面板

- 签到战报：点汇总通知打开，也可以随时在 Safari 打开 `http://1.1.1.1/checkin/report`。列出今天签到成功和拿到的奖励、失败原因、需要重抓的脚本；有需重抓的，页面上可以一键清除它们的 Cookie
- 面板：显示一行计数，如 `✅ 28 · ⚠️ 1 · ❌ 1`（成功 · 需重抓 · 失败），有需重抓或失败时图标变黄。点面板的刷新按钮更新，Surge 也会每小时自动刷新一次

### 小组件入口

模块后半段规则只给桌面小组件用，名字以「· 小组件」结尾，只在请求 `http://1.1.1.1/checkin/...` 时运行：

- 签到数据：`http://1.1.1.1/checkin/all` 返回全部脚本的登记信息和最近签到结果（JSON），只读不签到
- 立即签到：`http://1.1.1.1/checkin/<脚本>` 现跑一次该脚本的签到，返回签到结果，跟随该脚本的签到开关

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-10 | 初版：对照 Loon 签到合集，42 个签到开关 + 签到汇总 + 签到战报 + 面板 |
| 2026-12-11 | 改由 Loon 签到合集自动生成；Cookie 改用 Cookie 抓取合集模块 |

## 已知限制

- 签到开关只能填文字，关掉要把值改成 `#`，没有 Loon 那样的拨动开关
- 中国移动、小黑盒、万达电影、惠省红包墙 4 个脚本暂时不认 Surge 的统一通知，签到后会单独弹通知
- 哈啰（每 5 分钟）和 QQ 音乐定时金币（9–10 点每分钟）运行频繁，Surge 可能提示耗电
- 龙德广场与北京华联同一会员体系，两个都打开会各签一次，通常只开一个即可
- 和 Loon 版一样，小米抽奖、QQ 音乐、WPS、AgentRouter、扫描全能王、名创优品、微博超话、龙湖天街 App 没有立即签到入口
