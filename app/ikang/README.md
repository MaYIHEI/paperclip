<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png" width="80" alt="爱康" />
</p>

# 爱康

> 🧪 待验证

爱康 App（爱康约体检查报告）会员中心每日签到领积分，并自动完成「浏览积分商城」任务。

## 文件

- `ikang.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 打开爱康 App →「我的」页
3. 收到 `✅ 爱康 Cookie 获取成功` 通知即抓取成功
4. cron 每天 9:20 自动签到、做浏览任务

## Loon

```ini
[MITM]
hostname = ikapp.health.ikang.com

[Script]
request if ${url} ~= /^https:\/\/ikapp\.health\.ikang\.com\/api\/app\/member\//i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js") with tag="爱康 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png"

cron "20 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js") with tag="爱康签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% ikapp.health.ikang.com

[Script]
爱康 Cookie = type=http-request,pattern=^https:\/\/ikapp\.health\.ikang\.com\/api\/app\/member\/,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png

爱康签到 = type=cron,cronexp=20 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png
```

## Quantumult X

```ini
[MITM]
hostname = ikapp.health.ikang.com

[rewrite_local]
^https:\/\/ikapp\.health\.ikang\.com\/api\/app\/member\/ url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js

[task_local]
20 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js, tag=爱康签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 爱康签到
      cron: '20 9 * * *'
      timeout: 60

http:
  mitm:
    - "ikapp.health.ikang.com"
  script:
    - match: ^https:\/\/ikapp\.health\.ikang\.com\/api\/app\/member\/
      name: 爱康 Cookie
      type: request
      require-body: false

script-providers:
  爱康签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-10 | 初版，基于爱康 App 9.3.1 抓包：每日签到、浏览积分商城任务 |
| 2026-12-10 | 日志里签到结果不再重复打印两遍 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |
