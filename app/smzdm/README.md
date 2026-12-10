<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png" width="80" alt="什么值得买" />
</p>

# 什么值得买

> 🧪 待验证

什么值得买 App 每日签到领积分。

## 文件

- `smzdm.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 登录后打开什么值得买 App（停在首页即可）
3. 收到 `✅ 什么值得买 Cookie 获取成功` 通知即抓取成功
4. cron 每天 9:25 自动签到

## Loon

```ini
[MITM]
hostname = user-api.smzdm.com

[Script]
request if ${url} ~= /^https:\/\/user-api\.smzdm\.com\/(info\/core|checkin)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js") with tag="什么值得买 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png"

cron "25 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js") with tag="什么值得买签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% user-api.smzdm.com

[Script]
什么值得买 Cookie = type=http-request,pattern=^https:\/\/user-api\.smzdm\.com\/(info\/core|checkin),requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png

什么值得买签到 = type=cron,cronexp=25 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png
```

## Quantumult X

```ini
[MITM]
hostname = user-api.smzdm.com

[rewrite_local]
^https:\/\/user-api\.smzdm\.com\/(info\/core|checkin) url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js

[task_local]
25 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js, tag=什么值得买签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 什么值得买签到
      cron: '25 9 * * *'
      timeout: 60

http:
  mitm:
    - "user-api.smzdm.com"
  script:
    - match: ^https:\/\/user-api\.smzdm\.com\/(info\/core|checkin)
      name: 什么值得买 Cookie
      type: request
      require-body: false

script-providers:
  什么值得买签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-10 | 初版，基于什么值得买 App 11.2.7 抓包：每日签到 |
| 2026-12-10 | 日志里签到结果不再重复打印两遍 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |
