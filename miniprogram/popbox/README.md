<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png" width="80" alt="泡泡抽盒机" />
</p>

# 泡泡抽盒机 🧪 待验证

微信小程序「泡泡抽盒机」任务页每日签到,领金币/幸运值(登录态长期有效)。

> ℹ️ 与「[泡泡玛特](../ppmt/)」(会员俱乐部)是两个不同的小程序,互不影响,可同时部署。

## 文件

- `popbox.js` — 单脚本架构,既是重写抓 Cookie 也是 cron 签到(根据 `$request` 是否存在区分)

## 使用步骤

1. 按下方对应平台配置,开启重写脚本 + cron
2. 打开微信小程序「泡泡抽盒机」→ 首页点「签到」进任务页
3. 收到 `✅ 泡泡抽盒机 Cookie 获取成功` 通知即抓取成功
4. cron 会按计划自动签到

## Loon

```ini
[MITM]
hostname = prod-boxonline.paquapp.com

[Script]
request if ${url} ~= /^https:\/\/prod-boxonline\.paquapp\.com\/activity\/v1\/activity\/tasks\/taskList\/channel/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js") with tag="泡泡抽盒机 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png"

cron "20 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js") with tag="泡泡抽盒机签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png"
```

## Surge

```ini
[MITM]
hostname = prod-boxonline.paquapp.com

[Script]
泡泡抽盒机 Cookie = type=http-request,pattern=^https:\/\/prod-boxonline\.paquapp\.com\/activity\/v1\/activity\/tasks\/taskList\/channel,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png

泡泡抽盒机签到 = type=cron,cronexp=20 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png
```

## Quantumult X

```ini
[MITM]
hostname = prod-boxonline.paquapp.com

[rewrite_local]
^https:\/\/prod-boxonline\.paquapp\.com\/activity\/v1\/activity\/tasks\/taskList\/channel url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js

[task_local]
20 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js, tag=泡泡抽盒机签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 泡泡抽盒机签到
      cron: '20 9 * * *'
      timeout: 60

http:
  mitm:
    - "prod-boxonline.paquapp.com"
  script:
    - match: ^https:\/\/prod-boxonline\.paquapp\.com\/activity\/v1\/activity\/tasks\/taskList\/channel
      name: 泡泡抽盒机 Cookie
      type: request
      require-body: false

script-providers:
  泡泡抽盒机签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-07 | 初版(🧪 待验证) |
| 2026-12-07 | 加入签到合集、Cookie 抓取合集和 BoxJS；签到结果的完整内容同步到签到战报 |
