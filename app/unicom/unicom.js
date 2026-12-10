/**
 * 中国联通 · Cookie 抓取(给 Scripting 移动组件查话费流量用)
 *
 * 抓取:先划掉后台的「中国联通」APP 再重新打开,APP 自动登录时抓 Cookie;多个号码用 APP 切换账号各抓一次
 * 签到:暂不做,只抓 Cookie
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-10
 *
 * ===== Loon =====
 * [MITM]
 * hostname = m.client.10010.com, loginxhm.10010.com, loginxx.10010.com
 * [Script]
 * request if ${url} ~= /^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png", requires_body=true
 * response if ${url} ~= /^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png", requires_body=true
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% m.client.10010.com, loginxhm.10010.com, loginxx.10010.com
 * [Script]
 * 中国联通 Cookie = type=http-request,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 * 中国联通 Cookie 2 = type=http-response,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = m.client.10010.com, loginxhm.10010.com, loginxx.10010.com
 * [rewrite_local]
 * ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 * ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-response-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 *
 * ===== Stash =====
 * http:
 *   mitm:
 *     - "m.client.10010.com"
 *     - "loginxhm.10010.com"
 *     - "loginxx.10010.com"
 *   script:
 *     - match: ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm
 *       name: 中国联通 Cookie
 *       type: request
 *       require-body: true
 *     - match: ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm
 *       name: 中国联通 Cookie
 *       type: response
 *       require-body: true
 * script-providers:
 *   中国联通 Cookie:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 *     interval: 86400
 */

const $ = new Env("中国联通");

const SCRIPT_VERSION = "2026-12-10.r2"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const KEY_LOGIN = "unicom_login"; // [{ appId, token, cookie }],Scripting 移动组件从 BoxJS 导入
const KEY_REQ = "unicom_login_req"; // 请求阶段暂存的 appId / token_online,响应阶段配对用

if (typeof $response !== "undefined") {
    try {
        onResponse();
    } catch (e) {
        $.log("[ERROR] 抓取失败: " + e);
    }
} else if (typeof $request !== "undefined") {
    try {
        onRequest();
    } catch (e) {
        $.log("[ERROR] 读取请求失败: " + e);
    }
}
$.done({});

// 请求:记下表单里的 appId / token_online(响应里不一定带 appId)
function onRequest() {
    const body = $request.body || "";
    const appId = field(body, "appId");
    const token = field(body, "token_online");
    if (!appId && !token) return;
    $.setdata(JSON.stringify({ appId, token }), KEY_REQ);
}

// 响应:登录成功时取手机号、token_online、Set-Cookie,存进 unicom_login
function onResponse() {
    let body;
    try {
        body = JSON.parse($response.body || "");
    } catch (e) {
        return skip("响应不是 JSON");
    }
    const data = body.data && typeof body.data === "object" ? body.data : {};
    const code = body.code === undefined ? "" : String(body.code);
    if (code && code !== "0" && code !== "0000") {
        return skip(`登录未成功 code=${code}`);
    }

    const setCookie = header($response.headers, "set-cookie");
    // App 已登录时请求里就带着有效的 ecs_token,服务器不再下发,要从请求 Cookie 里拿
    const reqCookie = header($request && $request.headers, "cookie").replace(/^\s*cookie:\s*/gim, "").replace(/\n/g, "; ");
    let req = {};
    try {
        req = JSON.parse($.getdata(KEY_REQ) || "{}") || {};
    } catch (e) {}

    const phone = [body.desmobile, data.desmobile, cookieValue(setCookie, "c_mobile"), cookieValue(reqCookie, "c_mobile")].map(str).find((p) => /^1\d{10}$/.test(p));
    const token = str(body.token_online) || str(data.token_online) || str(req.token);
    const appId = str(body.appId) || str(data.appId) || str(req.appId);
    if (!phone || !token || !appId) {
        return skip(`缺字段:${[!phone && "手机号", !token && "token", !appId && "appId"].filter(Boolean).join("、")}`);
    }

    let list = [];
    try {
        list = JSON.parse($.getdata(KEY_LOGIN) || "[]");
        if (!Array.isArray(list)) list = [];
    } catch (e) {}
    const idx = list.findIndex((it) => it && cookieValue(it.cookie, "c_mobile") === phone);

    // 依次合并:该号已存的 → 请求带的 → 响应下发的;换号时请求 Cookie 可能是旧号的,手机号对不上就不用
    const reqMobile = cookieValue(reqCookie, "c_mobile");
    const base = [idx >= 0 ? list[idx].cookie : "", !reqMobile || reqMobile === phone ? reqCookie : ""].filter(Boolean).join("; ");
    let cookie = mergeCookies(base, setCookie);
    if (!/(^|; )ecs_token=/.test(cookie)) return skip("没拿到 ecs_token");
    if (cookieValue(cookie, "c_mobile") !== phone) cookie = mergeCookies(cookie, `c_mobile=${phone}`);

    const item = { appId, token, cookie };
    if (idx >= 0) list[idx] = item;
    else list.push(item);
    $.setdata(JSON.stringify(list), KEY_LOGIN);
    $.setdata("", KEY_REQ);

    $.log(`[INFO] 已保存 ${mask(phone)},共 ${list.length} 个号码`);
    $.msg("中国联通", "✅ 中国联通 Cookie 获取成功", `ℹ️ 号码:${mask(phone)}${idx >= 0 ? "(已更新)" : "(新增)"}\nℹ️ 已保存:${list.length} 个号码`);
}

function skip(reason) {
    $.log(`[WARN] ${reason},跳过`);
    $.msg("中国联通", "⚠️ 中国联通 Cookie 未保存", `❌ ${reason}\nℹ️ 划掉 APP 重开再试;仍不行把 Loon 日志发给作者`);
}

function str(v) {
    return v === undefined || v === null ? "" : String(v).trim();
}

function mask(p) {
    return p.slice(0, 3) + "****" + p.slice(7);
}

// 表单或 JSON 请求体里取字段
function field(body, name) {
    try {
        const j = JSON.parse(body);
        if (j && typeof j === "object" && j[name] !== undefined) return str(j[name]);
    } catch (e) {}
    const m = String(body).match(new RegExp("(?:^|&)" + name + "=([^&]*)"));
    if (!m) return "";
    try {
        return decodeURIComponent(m[1].replace(/\+/g, " "));
    } catch (e) {
        return m[1];
    }
}

function header(headers, name) {
    for (const k in headers || {}) {
        if (k.toLowerCase() === name) {
            const v = headers[k];
            return Array.isArray(v) ? v.join(", ") : str(v);
        }
    }
    return "";
}

// Set-Cookie 可能合成一行,Expires 里也带逗号:只在「, 名字=」处切开,每段只留 name=value
function cookiePairs(s) {
    const out = [];
    for (const part of String(s || "").split(/[,;\n]\s*(?=[^;,=\s]+=)/)) {
        const pair = part.split(";")[0].trim();
        const i = pair.indexOf("=");
        if (i > 0) out.push([pair.slice(0, i).trim(), pair.slice(i + 1).trim()]);
    }
    return out;
}

function cookieValue(s, name) {
    const hit = cookiePairs(s).filter(([k]) => k === name).pop();
    return hit ? hit[1] : "";
}

// 旧 Cookie 按名字覆盖上新的,空值视为删除
function mergeCookies(old, setCookie) {
    const jar = {};
    for (const [k, v] of cookiePairs(old)) jar[k] = v;
    for (const line of String(setCookie || "").split(/,\s*(?=[^;,=\s]+=)/)) {
        const pair = line.split(";")[0].trim();
        const i = pair.indexOf("=");
        if (i <= 0) continue;
        const k = pair.slice(0, i).trim(), v = pair.slice(i + 1).trim();
        if (v) jar[k] = v;
        else delete jar[k];
    }
    return Object.keys(jar).map((k) => `${k}=${jar[k]}`).join("; ");
}

function Env(s) {
    this.name = s;
    this.isSurge = () => typeof $httpClient !== "undefined";
    this.isQuanX = () => typeof $task !== "undefined";
    this.isLoon = () => typeof $loon !== "undefined";
    this.log = (...a) => console.log(a.join("\n"));
    this.msg = (t = this.name, s = "", b = "") => {
        if (this.isSurge() || this.isLoon()) $notification.post(t, s, b);
        else if (this.isQuanX()) $notify(t, s, b);
        console.log(["", "====📣" + t + "====", s, b].filter(Boolean).join("\n"));
    };
    this.getdata = (k) => {
        if (this.isSurge() || this.isLoon()) return $persistentStore.read(k);
        if (this.isQuanX()) return $prefs.valueForKey(k);
        return null;
    };
    this.setdata = (v, k) => {
        if (this.isSurge() || this.isLoon()) return $persistentStore.write(v, k);
        if (this.isQuanX()) return $prefs.setValueForKey(v, k);
        return false;
    };
    this.done = (v = {}) => {
        if (typeof $done !== "undefined") $done(v);
    };
}
