<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png" width="80" alt="哈啰" />
</p>

# 哈啰

> 🧪 待验证

哈啰 App 福利中心每日签到领奖励金，并定时开宝箱、领限时礼物（每 5 分钟可领一次）。

## 文件

- `hellobike.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 打开哈啰 App →「福利中心」页
3. 收到 `✅ 哈啰 Cookie 获取成功` 通知即抓取成功
4. cron 每 5 分钟运行一次：每天第一次运行时签到并通知，之后宝箱、限时礼物到点就领，不再弹通知，当天累计结果在签到汇总里看

## Loon

```ini
[MITM]
hostname = api.hellobike.com

[Script]
request if ${url} ~= /^https:\/\/api\.hellobike\.com\/api\?common\.welfare\./i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js") with tag="哈啰 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png"

cron "0-59/5 * * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js") with tag="哈啰签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% api.hellobike.com

[Script]
哈啰 Cookie = type=http-request,pattern=^https:\/\/api\.hellobike\.com\/api\?common\.welfare\.,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png

哈啰签到 = type=cron,cronexp=0-59/5 * * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png
```

## Quantumult X

```ini
[MITM]
hostname = api.hellobike.com

[rewrite_local]
^https:\/\/api\.hellobike\.com\/api\?common\.welfare\. url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js

[task_local]
0-59/5 * * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js, tag=哈啰签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 哈啰签到
      cron: '0-59/5 * * * *'
      timeout: 60

http:
  mitm:
    - "api.hellobike.com"
  script:
    - match: ^https:\/\/api\.hellobike\.com\/api\?common\.welfare\.
      name: 哈啰 Cookie
      type: request
      require-body: false

script-providers:
  哈啰签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-09 | 初版，基于哈啰 App 7.0.95 抓包：每日签到、定时宝箱、限时礼物 |
| 2026-12-10 | 日志里签到结果不再重复打印两遍 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |

## 已知限制

- 只开普通宝箱，看视频翻倍、第 4 个大宝箱这类要看广告的不做
- 红包雨和福利中心里的浏览、跳转任务做不了
