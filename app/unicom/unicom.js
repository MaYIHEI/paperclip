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
 * request if ${url} ~= /^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% m.client.10010.com, loginxhm.10010.com, loginxx.10010.com
 * [Script]
 * 中国联通 Cookie = type=http-request,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 * 中国联通 Cookie 2 = type=http-response,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 * 中国联通 Cookie 3 = type=http-request,pattern=^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = m.client.10010.com, loginxhm.10010.com, loginxx.10010.com
 * [rewrite_local]
 * ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 * ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-response-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 * ^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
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
 *     - match: ^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven
 *       name: 中国联通 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   中国联通 Cookie:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 *     interval: 86400
 */

const $ = new Env("中国联通");

const SCRIPT_VERSION = "2026-12-10.r3"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const KEY_LOGIN = "unicom_login"; // [{ appId, token, cookie }],Scripting 移动组件从 BoxJS 导入
const KEY_REQ = "unicom_login_req"; // 请求阶段暂存的 appId / token_online,响应阶段配对用
const KEY_NOTIFY = "unicom_login_notify"; // { 手机号: 上次通知时间 },首页抓取 10 分钟内不重复通知
const RE_HOME = /\/mobileserviceimportant\/home\/queryUserInfoSeven/;

try {
    if (typeof $response !== "undefined") onLogin();
    else if (typeof $request !== "undefined") RE_HOME.test($request.url) ? onHome() : onLoginRequest();
} catch (e) {
    $.log("[ERROR] 抓取失败: " + e);
}
$.done({});

// 登录请求:记下表单里的 appId / token_online(响应里不一定带 appId)
function onLoginRequest() {
    const body = $request.body || "";
    const appId = field(body, "appId");
    const token = field(body, "token_online");
    if (!appId && !token) return;
    $.setdata(JSON.stringify({ appId, token }), KEY_REQ);
}

// 登录响应:token_online 取响应体,appId 取同一次请求的;Cookie = 已存 + 请求带的 + 响应下发的
function onLogin() {
    let body;
    try {
        body = JSON.parse($response.body || "");
    } catch (e) {
        return skip("响应不是 JSON");
    }
    const data = body.data && typeof body.data === "object" ? body.data : {};
    const code = body.code === undefined ? "" : String(body.code);
    if (code && code !== "0" && code !== "0000") return skip(`登录未成功 code=${code}`);

    const setCookie = header($response.headers, "set-cookie");
    const reqCookie = requestCookie();
    let req = {};
    try {
        req = JSON.parse($.getdata(KEY_REQ) || "{}") || {};
    } catch (e) {}

    // desmobile 可能是密文,只认明文手机号
    const phone = [body.desmobile, data.desmobile, cookieValue(setCookie, "c_mobile"), cookieValue(reqCookie, "c_mobile")].map(str).find(isPhone);
    const token = str(body.token_online) || str(data.token_online) || str(req.token);
    const appId = str(body.appId) || str(data.appId) || str(req.appId);
    if (!phone || !token || !appId) {
        return skip(`缺字段:${[!phone && "手机号", !token && "token", !appId && "appId"].filter(Boolean).join("、")}`);
    }

    const r = save(phone, [[reqCookie], [setCookie, true]], { appId, token });
    if (r.error) return skip(r.error);
    $.setdata("", KEY_REQ);
    notify(phone, r);
}

// 首页查询:只更新 Cookie,不动 token;该号还没有 token 时先存 Cookie,等登录抓取补上
function onHome() {
    const reqCookie = requestCookie();
    const m = $request.url.match(/[?&]desmobiel=(\d{11})(?:&|$)/);
    const phone = [m && m[1], cookieValue(reqCookie, "c_mobile")].map(str).find(isPhone);
    if (!phone) return $.log("[WARN] 首页请求里没有手机号,跳过");

    const r = save(phone, [[reqCookie]], null);
    if (r.error) return $.log(`[WARN] ${r.error},跳过`);
    // 组件刷新也会请求首页:同号 10 分钟内只通知一次,已有完整凭证且 Cookie 没变就不通知
    if (Date.now() - lastNotify(phone) < 10 * 60 * 1000) return $.log(`[INFO] ${mask(phone)} 10 分钟内已通知过`);
    if (!r.item.token) {
        $.msg("中国联通", "✅ 中国联通 Cookie 获取成功", `ℹ️ 号码:${mask(phone)}\n⚠️ 已取 Cookie,划掉 APP 重开以获取自动续期凭证`);
        return lastNotify(phone, Date.now());
    }
    if (r.changed) notify(phone, r);
}

