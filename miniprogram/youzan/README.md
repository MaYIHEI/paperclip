<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png" width="80" alt="影视飓风" />
</p>

# 影视飓风

> 🧪 待验证

影视飓风 Club 小程序每日签到领积分，连签有额外积分奖励。

## 文件

- `youzan.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 打开影视飓风 Club 小程序 → 进「每日签到」页
3. 收到 `✅ 影视飓风 Cookie 获取成功` 通知即抓取成功
4. cron 会按计划自动签到

## Loon

```ini
[MITM]
hostname = h5.youzan.com

[Script]
request if ${url} ~= /^https:\/\/h5\.youzan\.com\/wscump\/checkin\/get_activity_by_yzuid_v2\.json\?.*app_id=wx92782ef90ebc836d/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js") with tag="影视飓风 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png"

cron "55 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js") with tag="影视飓风签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% h5.youzan.com

[Script]
影视飓风 Cookie = type=http-request,pattern=^https:\/\/h5\.youzan\.com\/wscump\/checkin\/get_activity_by_yzuid_v2\.json\?.*app_id=wx92782ef90ebc836d,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png

影视飓风签到 = type=cron,cronexp=55 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png
```

## Quantumult X

```ini
[MITM]
hostname = h5.youzan.com

[rewrite_local]
^https:\/\/h5\.youzan\.com\/wscump\/checkin\/get_activity_by_yzuid_v2\.json\?.*app_id=wx92782ef90ebc836d url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js

[task_local]
55 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js, tag=影视飓风签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 影视飓风签到
      cron: '55 8 * * *'
      timeout: 60

http:
  mitm:
    - "h5.youzan.com"
  script:
    - match: ^https:\/\/h5\.youzan\.com\/wscump\/checkin\/get_activity_by_yzuid_v2\.json\?.*app_id=wx92782ef90ebc836d
      name: 影视飓风 Cookie
      type: request
      require-body: false

script-providers:
  影视飓风签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-08 | 初版，基于影视飓风 Club 小程序抓包 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |
