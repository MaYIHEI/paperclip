/**
 * 华住会 · 华住会 App 每日签到领积分
 *
 * 抓取:打开华住会 App →「会员」页 → 点「签到」进签到页,自动抓登录 Cookie
 * 签到:cron 定时自动签到
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = appgw.huazhu.com
 * [Script]
 * request if ${url} ~= /^https:\/\/appgw\.huazhu\.com\/game\/sign_(header|in)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js") with tag="华住会 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png"
 * cron "50 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js") with tag="华住会签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% appgw.huazhu.com
 * [Script]
 * 华住会 Cookie = type=http-request,pattern=^https:\/\/appgw\.huazhu\.com\/game\/sign_(header|in),requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png
 * 华住会签到 = type=cron,cronexp=50 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = appgw.huazhu.com
 * [rewrite_local]
 * ^https:\/\/appgw\.huazhu\.com\/game\/sign_(header|in) url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js
 * [task_local]
 * 50 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js, tag=华住会签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/htinns.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 华住会签到
 *       cron: '50 8 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "appgw.huazhu.com"
 *   script:
 *     - match: ^https:\/\/appgw\.huazhu\.com\/game\/sign_(header|in)
 *       name: 华住会 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   华住会签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/huazhu/huazhu.js
 *     interval: 86400
 */