// 合并 Cookie 并存进 unicom_login;cred 为空时保留该号已有的 appId / token
function save(phone, sources, cred) {
    let list = [];
    try {
        list = JSON.parse($.getdata(KEY_LOGIN) || "[]");
        if (!Array.isArray(list)) list = [];
    } catch (e) {}
    const idx = list.findIndex((it) => it && cookieValue(it.cookie, "c_mobile") === phone);
    const old = idx >= 0 ? list[idx] : { appId: "", token: "", cookie: "" };

    // 换号时请求 Cookie 可能是旧号的,c_mobile 对不上就不用
    let cookie = old.cookie || "";
    for (const [src, isSet] of sources) {
        const mobile = cookieValue(src, "c_mobile");
        if (src && (!mobile || mobile === phone)) cookie = mergeCookies(cookie, src, isSet);
    }
    if (cookieValue(cookie, "c_mobile") !== phone) cookie = mergeCookies(cookie, `c_mobile=${phone}`);
    const lack = ["ecs_token", "ecs_acc"].filter((k) => !cookieValue(cookie, k));
    if (lack.length) return { error: `Cookie 里没有 ${lack.join("、")}` };

    const item = { appId: cred ? cred.appId : old.appId || "", token: cred ? cred.token : old.token || "", cookie };
    const changed = idx < 0 || item.cookie !== old.cookie || item.token !== old.token || item.appId !== old.appId;
    if (changed) {
        if (idx >= 0) list[idx] = item;
        else list.push(item);
        $.setdata(JSON.stringify(list), KEY_LOGIN);
    }
    $.log(`[INFO] ${mask(phone)} ${changed ? "已保存" : "未变"},共 ${list.length} 个号码`);
    return { item, changed, isNew: idx < 0, count: list.length };
}

function notify(phone, r) {
    $.msg("中国联通", "✅ 中国联通 Cookie 获取成功", `ℹ️ 号码:${mask(phone)}${r.isNew ? "(新增)" : "(已更新)"}\nℹ️ 已保存:${r.count} 个号码`);
    lastNotify(phone, Date.now());
}

function lastNotify(phone, t) {
    let map = {};
    try {
        map = JSON.parse($.getdata(KEY_NOTIFY) || "{}") || {};
    } catch (e) {}
    if (t === undefined) return Number(map[phone]) || 0;
    map[phone] = t;
    $.setdata(JSON.stringify(map), KEY_NOTIFY);
}

function skip(reason) {
    $.log(`[WARN] ${reason},跳过`);
    $.msg("中国联通", "⚠️ 中国联通 Cookie 未保存", `❌ ${reason}\nℹ️ 划掉 APP 重开再试;仍不行把 Loon 日志发给作者`);
}

// 请求头 Cookie;HTTP/2 多个 cookie 头可能被合成多行并带「cookie:」前缀
function requestCookie() {
    return header($request && $request.headers, "cookie").replace(/^\s*cookie:\s*/gim, "").replace(/\n/g, "; ");
}

function isPhone(p) {
    return /^1\d{10}$/.test(p);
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

// 旧 Cookie 按名字覆盖上新的,空值视为删除;isSet 时 add 是 Set-Cookie(每段只取第一个 name=value)
function mergeCookies(old, add, isSet) {
    const jar = {};
    for (const [k, v] of cookiePairs(old)) jar[k] = v;
    const pairs = isSet
        ? String(add || "").split(/,\s*(?=[^;,=\s]+=)/).map((line) => cookiePairs(line.split(";")[0])[0]).filter(Boolean)
        : cookiePairs(add);
    for (const [k, v] of pairs) {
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
