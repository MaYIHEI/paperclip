<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png" width="80" alt="高德地图" />
</p>

# 高德地图

> 🧪 待验证

高德地图 App 打车「福利中心」每日签到领里程，连签奖励更多。

## 文件

- `amap.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$response` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 打开高德地图 App → 打车 → 进「福利中心」
3. 收到 `✅ 高德地图 Cookie 获取成功` 通知即抓取成功
4. cron 每天 9:10 自动签到

## Loon

```ini
[MITM]
hostname = m5.amap.com, m5-zb.amap.com

[Script]
response if ${url} ~= /^https:\/\/m5(-zb)?\.amap\.com\/ws\/yuece\/openapi\/activity\/current\/query/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js") with tag="高德地图 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png", requires_body=true

cron "10 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js") with tag="高德地图签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% m5.amap.com, m5-zb.amap.com

[Script]
高德地图 Cookie = type=http-response,pattern=^https:\/\/m5(-zb)?\.amap\.com\/ws\/yuece\/openapi\/activity\/current\/query,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png

高德地图签到 = type=cron,cronexp=10 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png
```

## Quantumult X

```ini
[MITM]
hostname = m5.amap.com, m5-zb.amap.com

[rewrite_local]
^https:\/\/m5(-zb)?\.amap\.com\/ws\/yuece\/openapi\/activity\/current\/query url script-response-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js

[task_local]
10 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js, tag=高德地图签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 高德地图签到
      cron: '10 9 * * *'
      timeout: 60

http:
  mitm:
    - "m5.amap.com"
    - "m5-zb.amap.com"
  script:
    - match: ^https:\/\/m5(-zb)?\.amap\.com\/ws\/yuece\/openapi\/activity\/current\/query
      name: 高德地图 Cookie
      type: response
      require-body: true

script-providers:
  高德地图签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-09 | 初版，基于高德地图 App 17.06 抓包 |

## 致谢

- 打车签到请求加密参考 [wf021325/qx](https://github.com/wf021325/qx) 的 `ampDache.js`
