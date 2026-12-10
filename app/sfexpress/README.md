<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png" width="80" alt="顺丰速运" />
</p>

# 顺丰速运

> 🧪 待验证

顺丰速运 App 会员每日签到，并自动完成积分任务里能直接完成的点击、浏览任务，一次领取全部任务积分。要寄件、要在 App 里实际设置的任务会跳过；积分抽奖要花积分，不参与。

## 文件

- `sfexpress.js` — 既是重写抓 Cookie 也是 cron 签到，根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置，开启重写脚本 + cron
2. 打开顺丰速运 App →「我的」→ 点会员 / 积分入口
3. 收到 `✅ 顺丰速运 Cookie 获取成功` 通知即抓取成功
4. cron 会按计划自动签到并做任务

## Loon

```ini
[MITM]
hostname = ccsp-egmas.sf-express.com

[Script]
request if ${url} ~= /^https:\/\/ccsp-egmas\.sf-express\.com\/cx-app-member\/member\/app\/user\/universalSign/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js") with tag="顺丰速运 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png", requires_body=true

cron "45 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js") with tag="顺丰速运签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% ccsp-egmas.sf-express.com

[Script]
顺丰速运 Cookie = type=http-request,pattern=^https:\/\/ccsp-egmas\.sf-express\.com\/cx-app-member\/member\/app\/user\/universalSign,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png

顺丰速运签到 = type=cron,cronexp=45 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png
```

## Quantumult X

```ini
[MITM]
hostname = ccsp-egmas.sf-express.com

[rewrite_local]
^https:\/\/ccsp-egmas\.sf-express\.com\/cx-app-member\/member\/app\/user\/universalSign url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js

[task_local]
45 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js, tag=顺丰速运签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 顺丰速运签到
      cron: '45 8 * * *'
      timeout: 60

http:
  mitm:
    - "ccsp-egmas.sf-express.com"
  script:
    - match: ^https:\/\/ccsp-egmas\.sf-express\.com\/cx-app-member\/member\/app\/user\/universalSign
      name: 顺丰速运 Cookie
      type: request
      require-body: true

script-providers:
  顺丰速运签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-06 | 初版，基于顺丰速运 App 9.98.0 抓包：每日签到 + 积分任务 |
| 2026-12-06 | 签到结果的完整内容会同步到签到战报，在战报页点开这一行就能看到 |
| 2026-12-06 | 通知改成「结论 + 每项一行」，汇总里显示奖励和连签天数 |
| 2026-12-07 | 一次运行弹多条通知时，签到战报里能看到全部内容 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |

