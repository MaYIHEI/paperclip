/**
 * 腾讯视频 · VIP 每日签到(V力值)
 *
 * 抓取:微信开「腾讯视频」小程序(或 Safari 登录 v.qq.com),抓 cookie
 * 签到:cron 自动续期后签到
 *
 * @Author: @WowYiJiu
 * @Modifier: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = pbaccess.video.qq.com, vip.video.qq.com
 * [Script]
 * request if ${url} ~= /^https:\/\/pbaccess\.video\.qq\.com\//i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/tenvideo/tenvideo.js") with tag="腾讯视频 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/tenvideo.png"
 * cron "10 0 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/tenvideo/tenvideo.js") with tag="腾讯视频签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/tenvideo.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = pbaccess.video.qq.com, vip.video.qq.com
 * [Script]
 * 腾讯视频 Cookie = type=http-request,pattern=^https:\/\/pbaccess\.video\.qq\.com\/,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/tenvideo/tenvideo.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/tenvideo.png
 * 腾讯视频签到 = type=cron,cronexp=10 0 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/tenvideo/tenvideo.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/tenvideo.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = pbaccess.video.qq.com, vip.video.qq.com
 * [rewrite_local]
 * ^https:\/\/pbaccess\.video\.qq\.com\/ url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/tenvideo/tenvideo.js
 * [task_local]
 * 10 0 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/tenvideo/tenvideo.js, tag=腾讯视频签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/tenvideo.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 腾讯视频签到
 *       cron: '10 0 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "pbaccess.video.qq.com"
 *     - "vip.video.qq.com"
 *   script:
 *     - match: ^https:\/\/pbaccess\.video\.qq\.com\/
 *       name: 腾讯视频 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   腾讯视频签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/tenvideo/tenvideo.js
 *     interval: 86400
 */

const $ = new Env("腾讯视频");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 tenvideo_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("tenvideo_detail"), st = get("tenvideo_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "tenvideo_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/tenvideo 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("tenvideo_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-11.r2"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const CK = "tenvideo_cookie"; // 完整 cookie(含 vqq_refresh_token 等),刷新后滚动更新

// 用小程序的账号刷新接口(只需 vuid/vusession/vurefresh,不要 qimei,网页/小程序 cookie 都适用)
const REFRESH_URL = "https://pbaccess.video.qq.com/trpc.anywhere_door.account.Account/Refresh?vplatform=5";
const CHECKIN_URL = "https://vip.video.qq.com/rpc/trpc.new_task_system.task_system.TaskSystem/CheckIn?rpc_data=%7B%7D";
const UA =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

$.messages = [];

// ============ Cookie 抓取(rewrite 模式)============

// 登录态下 pbaccess.video.qq.com 的请求带齐 vqq_refresh_token / openid / vusession / _qimei_* 等
function captureAuth() {
    try {
        if ($request.method === "OPTIONS") return;
        const cookie = normalizeCookie(lowerKeys($request.headers)["cookie"]);
        const hasRT = /vqq_refresh_token=/.test(cookie);
        $.log(`[capture] 触发 ${($request.url || "").split("?")[0]} cookie长度=${cookie.length} refresh_token=${hasRT ? "有" : "无"}`);
        if (hasRT) {
            const ckChanged = ((($.getdata(CK) || "").match(/vqq_refresh_token=([^;]+)/) || [])[1]) !== (cookie.match(/vqq_refresh_token=([^;]+)/) || [])[1];
            $.setdata(cookie, CK);
            if (ckChanged) $.setdata(String(Date.now()), "tenvideo_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
            $.setdata("", "tenvideo_status"); // 新 Cookie 待签到验证,先撤掉旧的体检结果
            $.msg($.name, "✅ 腾讯视频 Cookie 获取成功", "可关掉网页,cron 自动签到");
            return;
        }
        // 仅看 Warning 日志也能确认"到底触发没":触发但没 refresh_token 时节流通知一次
        const now = Date.now();
        if (now - +($.getdata("tenvideo_cap_ts") || 0) > 8000) {
            $.setdata(String(now), "tenvideo_cap_ts");
            $.msg($.name, "⏳ 抓到请求但没 refresh_token", "确认已登录 + 用桌面版网站,换会员页刷新再试");
        }
    } catch (e) {
        $.log(`[ERROR] 抓取异常: ${e}`);
    }
}

// ============ 签到(先刷新 vusession 再 CheckIn)============

async function checkin() {
    let cookie = $.getdata(CK);
    if (!cookie) {
        saveStatus("none", "未抓取 Cookie");
        throw new Error(`[${SCRIPT_VERSION}] 未配置 Cookie,请先登录 v.qq.com 抓取`);
    }

    // 1) Account/Refresh:用 refresh_token 换新 vusession(vusession 仅 2 小时)
    const vuid = getCookieVal(cookie, "vqq_vuserid") || getCookieVal(cookie, "v_vuserid");
    const vusession = getCookieVal(cookie, "vqq_vusession") || getCookieVal(cookie, "v_vusession");
    const vurefresh = getCookieVal(cookie, "vqq_refresh_token") || getCookieVal(cookie, "v_t_refresh_token");
    $.log(`[检测] 版本=${SCRIPT_VERSION}  vuid=${vuid || "空"}  vusession=${vusession ? "有" : "无"}  refresh_token=${vurefresh ? "有" : "无"}`);
    if (!vurefresh) {
        saveStatus("cookie", "Cookie 缺 refresh_token");
        throw new Error(`[${SCRIPT_VERSION}] cookie 缺 refresh_token,重抓`);
    }

    const body = JSON.stringify({ vuid: Number(vuid) || vuid, vusession: vusession, vurefresh: vurefresh });
    const rf = await req("POST", REFRESH_URL, cookie, body);
    debug(rf, "Account/Refresh");
    const rdata = (rf && (rf.data || rf)) || {};
    const newVusession = rdata.vusession;
    if (!newVusession) {
        saveStatus(rf ? "cookie" : "fail", rf ? "刷新登录态失败" : "请求异常");
        throw new Error(
            `[${SCRIPT_VERSION}] 刷新 vusession 失败: ${rf ? JSON.stringify(rf).slice(0, 180) : "无响应"}\n👉 重进腾讯视频小程序/网页抓 Cookie`
        );
    }
    // 用新 vusession + 新 refresh_token(若返回)更新 cookie;合并 Set-Cookie
    cookie = setCookieVal(cookie, "vqq_vusession", newVusession);
    cookie = setCookieVal(cookie, "v_vusession", newVusession);
    const newRefresh = rdata.vurefresh || rdata.refresh_token;
    if (newRefresh) {
        cookie = setCookieVal(cookie, "vqq_refresh_token", newRefresh);
        cookie = setCookieVal(cookie, "v_t_refresh_token", newRefresh);
    }
    cookie = mergeSetCookie(cookie, rf.headers);
    $.setdata(cookie, CK);
    $.log(`[刷新] 新 vusession 末8=${newVusession.slice(-8)}  refresh_token 滚动=${newRefresh ? "是" : "否"}`);

    // 2) CheckIn 签到
    const res = await req("GET", CHECKIN_URL, cookie, null);
    $.log(`[响应] ${res ? JSON.stringify(res).slice(0, 200) : "无响应"}`);
    const tag = `[${SCRIPT_VERSION}]`;
    if (res && res.ret === 0 && res.check_in_score != null) {
        saveStatus("ok", `+${res.check_in_score} V力值`);
        $.title = "✅ 签到成功";
        $.messages.push(`✅ 签到:+${res.check_in_score} V力值`);
    } else if (res && (res.ret === -2002 || /已签|already/i.test(res.err_msg || ""))) {
        saveStatus("ok", "今日已签到");
        $.title = "✨ 今日已签到";
        $.messages.push("✅ 签到:今日已签到");
    } else if (res && /not login|登录|token|auth|-1009|-10001/i.test(JSON.stringify(res))) {
        saveStatus("cookie", "签到鉴权失败");
        $.title = "🚫 Cookie 已失效";
        $.messages.push(`❌ 签到:鉴权失败(vusession 未被接受)`, `ℹ️ ${tag} ${JSON.stringify(res).slice(0, 160)}`);
    } else {
        saveStatus("fail", res ? `签到失败 ret=${res.ret}${res.err_msg || res.msg ? ` ${res.err_msg || res.msg}` : ""}`.slice(0, 40) : "签到无响应");
        $.title = "❌ 签到失败";
        $.messages.push(`❌ 签到:${res ? "失败" : "无响应"}`, ...(res ? [`ℹ️ ${tag} ${JSON.stringify(res).slice(0, 160)}`] : []));
    }
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg) {
    msg = String(msg).slice(0, 100);
    // 服务器明确提示登录过期的失败,按需要重新抓取处理
    if (s === "fail" && /过期|重新登录|未登录|请登录|登录失效|登录已失效|token\s*(失效|过期|无效)|not\s*login/i.test(msg)) s = "cookie";
    // 同一天已有带奖励的成功记录时,再次运行得到的「今日已签」不覆盖它的奖励文字,只合并本次的资产等信息
    let keep = null;
    if (s === "ok" && /^今日已/.test(msg)) {
        const day = (t) => new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 10);
        let old = null;
        try { old = JSON.parse($.getdata("tenvideo_status") || "null"); } catch (e) {}
        if (old && old.s === "ok" && !/^今日已/.test(old.msg) && day(old.t) === day(Date.now())) keep = old;
    }
    checkinReport("tenvideo_status", keep ? keepReward(keep, { s, msg }) : { s, msg }, { name: "腾讯视频", author: "MaYIHEI", run: "http://1.1.1.1/checkin/tenvideo", open: "https://apps.apple.com/app/id458318329" });
}

// ============ 请求 ============

function req(method, url, cookie, body) {
    return new Promise((resolve) => {
        const headers = {
            Cookie: cookie,
            accept: "application/json, text/plain, */*",
            "accept-language": "zh-CN,zh;q=0.9",
            origin: "https://film.video.qq.com",
            referer: "https://film.video.qq.com/",
            "User-Agent": UA,
        };
        const opts = { url, headers };
        if (method === "POST") {
            headers["content-type"] = "application/json";
            opts.body = body || "{}";
        }
        const fn = method === "POST" ? $.post : $.get;
        fn.call($, opts, (err, resp, data) => {
            if (err) {
                $.log(`[ERROR] ${method} ${url.split("?")[0]}: ${$.toStr(err)}`);
                return resolve(null);
            }
            const out = typeof data === "string" ? safeJSON(data) : data;
            if (out && resp) out.headers = resp.headers; // 把响应头(Set-Cookie)带回去
            resolve(out);
        });
    });
}

function safeJSON(s) {
    try {
        return JSON.parse(s);
    } catch {
        $.log(`[ERROR] 响应解析失败: ${(s || "").slice(0, 200)}`);
        return null;
    }
}

// ============ Cookie 工具 ============

function normalizeCookie(raw) {
    if (!raw) return "";
    const parts = Array.isArray(raw) ? raw : String(raw).split(/\r?\n/);
    return parts
        .map((p) => String(p).replace(/^cookie\s*:\s*/i, "").trim())
        .filter(Boolean)
        .join("; ");
}

function getCookieVal(cookie, name) {
    const m = new RegExp(`(?:^|[;\\s])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]+)`).exec(cookie || "");
    return m ? m[1] : "";
}

function setCookieVal(cookie, name, value) {
    const re = new RegExp(`(^|;\\s*)${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=[^;]*`);
    if (re.test(cookie)) return cookie.replace(re, `$1${name}=${value}`);
    return (cookie ? cookie + "; " : "") + `${name}=${value}`;
}

// 把响应的 Set-Cookie 合并进已存 cookie(refresh_token/access_token 等滚动时跟上)
function mergeSetCookie(cookie, headers) {
    try {
        if (!headers) return cookie;
        const sc = headers["Set-Cookie"] || headers["set-cookie"];
        if (!sc) return cookie;
        const list = Array.isArray(sc) ? sc : String(sc).split(/\n/);
        for (const line of list) {
            const m = /^\s*([^=;\s]+)=([^;]*)/.exec(String(line).replace(/^set-cookie:\s*/i, ""));
            if (m && m[1] && m[2] && !/expires|domain|path|max-age|priority/i.test(m[1])) {
                cookie = setCookieVal(cookie, m[1], m[2]);
            }
        }
    } catch (e) {
        $.log(`[WARN] 合并 Set-Cookie 失败: ${e}`);
    }
    return cookie;
}

function lowerKeys(obj) {
    if (!obj) return {};
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.toLowerCase(), v]));
}

function debug(content, title = "debug") {
    if (($.getdata("tenvideo_debug") || "false") !== "true") return;
    $.log(`\n----- ${title} -----`);
    $.log(typeof content === "string" ? content : $.toStr(content));
    $.log(`----- end -----\n`);
}

// ============ 入口 ============

if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    captureAuth();
    $.done();
} else {
    (async () => {
        if (JSON.parse($.getdata("tenvideo_clear") || "false")) {
            $.setdata("", CK);
            $.setdata("false", "tenvideo_clear");
            $.messages.push("✅ Cookie 已清除，请重新抓取");
            return;
        }
        await checkin();
    })()
        .catch((e) => {
            $.messages.push(e.message || String(e));
            $.logErr(e);
        })
        .finally(() => {
            if ($.messages.length) $.msg($.name, $.title || "", $.messages.join("\n"));
            $.done();
        });
}

// 保留当天带奖励的旧记录(状态、奖励文字、时间),合并本次拿到的资产、过期时间等;本次没有的沿用旧值
function keepReward(old, rec) {
    const out = { s: old.s, msg: old.msg, t: old.t, asset: old.asset, exp: old.exp };
    for (const k in rec) if (rec[k] !== undefined && k !== "s" && k !== "msg") out[k] = rec[k];
    return out;
}

