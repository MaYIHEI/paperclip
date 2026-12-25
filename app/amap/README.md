<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png" width="80" alt="高德地图" />
</p>

# 高德地图

> 🧪 待验证

高德地图 App 打车「福利中心」每日签到领里程（连签奖励更多），顺带领会员成长值，通知带里程余额。

## 文件

- `amap.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` / `$response` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 打开高德地图 App → 打车 → 进「福利中心」，收到 `✅ 高德地图 Cookie 获取成功`（签到和里程余额）
3. 再进「我的」，点头像旁边的会员等级小字进会员页，收到 `✅ 高德地图 Cookie 获取成功`（成长值签到）
4. cron 每天 9:10 自动签到；通知里提示「请求已过期」时，按提示重进对应页面即可

## Loon

```ini
[MITM]
hostname = m5.amap.com, m5-zb.amap.com

[Script]
response if ${url} ~= /^https:\/\/m5(-zb)?\.amap\.com\/ws\/yuece\/openapi\/activity\/current\/query/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js") with tag="高德地图 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png", requires_body=true
request if ${url} ~= /^https:\/\/m5(-zb)?\.amap\.com\/ws\/(vip\/marketing-center\/member-card|user\/mileage\/signin\/calendar|member\/growth-value\/auto\/receive)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js") with tag="高德地图 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png", requires_body=true

cron "10 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js") with tag="高德地图签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% m5.amap.com, m5-zb.amap.com

[Script]
高德地图 Cookie = type=http-response,pattern=^https:\/\/m5(-zb)?\.amap\.com\/ws\/yuece\/openapi\/activity\/current\/query,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png
高德地图 Cookie 2 = type=http-request,pattern=^https:\/\/m5(-zb)?\.amap\.com\/ws\/(vip\/marketing-center\/member-card|user\/mileage\/signin\/calendar|member\/growth-value\/auto\/receive),requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png

高德地图签到 = type=cron,cronexp=10 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/amap.png
```

## Quantumult X

```ini
[MITM]
hostname = m5.amap.com, m5-zb.amap.com

[rewrite_local]
^https:\/\/m5(-zb)?\.amap\.com\/ws\/yuece\/openapi\/activity\/current\/query url script-response-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js
^https:\/\/m5(-zb)?\.amap\.com\/ws\/(vip\/marketing-center\/member-card|user\/mileage\/signin\/calendar|member\/growth-value\/auto\/receive) url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/amap/amap.js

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
    - match: ^https:\/\/m5(-zb)?\.amap\.com\/ws\/(vip\/marketing-center\/member-card|user\/mileage\/signin\/calendar|member\/growth-value\/auto\/receive)
      name: 高德地图 Cookie
      type: request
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
| 2026-12-09 | 加入会员成长值签到和里程余额 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |
| 2026-12-13 | 修复成长值没签上时仍显示成功：现在会算失败并在签到战报里提醒 |
| 2026-12-25 | 成长值的抓取入口写清楚：「我的」头像旁的会员等级小字 |

## 已知限制

- 冬季活动任务和抽奖暂不支持

## 致谢

- 打车签到请求加密参考 [wf021325/qx](https://github.com/wf021325/qx) 的 `ampDache.js`
