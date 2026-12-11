# 贡献规范

本仓库采用 **"一脚本一文件夹"** 的组织方式,任何新增脚本/规则/插件请遵循以下规范。

---

## 📁 文件夹结构

每个脚本应该是一个独立子目录,放在对应的分类目录下:

```
<分类>/
├── README.md           ← 分类索引(已有,只需更新表格)
└── <脚本名>/           ← 新建这个文件夹
    ├── <脚本名>.js     ← 脚本主体
    └── README.md       ← 该脚本的详细文档
```

例如新增小程序脚本 `jd`(京东):

```
miniprogram/
├── README.md           ← 在表格里加一行 jd
└── jd/
    ├── jd.js
    └── README.md
```

如脚本包含独立的 cookie 抓取脚本,统一用 **点号风格** 命名(见下方"命名规范"):

```
miniprogram/jd/
├── jd.js
├── jd.cookie.js
└── README.md
```

---

## 📝 添加步骤

### 1. 创建脚本目录

在对应分类下创建目录,放入脚本文件:

```
miniprogram/jd/jd.js
```

### 2. 写脚本 README

在脚本目录下创建 `README.md`,**直接复制下方模板**填写。

### 3. 更新分类索引

打开分类目录的 README(如 `miniprogram/README.md`),在脚本清单表格里追加一行:

```markdown
| [`jd/`](./jd/) | 京东 - 每日签到 | ✅ 维护中 |
```

### 4. 提交

commit message 建议:

```
feat: 新增 jd 脚本(京东每日签到)
```

---

## 📄 脚本 README 模板

直接复制下面这段,把所有 `<...>` 占位符替换成实际值。
**章节顺序固定**:图标预览 → 标题 → 简介 → 文件 → 使用步骤 → Loon → Surge → Quantumult X → Stash → 维护记录 → 已知限制 →(致谢,仅改造他人脚本时保留)。

> **README 只面向普通用户,只写「怎么用」。** 逆向过程、签名算法、密钥/盐/appSecret、接口路径、ret 码、解包/反汇编等实现原理**一律不写进 README,也不写进 `.js` 头注释** —— 这些放本地 `project.md`(被 git ignore,不进公开仓库)。用户相关的配置开关放 `BoxJS 参数` 表、注意事项放 `已知限制`。原因:① 公开仓库晒逆向成果/密钥等于免费送出破解口子;② 对用户是噪音。这是所有脚本(含每个新脚本)的默认规范,新建时就这么写,别先写满再删。

````markdown
<p align="center">
  <img src="<pin 图标 URL>" width="80" alt="<显示名>" />
</p>

# <显示名>

<一句话功能介绍:签到/领券,送什么>。

## 文件

- `<脚本名>.js` — <脚本主体说明;单脚本架构则注明"既是重写抓 cookie 也是 cron 签到,根据 `$request` 是否存在区分">
- `<脚本名>.cookie.js` — <如有独立 cookie 抓取脚本则保留此行,否则删掉>

## 使用步骤

1. 按下方对应平台配置,开启重写脚本 + cron
2. 打开 <小程序名 / APP 名> → 进入 <触发页面>,触发 <触发接口>
3. 收到 `✅ <显示名> Cookie 获取成功` 通知即抓取成功
4. cron 会按计划自动签到

## Loon

```ini
[MITM]
hostname = <域名>

[Script]
request if ${url} ~= /<重写正则>/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/<分类>/<脚本名>/<脚本名>.js") with tag="<显示名> Cookie", img_url="<pin 图标 URL>"

cron "0 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/<分类>/<脚本名>/<脚本名>.js") with tag="<显示名>签到", img_url="<pin 图标 URL>"
```

## Surge

```ini
[MITM]
hostname = <域名>

[Script]
<显示名> Cookie = type=http-request,pattern=<重写正则>,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/<分类>/<脚本名>/<脚本名>.js,img-url=<pin 图标 URL>

<显示名>签到 = type=cron,cronexp=0 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/<分类>/<脚本名>/<脚本名>.js,img-url=<pin 图标 URL>
```

## Quantumult X

```ini
[MITM]
hostname = <域名>

[rewrite_local]
<重写正则> url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/<分类>/<脚本名>/<脚本名>.js

[task_local]
0 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/<分类>/<脚本名>/<脚本名>.js, tag=<显示名>签到, img-url=<pin 图标 URL>, enabled=true
```

## Stash

```yaml
cron:
  script:
    - name: <显示名>签到
      cron: '0 9 * * *'
      timeout: 60

http:
  mitm:
    - "<域名>"
  script:
    - match: <重写正则>
      name: <显示名> Cookie
      type: request
      require-body: false

script-providers:
  <显示名>签到:
    url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/<分类>/<脚本名>/<脚本名>.js
    interval: 86400
```

## 维护记录

| 日期 | 变更 |
|---|---|
| YYYY-MM-DD | 初版 / 适配 / 修复 |

## 已知限制

- <列出已知问题、token 有效期、需手动刷新的场景等>

## 致谢

- 原作者:[@xxx](链接)
````

> **图标(img-url / 预览)**:
> - URL 用 `refs/heads/main/`(不是裸 `main/`),指向 `pin` 仓库:`https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/<分类>/<图标名>.png`
> - **pin 图标名可能和脚本目录名不一样**(如 `ppmt` → `popmart.png`、`weibotalk` → `weibo.png`),写之前先看 `pin/app/README.md` 清单,别重复造图标
>
> **致谢段**:只有基于他人脚本改造、参考别人思路时才写。**自研脚本整段删掉**,不要写"自研"占位——空段比"致谢自己"自然。

---

## 🧩 脚本头部规范

`.js` 脚本头部统一格式,新脚本直接套骨架改占位符(以最新的 `tenvideo` 为准)。

### 主脚本头部

```js
/**
 * <显示名> · <一句话功能,送什么>
 *
 * 抓取:<打开哪个 APP/小程序 → 进哪页 → 触发什么 → 抓什么凭据>
 * 签到:cron <做什么>(<可选提示;细节见 README>)
 *
 * @Author: <自研写 MaYIHEI <url>;改造他人脚本写原作者,带 @>
 * @Modifier: MaYIHEI <https://github.com/MaYIHEI/paperclip>   // 仅改造他人脚本时加,自研删掉
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: YYYY-MM-DD
 *
 * ===== Loon =====
 * ...(4 段平台配置,与本脚本 README 的四平台逐字一致)
 * ===== Surge =====   ===== Quantumult X =====   ===== Stash =====
 */

const $ = new Env("<显示名>");

const SCRIPT_VERSION = "YYYY-MM-DD.r1"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);
```

### cookie 副脚本头部

与主脚本差异:标题固定 `<显示名> · Cookie 抓取`、**无 `SCRIPT_VERSION`**、**只有抓取行(无签到行)**。

### 规则要点

- **描述区两行对仗**:`抓取:` + `签到:`(全角冒号)。**需要抓多个 Cookie**(去两个页分别抓)时写 `抓取①:` / `抓取②:` 分步,**主脚本和 cookie 脚本都要写清每步**(见 `mihoyo` / `weibotalk`)
- **日期**只用 `@Updated`(`YYYY-MM-DD`);署名:原作者带 `@` 前缀,MaYIHEI 用 `<尖括号>`,`@Modifier` 仅改造他人脚本时加
- **`SCRIPT_VERSION`**:主脚本必带 + 首行 `$.log` 打印;cookie 副脚本不带(版本归主脚本)
- **4 段平台配置注释保留在头部**,与 README 的四平台逐字一致(精简 = 把实现原理移本地 project.md,**不进 README、不进头注释**,不删配置)
- **Loon 只用新语法**(Loon 3.5.1(983)+ Script v2):`request|response if ${url} ~= /正则/i then script("URL") with tag="…", img_url="…"`、`cron "0 9 * * *" then script("URL") with …`;选项用下划线(`requires_body`),`tag`/`img_url` 加双引号;不再写 `script-path=` / `http-request` / `argument=[{x}]` / `enable={x}` 旧写法。插件参数用 `script("URL", {${a}, ${b}})`、`with enable=${x}`。同一请求只会命中一个 request(或 response)脚本,同 URL 的两条抓取要合并
- **入口判断**统一 `if (typeof $request !== "undefined")`(双引号、`!==`);**若是 http-response 抓取**(读 `$response.body`,如 `wedome` / `casetify`)则判 `$response`,不要改成 `$request`

---

## 🔔 通知与签到战报规范

同一次签到的结果有三处显示，各管各的详细程度：

| 在哪看 | 显示什么 | 内容来自 |
|---|---|---|
| 脚本单独运行的通知 | **详细**：每项一行 | 脚本自己的 `$.msg` |
| 11:30 签到汇总通知 / 签到战报收起的那一行 | **摘要**：一句话 | 状态记录的 `msg` |
| 签到战报点开这一行 | **详细**：和单独运行的通知一样 | 通知原文，自动存进 `<id>_detail` |

### 详细通知（`$.msg`）

- 标题：脚本显示名。副标题：一句结论，如 `✅ 签到成功`、`✨ 今日已签到`、`🚫 Cookie 已失效`、`❌ 运行异常`
- 正文：一项一行，开头用 `✅` 成功、`⚠️` 部分没拿到、`❌` 失败、`ℹ️` 说明，写成 `项目:结果`，如 `✅ 每日签到:成功 积分+1`
- 积分、余额这类数字放最后一行

### 摘要（状态记录 `msg`）

