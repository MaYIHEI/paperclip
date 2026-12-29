<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png" width="80" alt="拼多多" />
</p>

# 拼多多

> 🧪 待验证

拼多多每日「签到领现金」（含每天 3 次免费抽奖）+「百亿补贴会员」打卡领积分，每天自动续期 Cookie。

## 文件

- `pinduoduo.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 登录后打开拼多多 App（停在首页即可），只需要抓这一次
3. 收到 `✅ 拼多多 Cookie 获取成功` 通知即抓取成功
4. cron 每天 8:40 先续期 Cookie，再签到领现金（含抽奖）与百亿补贴打卡

## Loon

```ini
[MITM]
hostname = api.pinduoduo.com

[Script]
request if ${url} ~= /^https:\/\/api\.pinduoduo\.com\/api\/alexa\/homepage\/hub(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js") with tag="拼多多 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png"

cron "40 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js") with tag="拼多多签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% api.pinduoduo.com

[Script]
拼多多 Cookie = type=http-request,pattern=^https:\/\/api\.pinduoduo\.com\/api\/alexa\/homepage\/hub(\?|$),requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png

拼多多签到 = type=cron,cronexp=40 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png
```

## Quantumult X

```ini
[MITM]
hostname = api.pinduoduo.com

[rewrite_local]
^https:\/\/api\.pinduoduo\.com\/api\/alexa\/homepage\/hub(\?|$) url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js

[task_local]
40 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js, tag=拼多多签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 拼多多签到
      cron: '40 8 * * *'
      timeout: 60

http:
  mitm:
    - "api.pinduoduo.com"
  script:
    - match: ^https:\/\/api\.pinduoduo\.com\/api\/alexa\/homepage\/hub(\?|$)
      name: 拼多多 Cookie
      type: request
      require-body: false

script-providers:
  拼多多签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-29 | 新增每日「签到领现金」+ 每天 3 次免费抽奖 |
| 2026-12-27 | 初版：百亿补贴每日打卡 + Cookie 自动续期 |

## 已知限制

- 抽奖只抽每天已有的免费次数，不会下单刷次数
- 百亿补贴打卡需账号当前有该活动，没有时跳过（显示「无打卡活动」）
- 遇到百亿补贴抽奖日不会自动抽奖
