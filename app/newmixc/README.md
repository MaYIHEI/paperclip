<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/newmixc.png" width="80" alt="一点万象" />
</p>

# 一点万象

华润万象生活「一点万象」APP 每日签到,覆盖万象汇/万象城/万象天地等华润商场。

## 文件

- `newmixc.cookie.js` — Cookie 抓取脚本(http-request/response 重写)
- `newmixc.js` — 签到主脚本(cron)

## 使用步骤

1. 按下方对应平台配置,开启重写脚本 + cron
2. 打开「一点万象」APP → 任意页面停留 1 秒(自动触发 getPersonalData 接口)
3. 收到 `✅ 一点万象 Cookie 获取成功` 通知即抓取成功
4. cron 会按计划自动签到
5. 多个账号:在 APP 里退出、换另一个账号登录,再停留 1 秒抓一次;每个账号各存一份,同一账号重抓会覆盖,签到时挨个签

## Loon

```ini
[MITM]
hostname = app.mixcapp.com

[Script]
request if ${url} ~= /^https:\/\/app\.mixcapp\.com\/mixc\/api\/v4\/member\/getPersonalData/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.cookie.js") with tag="一点万象 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/newmixc.png"

cron "37 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.js") with tag="一点万象签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/newmixc.png"
```

## Surge

```ini
[MITM]
hostname = app.mixcapp.com

[Script]
一点万象 Cookie = type=http-request,pattern=^https:\/\/app\.mixcapp\.com\/mixc\/api\/v4\/member\/getPersonalData,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.cookie.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/newmixc.png

一点万象签到 = type=cron,cronexp=37 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/newmixc.png
```

## Quantumult X

```ini
[MITM]
hostname = app.mixcapp.com

[rewrite_local]
^https:\/\/app\.mixcapp\.com\/mixc\/api\/v4\/member\/getPersonalData url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.cookie.js

[task_local]
37 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.js, tag=一点万象签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/newmixc.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 一点万象签到
      cron: '37 8 * * *'
      timeout: 60

http:
  mitm:
    - "app.mixcapp.com"
  script:
    - match: ^https:\/\/app\.mixcapp\.com\/mixc\/api\/v4\/member\/getPersonalData
      name: 一点万象 Cookie
      type: request
      require-body: false

script-providers:
  一点万象签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/newmixc/newmixc.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-05-23 | 初版,适配万象 H5 网关签名 |
| 2026-05-23 | 改名 `yidian` → `newmixc`(对齐英文命名规范),CK_KEY `yidian_data` → `newmixc_data`,中文显示名保持「一点万象」不变 |
| 2026-05-24 | tag 统一为 `一点万象 Cookie` / `一点万象签到`,加 img-url 图标 |
| 2026-10-15 | 记录每次签到结果,可用「[Cookie 体检](../summary/)」一条通知查看是否需要重新抓取 |
| 2026-10-27 | 签到结果按签到状态协议 v1 记录,并登记到公共索引,供签到汇总和桌面小组件读取 |
| 2026-10-28 | 新增补签入口,配合签到合集插件,桌面小组件可以一键现跑一次签到 |
| 2026-10-28 | 签到记录里带上积分余额,供签到汇总和桌面小组件显示 |
| 2026-10-28 | 当天重复运行时,保留早上的奖励记录并补上本次查到的资产等信息 |
| 2026-12-07 | 签到结果的完整内容会同步到签到战报，在战报页点开这一行就能看到 |
| 2026-12-10 | 支持多账号:换账号登录后各抓一次 Cookie,签到时逐个签、通知按账号分段;原来抓过的账号不用重抓 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天（多账号时按最近一次抓到新 Cookie 算） |

## 已知限制

- **单商场签到**:每个账号按抓取时所在商场签到一家。同一账号换商场需切换商场后重抓
