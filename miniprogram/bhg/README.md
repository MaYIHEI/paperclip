<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/bhg.png" width="80" alt="北京华联" />
</p>

# 北京华联

北京华联(BHG Mall)微信小程序会员每日签到送积分(底层芝麻科技 china-smartech SaaS,JWT 长期有效)。

> ⚠️ **与「龙德广场」同一套会员体系、积分账户级共享** —— 签其一另一个即显示已签、积分相同。两者**二选一**部署即可,不必都开。详见 [`../longde/`](../longde/)。

## 文件

- `bhg.js` — 单脚本架构,既是重写抓 token 也是 cron 签到(根据 `$request` 是否存在区分)

## 使用步骤

1. 按下方对应平台配置,开启重写脚本 + cron
2. 打开微信小程序「BHG Mall」→ 进入会员「签到」页面,触发 checkInForm 接口
3. 收到 `✅ 北京华联 Cookie 获取成功` 通知即抓取成功(通知里会显示当前门店 mall_id)
4. cron 会按计划自动签到

## Loon

```ini
[MITM]
hostname = a.china-smartech.com

[Script]
request if ${url} ~= /https:\/\/a\.china-smartech\.com\/restful\/mall\/\d+\/checkInForm/i && ${request.header['referer']} ~= /wx1b1dda695dff82c8/ then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/bhg/bhg.js") with tag="北京华联 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/bhg.png"

cron "8 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/bhg/bhg.js") with tag="北京华联签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/bhg.png"
```

## Surge

```ini
[MITM]
hostname = a.china-smartech.com

[Script]
北京华联 Cookie = type=http-request,pattern=https:\/\/a\.china-smartech\.com\/restful\/mall\/\d+\/checkInForm,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/bhg/bhg.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/bhg.png

北京华联签到 = type=cron,cronexp=8 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/bhg/bhg.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/bhg.png
```

## Quantumult X

```ini
[MITM]
hostname = a.china-smartech.com

[rewrite_local]
https:\/\/a\.china-smartech\.com\/restful\/mall\/\d+\/checkInForm url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/bhg/bhg.js

[task_local]
8 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/bhg/bhg.js, tag=北京华联签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/bhg.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 北京华联签到
      cron: '8 8 * * *'
      timeout: 60

http:
  mitm:
    - "a.china-smartech.com"
  script:
    - match: https:\/\/a\.china-smartech\.com\/restful\/mall\/\d+\/checkInForm
      name: 北京华联 Cookie
      type: request
      require-body: false

script-providers:
  北京华联签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/bhg/bhg.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-06-16 | 初版 |
| 2026-10-15 | 记录每次签到结果,可用「[Cookie 体检](../../app/summary/)」一条通知查看是否需要重新抓取 |
| 2026-10-27 | 签到结果按签到状态协议 v1 记录,并登记到公共索引,供签到汇总和桌面小组件读取 |
| 2026-10-28 | 新增补签入口,配合签到合集插件,桌面小组件可以一键现跑一次签到;签到记录里带上 Cookie 过期时间 |
| 2026-10-28 | 当天重复运行时,保留早上的奖励记录并补上本次查到的资产等信息 |
| 2026-12-07 | 签到结果的完整内容会同步到签到战报，在战报页点开这一行就能看到 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |

## 已知限制

- mall_id 跟随抓取时所选门店;换门店签到需重进对应门店签到页重抓(账户级共享,通常无需更换)
