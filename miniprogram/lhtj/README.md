<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/lhtj.png" width="80" alt="龙湖天街" />
</p>

# 龙湖天街

微信小程序「龙湖天街」(`wx50282644351869da`)每日签到「日日签 日日赚」,签到得成长值 + 珑珠。

## 文件

- `lhtj.js` — 单脚本架构,既是重写抓 token 也是 cron 签到(根据 `$request` 是否存在区分)

## 使用步骤

1. 按下方对应平台配置,开启重写脚本 + cron
2. 打开微信小程序「龙湖天街」→ 底部「会员」→「日日签 日日赚」→ 点击签到按钮一次
3. 收到 `✅ 龙湖天街 Cookie 获取成功` 通知即抓取成功
4. cron 会按计划自动签到

## Loon

```ini
[MITM]
hostname = gw2c-hw-open.longfor.com

[Script]
request if ${url} ~= /^https:\/\/gw2c-hw-open\.longfor\.com\/lmarketing-task-api-mvc-prod\/openapi\/task\/v1\/signature\/clock$/i && ${request.header['x-lf-channel']} == "C2" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/lhtj/lhtj.js") with tag="龙湖天街 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/lhtj.png"

cron "0 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/lhtj/lhtj.js") with tag="龙湖天街签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/lhtj.png"
```

## Surge

```ini
[MITM]
hostname = gw2c-hw-open.longfor.com

[Script]
龙湖天街 Cookie = type=http-request,pattern=^https:\/\/gw2c-hw-open\.longfor\.com\/lmarketing-task-api-mvc-prod\/openapi\/task\/v1\/signature\/clock$,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/lhtj/lhtj.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/lhtj.png

龙湖天街签到 = type=cron,cronexp=0 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/lhtj/lhtj.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/lhtj.png
```

## Quantumult X

```ini
[MITM]
hostname = gw2c-hw-open.longfor.com

[rewrite_local]
^https:\/\/gw2c-hw-open\.longfor\.com\/lmarketing-task-api-mvc-prod\/openapi\/task\/v1\/signature\/clock$ url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/lhtj/lhtj.js

[task_local]
0 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/lhtj/lhtj.js, tag=龙湖天街签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/lhtj.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 龙湖天街签到
      cron: '0 9 * * *'
      timeout: 60

http:
  mitm:
    - "gw2c-hw-open.longfor.com"
  script:
    - match: ^https:\/\/gw2c-hw-open\.longfor\.com\/lmarketing-task-api-mvc-prod\/openapi\/task\/v1\/signature\/clock$
      name: 龙湖天街 Cookie
      type: request
      require-body: false

script-providers:
  龙湖天街签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/lhtj/lhtj.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-05-24 | 初版,仅支持微信小程序通道 |
| 2026-05-24 | tag 统一为 `龙湖天街 Cookie` / `龙湖天街签到`,加 img-url 图标 |
| 2026-10-15 | 记录每次签到结果,可用「[Cookie 体检](../../app/summary/)」一条通知查看是否需要重新抓取 |
| 2026-10-27 | 签到结果按签到状态协议 v1 记录,并登记到公共索引,供签到汇总和桌面小组件读取 |
| 2026-10-28 | 新增补签入口,配合签到合集插件,桌面小组件可以一键现跑一次签到 |
| 2026-10-28 | 当天重复运行时,保留早上的奖励记录并补上本次查到的资产等信息 |
| 2026-12-07 | 签到结果的完整内容会同步到签到战报，在战报页点开这一行就能看到 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |

## 已知限制

- **仅支持微信小程序通道**(`x-lf-channel=C2`)。APP 通道(`L0`)被顶象风控强制要求交互式图形验证,脚本无法自动通过
- **APP 抽奖功能**(每日 0.3 珑珠)同样因顶象交互式验证不可自动化,不做
- 同一账号每天只能签一次,跨小程序/APP/H5 共享次数
