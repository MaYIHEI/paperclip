<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/baidunetdisk.png" width="80" alt="百度网盘" />
</p>

# 百度网盘

百度网盘会员成长值每日签到 + 每日答题,助力 SVIP 升级。

## 文件

- `baidunetdisk.js` — 既是重写抓 cookie 也是 cron 签到,根据 `$request` 是否存在区分

## 使用步骤

1. 按下方对应平台配置,开启重写脚本 + cron
2. 打开百度网盘 APP →「我的」→ 进入「签到 / 会员」页面,停留 1 秒
3. 收到 `✅ 百度网盘 Cookie 获取成功` 通知即抓取成功
4. cron 会按计划自动签到 + 答题(都加会员成长值)

## Loon

```ini
[MITM]
hostname = pan.baidu.com

[Script]
request if ${url} ~= /^https:\/\/pan\.baidu\.com\/coins\/taskcenter\/signinlist/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/baidunetdisk/baidunetdisk.js") with tag="百度网盘 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/baidunetdisk.png"

cron "15 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/baidunetdisk/baidunetdisk.js") with tag="百度网盘签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/baidunetdisk.png"
```

## Surge

```ini
[MITM]
hostname = pan.baidu.com

[Script]
百度网盘 Cookie = type=http-request,pattern=^https:\/\/pan\.baidu\.com\/coins\/taskcenter\/signinlist,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/baidunetdisk/baidunetdisk.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/baidunetdisk.png

百度网盘签到 = type=cron,cronexp=15 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/baidunetdisk/baidunetdisk.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/baidunetdisk.png
```

## Quantumult X

```ini
[MITM]
hostname = pan.baidu.com

[rewrite_local]
^https:\/\/pan\.baidu\.com\/coins\/taskcenter\/signinlist url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/baidunetdisk/baidunetdisk.js

[task_local]
15 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/baidunetdisk/baidunetdisk.js, tag=百度网盘签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/baidunetdisk.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 百度网盘签到
      cron: '15 8 * * *'
      timeout: 60

http:
  mitm:
    - "pan.baidu.com"
  script:
    - match: ^https:\/\/pan\.baidu\.com\/coins\/taskcenter\/signinlist
      name: 百度网盘 Cookie
      type: request
      require-body: false

script-providers:
  百度网盘签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/baidunetdisk/baidunetdisk.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-06-24 | 初版,基于百度网盘抓包验证 |
| 2026-06-26 | 改为会员成长值签到 + 每日答题(纯 Cookie,免风控);移除金币中心方案;签到实测通过 |
| 2026-10-15 | 记录每次签到结果,可用「[Cookie 体检](../summary/)」一条通知查看是否需要重新抓取 |
| 2026-10-27 | 签到结果按签到状态协议 v1 记录,并登记到公共索引,供签到汇总和桌面小组件读取 |
| 2026-10-28 | 新增补签入口,配合签到合集插件,桌面小组件可以一键现跑一次签到 |
| 2026-10-28 | 签到记录里带上会员成长值,供签到汇总和桌面小组件显示 |
| 2026-10-28 | 当天重复运行时,保留早上的奖励记录并补上本次查到的资产等信息 |
| 2026-12-07 | 签到结果的完整内容会同步到签到战报，在战报页点开这一行就能看到 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天 |

## 已知限制

- **本脚本只做「会员成长值签到」这一套**:它与 APP「金币中心签到」是**两套独立系统、各自连签**(不冲突、可同时签);金币中心那条(成长值更高)受风控限制,脚本做不了,需手动开 APP 完成

## 致谢

- 会员成长值签到 / 每日答题的接口与流程,参考社区青龙签到项目:
  - [qd-today/templates #459](https://github.com/qd-today/templates/issues/459)
  - [Sitoi/dailycheckin](https://github.com/Sitoi/dailycheckin)
