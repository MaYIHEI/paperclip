/**
 * 爱康 · 爱康 App 会员中心每日签到 + 浏览积分商城任务(积分)
 *
 * 抓取:打开爱康 App →「我的」页,自动抓登录 Cookie
 * 签到:cron 每天自动签到、做浏览任务
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = ikapp.health.ikang.com
 * [Script]
 * request if ${url} ~= /^https:\/\/ikapp\.health\.ikang\.com\/api\/app\/member\//i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js") with tag="爱康 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png"
 * cron "20 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js") with tag="爱康签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% ikapp.health.ikang.com
 * [Script]
 * 爱康 Cookie = type=http-request,pattern=^https:\/\/ikapp\.health\.ikang\.com\/api\/app\/member\/,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png
 * 爱康签到 = type=cron,cronexp=20 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = ikapp.health.ikang.com
 * [rewrite_local]
 * ^https:\/\/ikapp\.health\.ikang\.com\/api\/app\/member\/ url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js
 * [task_local]
 * 20 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js, tag=爱康签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/ikang.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 爱康签到
 *       cron: '20 9 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "ikapp.health.ikang.com"
 *   script:
 *     - match: ^https:\/\/ikapp\.health\.ikang\.com\/api\/app\/member\/
 *       name: 爱康 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   爱康签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/ikang/ikang.js
 *     interval: 86400
 */

const $ = new Env("爱康");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 ikang_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("ikang_detail"), st = get("ikang_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "ikang_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/ikang 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("ikang_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-11.r4"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const KEY_TOKEN = "ikang_token";
const CLEAR_KEY = "ikang_clear";
const DEBUG_KEY = "ikang_debug";
const STATUS_KEY = "ikang_status";
const APP = "https://ikapp.health.ikang.com";
const VIP = "https://vipmember.ikang.com";
const VIP_HEADERS = {
    "accept": "application/json, text/plain, */*",
    "origin": VIP,
    "referer": `${VIP}/`,
    "accept-language": "zh-CN,zh-Hans;q=0.9",
    "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148;ikangiOS/ikang/9.3.1",
};
const RECAPTURE = "ℹ️ 重新抓取:打开爱康 App →「我的」页";

if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    getCookie();
    $.done();
} else {
    (async () => {
        if (JSON.parse($.getdata(CLEAR_KEY) || "false")) {
            $.setdata("", KEY_TOKEN);
            $.setdata("false", CLEAR_KEY);
            $.msg($.name, "", "✅ Cookie 已清除，请重新抓取");
            return;
        }
        try {
            await main();
        } catch (e) {
            saveStatus("fail", String(e).slice(0, 40));
            $.msg($.name, "❌ 运行异常", `❌ ${String(e).slice(0, 200)}`);
        }
    })().finally(() => $.done());
}

// ─── 抓 Cookie ───────────────────────────────────────────────────────────────
function getCookie() {
    $.log(`[INFO] 抓取钩子触发 ${$request.url}`);
    const h = $request.headers || {};
    const token = Object.keys(h).filter((k) => k.toLowerCase() === "token").map((k) => h[k])[0];
    if (!token) {
        $.log("[WARN] 请求头里没有 token,跳过");
        return;
    }
    // 「我的」页一进会连发好几个请求,凭据没变就不重复通知
    if ($.getdata(KEY_TOKEN) === token) {
        $.log("[INFO] Cookie 未变化");
        return;
    }
    $.setdata(token, KEY_TOKEN);
    $.setdata("", STATUS_KEY); // 新 Cookie 待签到验证,先撤掉旧的结果
    $.msg($.name, "✅ 爱康 Cookie 获取成功", `token: ${mask(token)}`);
    $.setdata(String(Date.now()), "ikang_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
}

// ─── 签到 / 浏览任务 ─────────────────────────────────────────────────────────
async function main() {
    const token = $.getdata(KEY_TOKEN);
    if (!token) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "ℹ️ 抓取:开启重写规则，打开爱康 App →「我的」页");
        return;
    }

    // 1. 用 App 登录态换会员中心登录态(和 App 里点进会员中心一样)
    const link = await request("GET", `${APP}/api/app/member/getMemberLink?routeParam=/`, { token, clienttype: "iOS", appversion: "9.3.1", comefrom: "37", "user-agent": "Leaf/9.3.1 (iPhone; iOS 18.7; Scale/3.00)" });
    if (link && link.code === 3) return cookieFailed();
    const data = link && link.code === 1 && (String(link.results || "").match(/secretData=([0-9A-Fa-f]+)/) || [])[1];
    if (!data) return failed("进入会员中心失败", link);
    const login = await request("POST", `${VIP}/api/v1/member/login/app/free?data=${data}`);
    const xToken = login && login.code === 1 && login.data && login.data.token;
    if (!xToken) return failed("会员中心登录失败", login);

    const lines = [];
    let gained = 0;

    // 2. 每日签到:先查今天签没签
    const detail = await vip(xToken, "GET", "/api/v1/taskInfo/reward/sign/detail");
    if (!detail || detail.code !== 1 || !detail.data) return failed("查询签到状态失败", detail);
    let signedNow = false;
    let days = Number(detail.data.signDays) || 0;
    if (detail.data.signIn) {
        lines.push(`✅ 每日签到:今日已签${days ? `(本周期第 ${days} 天)` : ""}`);
    } else {
        const s = await vip(xToken, "POST", "/api/v1/taskInfo/reward/sign");
        if (!s || s.code !== 1) return failed("签到失败", s);
        signedNow = true;
        gained += Number(s.data) || 0;
        days += 1;
        lines.push(`✅ 每日签到:+${s.data} 积分(本周期第 ${days} 天)`);
    }

    // 3. 浏览积分商城任务(type 3):没完成才领
    const tasks = await vip(xToken, "GET", "/api/v1/basic/taskInfo/content/list");
    const browse = tasks && tasks.code === 1 && Array.isArray(tasks.data) ? tasks.data.find((t) => t.type === 3) : null;
    if (!browse) {
        $.log(`[WARN] 任务列表里没有浏览任务: ${JSON.stringify(tasks).slice(0, 300)}`);
    } else if (browse.complete) {
        lines.push("✅ 浏览任务:今日已完成");
    } else {
        const b = await vip(xToken, "POST", "/api/v1/taskInfo/reward/browse");
        if (b && b.code === 1) {
            gained += Number(b.data) || 0;
            lines.push(`✅ 浏览任务:+${b.data} 积分`);
        } else {
            $.log(`[WARN] 浏览任务失败: ${JSON.stringify(b).slice(0, 300)}`);
            lines.push(`⚠️ 浏览任务:${(b && b.message) || "请求无响应"}`);
        }
    }

    // 4. 积分余额
    const info = await vip(xToken, "GET", "/api/v1/member/info/basic");
    const points = info && info.code === 1 && info.data ? info.data.integralValue : undefined;
    const asset = points !== undefined ? `积分 ${points}` : undefined;
    saveStatus("ok", gained ? `今日 +${gained} 积分` : "今日已签到", asset);

    if (asset) lines.push(asset);
    $.msg($.name, signedNow ? "✅ 签到成功" : "✨ 今日已签到", lines.join("\n"));
}