- 一句话，写**这次拿到了什么**：每项奖励用 ` · ` 隔开，如 `+5 米金 · 连签 18 天`、`每日签到 1天会员/积分+1 · 天天抽奖 1积分`；只看汇总通知的人要能知道拿到了什么，所以写奖励，不要只写「5 项成功」这种数量
- 没拿到奖励的项目不写，有没完成的放最后点名，如 `· 没完成:限量爆款`；不要写「签到成功」前缀；尽量 50 字以内，太长的明细留给详细通知
- 失败写原因，如 `登录已失效`；积分余额填 `asset` 字段，不要塞进 `msg`
- 用 [签到状态协议](docs/checkin-protocol.md) 的 `checkinReport` 写入

### 详细内容自动同步到战报

把「统一通知」那一行换成下面这段（`<id>` 换成脚本 id），脚本每次签到弹的通知会自动存一份给战报，不用另外写；抓 Cookie 时不存。同一天再跑只得到「今日已签」时（`saveStatus` 用 `keepReward` 保留了上次的奖励），战报也继续显示上次那份明细：

```js
$.merge = typeof $argument === "object" && !!$argument && $argument.merge === true;
// 签到明细:签到时把要弹的通知原文存进 <id>_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("<id>_detail"), st = get("<id>_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "<id>_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}
```

### 新签到脚本接入清单

1. 签到结束用 `checkinReport` 写状态（`s` / `msg` / `asset`，能算出来再写 `exp`），登记里带 `run`（立即签到地址）和 `open`（打开 App）；抓取存 Cookie 时，Cookie 和已存的不一样就写 `<id>_ck`（抓取时间，战报显示 Cookie 已用几天）
2. 「统一通知」那一行用上面的片段
3. `app/summary/summary.js`：`SCRIPTS` 加 `[显示名, "<id>_status"]`；`COOKIE_KEYS` 加这个脚本「清除 Cookie」时会删的键（靠账号密码登录的不加）
4. 签到合集插件加开关、定时和立即签到规则，并把新开关 `${<id>}` 同时加进「签到汇总」定时和「签到战报」两条规则的参数里（漏了的话汇总或战报会当它关着、不显示）；Cookie 抓取合集加抓取规则
5. 改完 Loon 的签到合集或 Cookie 抓取合集，跑一次 `node tools/gen-platforms.js`，重新生成 Surge 两个模块和 Quantumult X 任务仓库，和插件一起提交（不要手改生成出来的文件）。新开关还要放一张 144×144 的图标到 `qx/icons/<开关名>.png`（QX 任务仓库显示不了更大的图），macOS 上：`curl -sL <图标地址> -o qx/icons/<开关名>.png && sips -z 144 144 qx/icons/<开关名>.png`；缺了生成脚本会报错

## 🏷️ 状态徽章约定

清单表格里"状态"列建议使用以下徽章:

| 徽章 | 含义 |
|---|---|
| ✅ 维护中 | 当前可用,定期验证 |
| 🧪 待验证 | 新增/改造完成,token 时效与稳定性尚未实测 |
| ⚠️ 待修 | 已知问题,暂未修复 |
| ❌ 已失效 | 接口下线或风控,无法使用 |
| 🔜 计划中 | 占位,尚未开发 |
| 📦 已归档 | 不再维护,仅保留历史 |

---

## 🧹 命名规范

- **脚本目录与文件名**:全小写,英文单词或缩写,如 `ppmt` / `jd` / `meituan`
- **单一标识**不使用空格、驼峰、下划线、连字符,直接小写连写,如 `weibotalk`
- **副文件命名(cookie/api/sub-module 等)用点号**: `<脚本名>.<role>.js`
  - 例: `weibotalk.cookie.js` / `mihoyo.cookie.js` / `huisheng.cookie.js`
  - 不要用下划线(`xxx_cookie.js`)或连字符(`xxx-cookie.js`)
- README 标题可以用中文 + emoji,但**路径必须全英文**
- **脚本 tag 命名**:
  - 抓 cookie 重写脚本: `<显示名> Cookie`（中文名与 Cookie 之间一个空格）
  - cron 签到脚本: `<显示名>签到`（纯中文直接拼接,不加空格）
  - `<显示名>` 优先用用户熟悉的简称(如「有品」而非「小米有品」),4 字以内为宜
  - 不要用 `#` 后缀、`获取token`、`抓token`、纯裸名等旧风格

---

## 📋 Commit Message 约定

简单遵守 conventional commits:

| 类型 | 用途 | 示例 |
|---|---|---|
| `feat` | 新增脚本/功能 | `feat: 新增 jd 脚本(京东每日签到)` |
| `fix` | 修复 bug | `fix(ppmt): 修复 phone_num.length 异常` |
| `docs` | 仅改文档 | `docs(ppmt): 更新已知限制说明` |
| `refactor` | 重构(行为不变) | `refactor: 拆分到独立子目录` |
| `chore` | 杂项(依赖、配置) | `chore: 更新 .gitignore` |
