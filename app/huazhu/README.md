<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png" width="80" alt="华住会" />
</p>

# 华住会

> 🧪 待验证

华住会 App 每日签到领积分，连签有额外奖励。

## 文件

- `huazhu.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 打开华住会 App →「会员」页 → 点「签到」进签到页
3. 收到 `✅ 华住会 Cookie 获取成功` 通知即抓取成功
4. 当天还没签的话，在签到页手动点一次签到，收到 `✅ 华住会设备信息已记录` 即可（不做这步，定时签到会被判账号有风险）
5. cron 会按计划自动签到

## Loon

```ini
[MITM]
hostname = appgw.huazhu.com

[Script]
request if ${url} ~= /^https:\/\/appgw\.huazhu\.com\/game\/sign_(header|in)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js") with tag="华住会 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png"

cron "50 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js") with tag="华住会签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% appgw.huazhu.com

[Script]
华住会 Cookie = type=http-request,pattern=^https:\/\/appgw\.huazhu\.com\/game\/sign_(header|in),requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png

华住会签到 = type=cron,cronexp=50 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png
```

## Quantumult X

```ini
[MITM]
hostname = appgw.huazhu.com

[rewrite_local]
^https:\/\/appgw\.huazhu\.com\/game\/sign_(header|in) url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js

[task_local]
50 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js, tag=华住会签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 华住会签到
      cron: '50 8 * * *'
      timeout: 60

http:
  mitm:
    - "appgw.huazhu.com"
  script:
    - match: ^https:\/\/appgw\.huazhu\.com\/game\/sign_(header|in)
      name: 华住会 Cookie
      type: request
      require-body: false

script-providers:
  华住会签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-07 | 初版，基于华住会 App 9.49.0 抓包 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |
| 2026-12-11 | 手动签到时记下设备信息，定时签到带上它，避免被判账号有风险 |

## 已知限制

- 设备信息能用多久还在观察；再提示「账号存在风险」时，开着抓取规则在 App 里手动签一次即可