// 登录失效:App 接口回 code 3「用户未登录或登陆已过期」
function cookieFailed() {
    saveStatus("cookie", "登录已失效");
    $.msg($.name, "🚫 Cookie 已失效", `❌ 登录:已失效\n${RECAPTURE}`);
}

function failed(what, r) {
    $.log(`[ERROR] ${what}: ${JSON.stringify(r).slice(0, 300)}`);
    const m = (r ? `${what} ${r.message || `code=${r.code}`}` : `${what}:请求无响应`).slice(0, 40);
    saveStatus("fail", m);
    $.msg($.name, "❌ 签到失败", `❌ ${m}`);
}

// ─── 工具函数 ────────────────────────────────────────────────────────────────
function vip(xToken, method, path) {
    return request(method, `${VIP}${path}`, { "x-token": xToken });
}

function request(method, url, headers = {}) {
    const opts = { url, headers: Object.assign({}, VIP_HEADERS, headers) };
    if (method === "POST") opts.body = "";
    return new Promise((resolve) => {
        (method === "POST" ? $.post : $.get)(opts, (err, resp, data) => {
            const path = url.replace(/^https:\/\/[^/]+/, "").split("?")[0];
            if (err) {
                $.log(`[ERROR] ${path} ${err}`);
                return resolve(null);
            }
            debug(`${path} → ${String(data).slice(0, 500)}`);
            const j = parseJSON(data);
            if (!j) $.log(`[ERROR] ${path} 响应不是 JSON: ${String(data).slice(0, 300)}`);
            resolve(j || { message: `HTTP ${resp && resp.statusCode} ${String(data).slice(0, 100)}` });
        });
    });
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, asset) {
    const rec = { s, msg: String(msg).slice(0, 100) };
    if (asset) rec.asset = asset;
    checkinReport(STATUS_KEY, rec, { name: "爱康", author: "MaYIHEI", run: "http://1.1.1.1/checkin/ikang", open: "https://apps.apple.com/app/id1135398319" });
}

function parseJSON(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
}

function mask(s) {
    if (!s || s.length < 12) return "***";
    return s.slice(0, 6) + "..." + s.slice(-4);
}

// 调试日志:BoxJS 设 ikang_debug=true 才打印接口原始响应
function debug(content) {
    if (($.getdata(DEBUG_KEY) || "false") !== "true") return;
    $.log(`[DEBUG] ${content}`);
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

// ─── Env（轻量版，兼容 Loon / Surge / QX / Stash）────────────────────────────
function Env(s) {
    this.name = s;
    this.isSurge = () => typeof $httpClient !== 'undefined';
    this.isQuanX = () => typeof $task !== 'undefined';
    this.isLoon  = () => typeof $loon !== 'undefined';
    this.log = (...a) => console.log(a.join('\n'));
    this.msg = (t = this.name, s = '', b = '') => {
        if (this.isSurge() || this.isLoon()) $notification.post(t, s, b);
        else if (this.isQuanX()) $notify(t, s, b);
        console.log(['', '====📣' + t + '====', s, b].filter(Boolean).join('\n'));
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
    this.get  = (req, cb) => this.send(req, 'GET',  cb);
    this.post = (req, cb) => this.send(req, 'POST', cb);
    this.send = (req, method, cb) => {
        if (this.isSurge() || this.isLoon()) {
            const fn = method === 'POST' ? $httpClient.post : $httpClient.get;
            fn(req, (err, resp, data) => {
                if (resp) { resp.body = data; resp.statusCode = resp.status || resp.statusCode; }
                cb(err, resp, data);
            });
        } else if (this.isQuanX()) {
            req.method = method;
            $task.fetch(req).then(
                (r) => { r.status = r.statusCode; cb(null, r, r.body); },
                (e) => cb(e.error || e, null, null)
            );
        }
    };
    this.done = (v = {}) => { if (typeof $done !== 'undefined') $done(v); };
}
