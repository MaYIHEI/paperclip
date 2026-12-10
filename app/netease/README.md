<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png" width="80" alt="网易云" />
</p>

# 网易云

> 🧪 待验证

网易云音乐 App 每日领云贝：云贝签到、VIP 签到、听歌任务、浏览/分享任务、红包雨、刮刮乐/翻卡/扭蛋免费抽奖、预约领云贝。看广告才给的次数不碰。

## 文件

- `netease.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 打开网易云音乐 App → 进「云贝中心」
3. 收到 `✅ 网易云 Cookie 获取成功` 通知即抓取成功
4. cron 每天 9:05、13:05、17:05、21:05、23:05 各跑一次：红包雨分 5 个时段，每个时段的次数在对应那次领完；其余任务第一次就做完，后面几次自动跳过
5. 多个账号：在 App 里退出登录、换另一个账号登录，再进一次「云贝中心」，通知显示「已添加账号」即可；同一账号重抓会覆盖旧的。所有账号一起签到，通知里每个账号一段

## Loon

```ini
[MITM]
hostname = interface3.music.163.com

[Script]
request if ${url} ~= /^https:\/\/interface3\.music\.163\.com\/x?eapi\/new\/yunbei\/task\/list\/all/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js") with tag="网易云 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png"

cron "5 9,13,17,21,23 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js") with tag="网易云签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png", timeout=180
```

## Surge

```ini
[MITM]
hostname = %APPEND% interface3.music.163.com

[Script]
网易云 Cookie = type=http-request,pattern=^https:\/\/interface3\.music\.163\.com\/x?eapi\/new\/yunbei\/task\/list\/all,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png

网易云签到 = type=cron,cronexp=5 9\,13\,17\,21\,23 * * *,timeout=180,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png
```

## Quantumult X

```ini
[MITM]
hostname = interface3.music.163.com

[rewrite_local]
^https:\/\/interface3\.music\.163\.com\/x?eapi\/new\/yunbei\/task\/list\/all url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js

[task_local]
5 9,13,17,21,23 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js, tag=网易云签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 网易云签到
      cron: '5 9,13,17,21,23 * * *'
      timeout: 180

http:
  mitm:
    - "interface3.music.163.com"
  script:
    - match: ^https:\/\/interface3\.music\.163\.com\/x?eapi\/new\/yunbei\/task\/list\/all
      name: 网易云 Cookie
      type: request
      require-body: false

script-providers:
  网易云签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-09 | 初版，基于网易云音乐 App 9.6.41 抓包 |
| 2026-12-09 | 听歌、红包雨、抽奖之间加随机间隔，签到超时放宽到 180 秒 |
| 2026-12-10 | 支持多账号：按账号分别抓取和签到，原来抓的账号不用重抓 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天（多账号时按最近一次抓到新 Cookie 算） |

## 已知限制

- 浏览会员中心、分享歌曲两个任务如果没自动完成，通知里会提示，需要在 App 里手动做一次

## 致谢

- 请求加密算法，以及云贝签到、VIP 签到、听歌任务、抽奖等接口参考 [NeteaseCloudMusicApiEnhanced/api-enhanced](https://github.com/NeteaseCloudMusicApiEnhanced/api-enhanced)（MIT）
