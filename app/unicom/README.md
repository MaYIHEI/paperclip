<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png" width="80" alt="中国联通" />
</p>

# 中国联通

🧪 待验证

抓取中国联通 APP 的 Cookie,存进 BoxJS,给 [Scripting 移动组件](https://github.com/MaYIHEI/patch/tree/main/scripting/cmcc) 导入后查话费、流量和积分。暂时只抓 Cookie,不签到。

## 文件

- `unicom.js` — 抓 Cookie(重写脚本),支持多个号码
- Loon 插件见 [`loon/unicom`](../../loon/unicom/)

## 使用步骤

1. 按下方对应平台添加重写(含 MITM)
2. 在后台划掉「中国联通」APP 再重新打开(已登录状态下直接切回来不会触发抓取),等首页加载完
3. 收到 `✅ 中国联通 Cookie 获取成功` 即抓取成功;没登录过的用短信验证码登录一次也会抓到。通知里提示「划掉 APP 重开」时,说明只抓到了 Cookie,按提示再重开一次
4. 多个号码:在 APP 里切换账号,每个号码各抓一次,通知里会显示已保存几个号码
5. 打开 Scripting 移动组件导入 BoxJS 里的凭证即可;之后组件会自己续期,不用经常重抓,可以关掉重写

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
```

## Surge

```ini
[MITM]
hostname = %APPEND% m.client.10010.com, loginxhm.10010.com, loginxx.10010.com

[Script]
中国联通 Cookie = type=http-request,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
中国联通 Cookie 2 = type=http-response,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
中国联通 Cookie 3 = type=http-request,pattern=^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
```

## Quantumult X

```ini
[MITM]
hostname = m.client.10010.com, loginxhm.10010.com, loginxx.10010.com

[rewrite_local]
^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-response-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
```

## Stash

```yaml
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
```

## BoxJS

订阅 [Paperclip BoxJS](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/paperclip.boxjs.json) 后,在「中国联通」里能看到 `unicom_login`,每个号码一项。

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-10 | 🧪 初版:打开 APP 抓 Cookie,支持多号码,给 Scripting 移动组件用 |
| 2026-12-10 | 🧪 r2:修复 APP 已登录时重开抓不到 Cookie;没保存时也弹通知说明原因 |
| 2026-12-10 | 🧪 r3:进首页也能抓 Cookie(只有 Cookie 时提示划掉 APP 重开补全续期凭证);同号 10 分钟内不重复通知 |

## 已知限制

- 只抓 Cookie,不签到
- 重写开着时,移动组件自己续期也会被抓到并弹一次「获取成功」,属正常;不想看到可以抓完关掉重写
