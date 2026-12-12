<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png" width="80" alt="中国联通" />
</p>

# 中国联通

🧪 待验证

中国联通 APP 每日签到领话费红包,顺带完成签到页的浏览任务、领取月签有礼,支持多个号码。抓到的 Cookie 也可以给 [Scripting 三网组件](https://github.com/MaYIHEI/patch/tree/main/scripting/sanwang) 导入,查话费、流量和积分。

## 文件

- `unicom.js` — 既是重写抓 Cookie 也是 cron 签到,支持多个号码
- Loon 插件见 [`loon/unicom`](../../loon/unicom/)

## 使用步骤

1. 按下方对应平台添加重写(含 MITM)和 cron
2. 在后台划掉「中国联通」APP 再重新打开(已登录状态下直接切回来不会触发抓取),等首页加载完
3. 收到 `✅ 中国联通 Cookie 获取成功` 即抓取成功;没登录过的用短信验证码登录一次也会抓到。通知里提示「划掉 APP 重开」时,说明只抓到了 Cookie,按提示再重开一次
4. 多个号码:在 APP 里切换账号,每个号码各抓一次,通知里会显示已保存几个号码
5. cron 每天 9:30 自动签到;Cookie 过期时脚本会自己续期,一般不用重抓,抓完可以关掉重写
6. 用 Scripting 移动组件的话,在组件里导入 BoxJS 里的 Cookie 即可

## Loon

推荐导入插件:

```
https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/unicom/unicom.lpx
```

或手动添加:

```ini
[MITM]
hostname = m.client.10010.com, loginxhm.10010.com, loginxx.10010.com

[Script]
request if ${url} ~= /^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png", requires_body=true
response if ${url} ~= /^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png", requires_body=true
request if ${url} ~= /^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png"
cron "30 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png"
```

## Surge

```ini
[MITM]
hostname = %APPEND% m.client.10010.com, loginxhm.10010.com, loginxx.10010.com

[Script]
中国联通 Cookie = type=http-request,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
中国联通 Cookie 2 = type=http-response,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
中国联通 Cookie 3 = type=http-request,pattern=^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
中国联通签到 = type=cron,cronexp=30 9 * * *,timeout=120,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
```

## Quantumult X

```ini
[MITM]
hostname = m.client.10010.com, loginxhm.10010.com, loginxx.10010.com

[rewrite_local]
^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-response-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js

[task_local]
30 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js, tag=中国联通签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: 中国联通签到
      cron: '30 9 * * *'
      timeout: 120

http:
  mitm:
    - "m.client.10010.com"
    - "loginxhm.10010.com"
    - "loginxx.10010.com"
  script:
    - match: ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm
      name: 中国联通 Cookie
      type: request
      require-body: true
    - match: ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm
      name: 中国联通 Cookie
      type: response
      require-body: true
    - match: ^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven
      name: 中国联通 Cookie
      type: request
      require-body: false

script-providers:
  中国联通 Cookie:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
    interval: 86400
  中国联通签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
    interval: 86400
```

## BoxJS

订阅 [Paperclip BoxJS](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/paperclip.boxjs.json) 后,在「中国联通」里能看到 `unicom_login`,每个号码一项;另有「清除 Cookie」和「调试模式」两个开关。

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-10 | 🧪 初版:打开 APP 抓 Cookie,支持多号码,给 Scripting 移动组件用 |
| 2026-12-10 | 🧪 r2:修复 APP 已登录时重开抓不到 Cookie;没保存时也弹通知说明原因 |
| 2026-12-10 | 🧪 r3:进首页也能抓 Cookie(只有 Cookie 时提示划掉 APP 重开补全续期凭证);同号 10 分钟内不重复通知 |
| 2026-12-10 | 🧪 r4:加每日签到、浏览任务、月签有礼,通知里显示本月话费红包和积分;Cookie 过期自动续期;接入签到合集与签到汇总 |
| 2026-12-10 | 🧪 r5:日志里签到结果不再重复打印两遍 |
| 2026-12-11 | 抓到新 Cookie 时记下抓取时间，签到战报里显示 Cookie 已用几天、失效时用了几天（多账号时按最近一次抓到新 Cookie 算） |

## 已知限制

- 重写开着时,移动组件自己续期也会被抓到并弹一次「获取成功」,属正常;不想看到可以抓完关掉重写

## 致谢

Cookie 抓取与自动续期参考了以下社区项目,感谢作者的分享:

- [shui1iao/egern-unicom](https://github.com/shui1iao/egern-unicom)
- [Timkeltis/ChinaUnicom-Scripting](https://github.com/Timkeltis/ChinaUnicom-Scripting)
- [IBL3ND/module](https://github.com/IBL3ND/module)