// 签到状态协议 v1:写本次结果,并把自己登记进公共索引 checkin_registry(Loon/Surge/QX/Stash 通用,不依赖 Env)
function checkinReport(key, rec, info) {
    const read = (k) => (typeof $prefs !== "undefined" ? $prefs.valueForKey(k) : $persistentStore.read(k));
    const write = (v, k) => (typeof $prefs !== "undefined" ? $prefs.setValueForKey(v, k) : $persistentStore.write(v, k));
    const registry = () => { try { return JSON.parse(read("checkin_registry") || "{}") || {}; } catch (e) { return {}; } };
    write(JSON.stringify(Object.assign({ v: 1, t: Date.now(), name: info.name, author: info.author }, rec)), key);
    const reg = registry();
    if (JSON.stringify(reg[key]) === JSON.stringify(info)) return;
    reg[key] = info;
    write(JSON.stringify(reg), "checkin_registry");
    if (!registry()[key]) console.log(`[checkin] ${key} 登记没写上,下次运行再补`);
}

// prettier-ignore
function Env(t,e){class s{constructor(t){this.env=t}send(t,e="GET"){t="string"==typeof t?{url:t}:t;let s=this.get;return"POST"===e&&(s=this.post),new Promise((e,a)=>{s.call(this,t,(t,s,r)=>{t?a(t):e(s)})})}get(t){return this.send.call(this.env,t)}post(t){return this.send.call(this.env,t,"POST")}}return new class{constructor(t,e){this.name=t,this.http=new s(this),this.data=null,this.dataFile="box.dat",this.logs=[],this.isMute=!1,this.isNeedRewrite=!1,this.logSeparator="\n",this.encoding="utf-8",this.startTime=(new Date).getTime(),Object.assign(this,e),this.log("",`🔔${this.name}, 开始!`)}getEnv(){return"undefined"!=typeof $environment&&$environment["surge-version"]?"Surge":"undefined"!=typeof $environment&&$environment["stash-version"]?"Stash":"undefined"!=typeof module&&module.exports?"Node.js":"undefined"!=typeof $task?"Quantumult X":"undefined"!=typeof $loon?"Loon":"undefined"!=typeof $rocket?"Shadowrocket":void 0}isNode(){return"Node.js"===this.getEnv()}isQuanX(){return"Quantumult X"===this.getEnv()}isSurge(){return"Surge"===this.getEnv()}isLoon(){return"Loon"===this.getEnv()}isShadowrocket(){return"Shadowrocket"===this.getEnv()}isStash(){return"Stash"===this.getEnv()}toObj(t,e=null){try{return JSON.parse(t)}catch{return e}}toStr(t,e=null){try{return JSON.stringify(t)}catch{return e}}getjson(t,e){let s=e;const a=this.getdata(t);if(a)try{s=JSON.parse(this.getdata(t))}catch{}return s}setjson(t,e){try{return this.setdata(JSON.stringify(t),e)}catch{return!1}}getScript(t){return new Promise(e=>{this.get({url:t},(t,s,a)=>e(a))})}loaddata(){if(!this.isNode())return{};{this.fs=this.fs?this.fs:require("fs"),this.path=this.path?this.path:require("path");const t=this.path.resolve(this.dataFile),e=this.path.resolve(process.cwd(),this.dataFile),s=this.fs.existsSync(t),a=!s&&this.fs.existsSync(e);if(!s&&!a)return{};{const a=s?t:e;try{return JSON.parse(this.fs.readFileSync(a))}catch(t){return{}}}}}writedata(){if(this.isNode()){this.fs=this.fs?this.fs:require("fs"),this.path=this.path?this.path:require("path");const t=this.path.resolve(this.dataFile),e=this.path.resolve(process.cwd(),this.dataFile),s=this.fs.existsSync(t),a=!s&&this.fs.existsSync(e),r=JSON.stringify(this.data);s?this.fs.writeFileSync(t,r):a?this.fs.writeFileSync(e,r):this.fs.writeFileSync(t,r)}}getdata(t){return this.getval(t)}setdata(t,e){return this.setval(t,e)}getval(t){switch(this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":return $persistentStore.read(t);case"Quantumult X":return $prefs.valueForKey(t);case"Node.js":return this.data=this.loaddata(),this.data[t];default:return this.data&&this.data[t]||null}}setval(t,e){switch(this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":return $persistentStore.write(t,e);case"Quantumult X":return $prefs.setValueForKey(t,e);case"Node.js":return this.data=this.loaddata(),this.data[e]=t,this.writedata(),!0;default:return this.data&&this.data[e]||null}}initGotEnv(t){this.got=this.got?this.got:require("got"),this.cktough=this.cktough?this.cktough:require("tough-cookie"),this.ckjar=this.ckjar?this.ckjar:new this.cktough.CookieJar,t&&(t.headers=t.headers?t.headers:{},void 0===t.headers.Cookie&&void 0===t.cookieJar&&(t.cookieJar=this.ckjar))}get(t,e=(()=>{})){switch(t.headers&&(delete t.headers["Content-Type"],delete t.headers["Content-Length"],delete t.headers["content-type"],delete t.headers["content-length"]),t.params&&(t.url+="?"+this.queryStr(t.params)),this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":default:this.isSurge()&&this.isNeedRewrite&&(t.headers=t.headers||{},Object.assign(t.headers,{"X-Surge-Skip-Scripting":!1})),$httpClient.get(t,(t,s,a)=>{!t&&s&&(s.body=a,s.statusCode=s.status?s.status:s.statusCode,s.status=s.statusCode),e(t,s,a)});break;case"Quantumult X":this.isNeedRewrite&&(t.opts=t.opts||{},Object.assign(t.opts,{hints:!1})),$task.fetch(t).then(t=>{const{statusCode:s,statusCode:a,headers:r,body:i,bodyBytes:o}=t;e(null,{status:s,statusCode:a,headers:r,body:i,bodyBytes:o},i,o)},t=>e(t&&t.error||"UndefinedError"));break;case"Node.js":let s=require("iconv-lite");this.initGotEnv(t),this.got(t).on("redirect",(t,e)=>{try{if(t.headers["set-cookie"]){const s=t.headers["set-cookie"].map(this.cktough.Cookie.parse).toString();s&&this.ckjar.setCookieSync(s,null),e.cookieJar=this.ckjar}}catch(t){this.logErr(t)}}).then(t=>{const{statusCode:a,statusCode:r,headers:i,rawBody:o}=t,n=s.decode(o,this.encoding);e(null,{status:a,statusCode:r,headers:i,rawBody:o,body:n},n)},t=>{const{message:a,response:r}=t;e(a,r,r&&s.decode(r.rawBody,this.encoding))})}}post(t,e=(()=>{})){const s=t.method?t.method.toLocaleLowerCase():"post";switch(t.body&&t.headers&&!t.headers["Content-Type"]&&!t.headers["content-type"]&&(t.headers["content-type"]="application/x-www-form-urlencoded"),t.headers&&(delete t.headers["Content-Length"],delete t.headers["content-length"]),this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":default:this.isSurge()&&this.isNeedRewrite&&(t.headers=t.headers||{},Object.assign(t.headers,{"X-Surge-Skip-Scripting":!1})),$httpClient[s](t,(t,s,a)=>{!t&&s&&(s.body=a,s.statusCode=s.status?s.status:s.statusCode,s.status=s.statusCode),e(t,s,a)});break;case"Quantumult X":t.method=s,this.isNeedRewrite&&(t.opts=t.opts||{},Object.assign(t.opts,{hints:!1})),$task.fetch(t).then(t=>{const{statusCode:s,statusCode:a,headers:r,body:i,bodyBytes:o}=t;e(null,{status:s,statusCode:a,headers:r,body:i,bodyBytes:o},i,o)},t=>e(t&&t.error||"UndefinedError"));break;case"Node.js":let a=require("iconv-lite");this.initGotEnv(t);const{url:r,...i}=t;this.got[s](r,i).then(t=>{const{statusCode:s,statusCode:r,headers:i,rawBody:o}=t,n=a.decode(o,this.encoding);e(null,{status:s,statusCode:r,headers:i,rawBody:o,body:n},n)},t=>{const{message:s,response:r}=t;e(s,r,r&&a.decode(r.rawBody,this.encoding))})}}time(t,e=null){const s=e?new Date(e):new Date;let a={"M+":s.getMonth()+1,"d+":s.getDate(),"H+":s.getHours(),"m+":s.getMinutes(),"s+":s.getSeconds(),"q+":Math.floor((s.getMonth()+3)/3),S:s.getMilliseconds()};/(y+)/.test(t)&&(t=t.replace(RegExp.$1,(s.getFullYear()+"").substr(4-RegExp.$1.length)));for(let e in a)new RegExp("("+e+")").test(t)&&(t=t.replace(RegExp.$1,1==RegExp.$1.length?a[e]:("00"+a[e]).substr((""+a[e]).length)));return t}queryStr(t){let e="";for(const s in t){let a=t[s];null!=a&&""!==a&&("object"==typeof a&&(a=JSON.stringify(a)),e+=`${s}=${a}&`)}return e=e.substring(0,e.length-1),e}msg(e=t,s="",a="",r){const i=t=>{switch(typeof t){case void 0:return t;case"string":switch(this.getEnv()){case"Surge":case"Stash":default:return{url:t};case"Loon":case"Shadowrocket":return t;case"Quantumult X":return{"open-url":t};case"Node.js":return}case"object":switch(this.getEnv()){case"Surge":case"Stash":case"Shadowrocket":default:{let e=t.url||t.openUrl||t["open-url"];return{url:e}}case"Loon":{let e=t.openUrl||t.url||t["open-url"],s=t.mediaUrl||t["media-url"];return{openUrl:e,mediaUrl:s}}case"Quantumult X":{let e=t["open-url"]||t.url||t.openUrl,s=t["media-url"]||t.mediaUrl,a=t["update-pasteboard"]||t.updatePasteboard;return{"open-url":e,"media-url":s,"update-pasteboard":a}}case"Node.js":return}default:return}};if(!this.isMute)switch(this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":default:$notification.post(e,s,a,i(r));break;case"Quantumult X":$notify(e,s,a,i(r));break;case"Node.js":}if(!this.isMuteLog){let t=["","==============📣系统通知📣=============="];t.push(e),s&&t.push(s),a&&t.push(a),console.log(t.join("\n")),this.logs=this.logs.concat(t)}}log(...t){t.length>0&&(this.logs=[...this.logs,...t]),console.log(t.join(this.logSeparator))}logErr(t,e){switch(this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Quantumult X":default:this.log("",`❗️${this.name}, 错误!`,t);break;case"Node.js":this.log("",`❗️${this.name}, 错误!`,t.stack)}}wait(t){return new Promise(e=>setTimeout(e,t))}done(t={}){const e=(new Date).getTime(),s=(e-this.startTime)/1e3;switch(this.log("",`🔔${this.name}, 结束! 🕛 ${s} 秒`),this.log(),this.getEnv()){case"Surge":case"Loon":case"Stash":case"Shadowrocket":case"Quantumult X":default:$done(t);break;case"Node.js":process.exit(1)}}}(t,e)}