const $ = new Env("华住会");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 huazhu_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("huazhu_detail"), st = get("huazhu_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "huazhu_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/huazhu 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("huazhu_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-11.r3"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const KEY_TOKEN = "huazhu_token";
const KEY_DEVICE = "huazhu_device"; // App 手动签到时带的设备令牌,签到时原样带上
const CLEAR_KEY = "huazhu_clear";
const DEBUG_KEY = "huazhu_debug";
const STATUS_KEY = "huazhu_status";
const API = "https://appgw.huazhu.com";
const HEADERS = {
    "accept": "application/json, text/plain, */*",
    "client-platform": "APP-IOS",
    "origin": "https://cdn.huazhu.com",
    "referer": "https://cdn.huazhu.com/",
    "accept-language": "zh-CN,zh-Hans;q=0.9",
    "user-agent": "HUAZHU/ios/iPhone/27.0.1/9.49.0/RNWEBVIEW",
};

if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    getCookie();
    $.done();
} else {
    (async () => {
        if (JSON.parse($.getdata(CLEAR_KEY) || "false")) {
            $.setdata("", KEY_TOKEN);
            $.setdata("", KEY_DEVICE);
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
    const cookie = Object.keys(h).filter((k) => k.toLowerCase() === "cookie").map((k) => h[k]).join("; ");
    const m = cookie.match(/(?:^|[;,\s])userToken=([^;,\s]+)/);
    if (!m) {
        $.log("[WARN] Cookie 里没有 userToken,跳过");
        return;
    }
    const token = m[1];
    // 手动点签到时记下设备令牌,定时签到带上它
    const dev = ($request.url.match(/[?&]deviceToken=([^&]+)/) || [])[1];
    if (dev) {
        $.setdata(decodeURIComponent(dev), KEY_DEVICE);
        $.msg($.name, "✅ 华住会设备信息已记录", "之后定时签到会带上它");
    }
    // 进签到页会连发几次同一请求,凭据没变就不重复通知
    if ($.getdata(KEY_TOKEN) === token) {
        $.log("[INFO] Cookie 未变化");
        return;
    }
    $.setdata(token, KEY_TOKEN);
    $.setdata("", STATUS_KEY); // 新 Cookie 待签到验证,先撤掉旧的结果
    $.msg($.name, "✅ 华住会 Cookie 获取成功", `userToken: ${mask(token)}`);
    $.setdata(String(Date.now()), "huazhu_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
}

// ─── 签到 ────────────────────────────────────────────────────────────────────
async function main() {
    const token = $.getdata(KEY_TOKEN);
    if (!token) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "ℹ️ 抓取:开启重写规则，打开华住会 App →「会员」页 → 点「签到」");
        return;
    }
    const headers = { ...HEADERS, "cookie": `userToken=${token}` };

    // 1. 查今日签到状态
    const head = await request(`${API}/game/sign_header`, headers);
    if (!head) {
        saveStatus("fail", "签到状态查询无响应");
        $.msg($.name, "❌ 网络无响应", "❌ 签到状态查询:无响应，稍后手动运行一次");
        return;
    }
    if (authFailed(head)) return;
    if (head.code !== 200 || !head.content) {
        $.log(`[ERROR] 签到状态查询失败: ${JSON.stringify(head).slice(0, 300)}`);
        const m = `签到状态查询失败 ${head.message || `code=${head.code}`}`.slice(0, 40);
        saveStatus("fail", m);
        $.msg($.name, "❌ 运行异常", `❌ ${m}`);
        return;
    }
    if (head.content.signToday) {
        const c = head.content;
        saveStatus("ok", "今日已签到", c.memberPoint);
        $.msg($.name, "✨ 今日已签到", `✅ 每日签到:今日已签\nℹ️ 今年已签:${c.yearSignInCount} 天\n积分 ${c.memberPoint}`);
        return;
    }

    // 2. 签到
    const dev = $.getdata(KEY_DEVICE);
    const res = await request(`${API}/game/sign_in?date=${Math.floor(Date.now() / 1000)}${dev ? `&deviceToken=${encodeURIComponent(dev)}` : ""}`, headers);
    if (!res) {
        saveStatus("fail", "签到请求无响应");
        $.msg($.name, "❌ 网络无响应", "❌ 每日签到:无响应，稍后手动运行一次");
        return;
    }
    if (authFailed(res)) return;
    const d = res.content || {};
    if (String(res.businessCode) === "5004") {
        saveStatus("ok", "今日已签到", head.content.memberPoint);
        $.msg($.name, "✨ 今日已签到", `✅ 每日签到:今日已签\n积分 ${head.content.memberPoint}`);
        return;
    }
    if (res.code !== 200 || !d.signResult) {
        // 风控:没有设备信息或设备信息过期时服务端拒签,要开着抓取规则在 App 里手动签一次
        $.log(`[ERROR] 签到失败: ${JSON.stringify(res).slice(0, 300)}`);
        const risk = d.riskResult || /风险/.test(res.message || "");
        const m = (risk ? "触发风控，需开着抓取规则手动签一次" : `签到失败 ${res.message || `code=${res.code}`}`).slice(0, 40);
        saveStatus("fail", m);
        $.msg($.name, "❌ 签到失败", risk ? `❌ 每日签到:${res.message || "触发风控"}\nℹ️ 处理:开着华住会 Cookie 规则，在 App 里手动签一次，脚本会记下设备信息` : `❌ 每日签到:${m}`);
        return;
    }

    // 3. 签到后再查一次,拿最新积分和连签进度
    const after = await request(`${API}/game/sign_header`, headers);
    const c = (after && after.content) || {};
    const point = c.memberPoint !== undefined ? c.memberPoint : head.content.memberPoint + (d.point || 0);
    const lines = [`✅ 每日签到:积分+${d.point}`];
    lines.push(`ℹ️ 今年已签:${d.yearSignInCount} 天`);
    if (c.againSignInDays) lines.push(`ℹ️ 连签奖励:再签 ${c.againSignInDays} 天`);
    lines.push(`积分 ${point}`);
    saveStatus("ok", `+${d.point} 积分 · 今年已签 ${d.yearSignInCount} 天`, point);
    $.msg($.name, "✅ 签到成功", lines.join("\n"));
}

// 登录失效:服务端回 1003 Unauthorized
function authFailed(r) {
    if (String(r.code) !== "1003" && String(r.businessCode) !== "1003") return false;
    saveStatus("cookie", "登录已失效");
    $.msg($.name, "🚫 Cookie 已失效", "❌ 登录:已失效\nℹ️ 重新抓取:打开华住会 App →「会员」页 → 点「签到」");
    return true;
}

// ─── 工具函数 ─────────────────────────────────────────────────────────────────
function request(url, headers) {
    return new Promise((resolve) => {
        $.get({ url, headers }, (err, resp, data) => {
            if (err) {
                $.log(`[ERROR] ${url} ${err}`);
                return resolve(null);
            }
            debug(`${url} → ${String(data).slice(0, 500)}`);
            const j = parseJSON(data);
            if (!j) $.log(`[ERROR] ${url} 响应不是 JSON: ${String(data).slice(0, 300)}`);
            resolve(j || { message: `HTTP ${resp && resp.statusCode} ${String(data).slice(0, 100)}` });
        });
    });
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, point) {
    msg = String(msg).slice(0, 100);
    const rec = { s, msg };
    if (point !== undefined && point !== null) rec.asset = `积分 ${point}`;
    // 同一天已有带奖励的成功记录时,再次运行得到的「今日已签」不覆盖它的奖励文字,只合并本次的资产等信息
    let keep = null;
    if (s === "ok" && /^今日已/.test(msg)) {
        const old = parseJSON($.getdata(STATUS_KEY));
        if (old && old.s === "ok" && !/^今日已/.test(old.msg) && day(old.t) === day(Date.now())) keep = old;
    }
    checkinReport(STATUS_KEY, keep ? keepReward(keep, rec) : rec, { name: "华住会", author: "MaYIHEI", run: "http://1.1.1.1/checkin/huazhu", open: "https://apps.apple.com/app/id556808349" });
}

// 北京时间 YYYY-MM-DD
function day(t) {
    return new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function parseJSON(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
}

function mask(s) {
    if (!s || s.length < 12) return "***";
    return s.slice(0, 6) + "..." + s.slice(-4);
}

// 调试日志:BoxJS 设 huazhu_debug=true 才打印接口原始响应
function debug(content) {
    if (($.getdata(DEBUG_KEY) || "false") !== "true") return;
    $.log(`[DEBUG] ${content}`);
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
