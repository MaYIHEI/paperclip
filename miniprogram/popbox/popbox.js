/**
 * 泡泡抽盒机 · 每日签到(微信小程序「泡泡抽盒机」,签到领金币/幸运值)
 *
 * 抓取:打开「泡泡抽盒机」小程序 → 进任务页(首页点「签到」进去),自动抓 Cookie
 * 签到:cron 定时自动签到
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-07
 *
 * ===== Loon =====
 * [MITM]
 * hostname = prod-boxonline.paquapp.com
 * [Script]
 * request if ${url} ~= /^https:\/\/prod-boxonline\.paquapp\.com\/activity\/v1\/activity\/tasks\/taskList\/channel/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js") with tag="泡泡抽盒机 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png"
 * cron "20 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js") with tag="泡泡抽盒机签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = prod-boxonline.paquapp.com
 * [Script]
 * 泡泡抽盒机 Cookie = type=http-request,pattern=^https:\/\/prod-boxonline\.paquapp\.com\/activity\/v1\/activity\/tasks\/taskList\/channel,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png
 * 泡泡抽盒机签到 = type=cron,cronexp=20 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = prod-boxonline.paquapp.com
 * [rewrite_local]
 * ^https:\/\/prod-boxonline\.paquapp\.com\/activity\/v1\/activity\/tasks\/taskList\/channel url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js
 * [task_local]
 * 20 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js, tag=泡泡抽盒机签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/popmart.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 泡泡抽盒机签到
 *       cron: '20 9 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "prod-boxonline.paquapp.com"
 *   script:
 *     - match: ^https:\/\/prod-boxonline\.paquapp\.com\/activity\/v1\/activity\/tasks\/taskList\/channel
 *       name: 泡泡抽盒机 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   泡泡抽盒机签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/miniprogram/popbox/popbox.js
 *     interval: 86400
 */

const $ = new Env("泡泡抽盒机");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "object" && !!$argument && $argument.merge === true;
// 签到明细:签到时把要弹的通知原文存进 popbox_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存
{
    const post = $.msg.bind($), sent = [], capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) sent.push([s, b].filter(Boolean).join("\n")), $.setdata(JSON.stringify({ t: Date.now(), text: sent.join("\n\n").slice(0, 4000) }), "popbox_detail");
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/popbox 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("popbox_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-07.r2"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);
const CK_NAME = "popbox_token"; // authorization 头原值(含 "Bearer ")
const XSIGN_KEY = "popbox_xsign"; // X-Sign 头原值;服务端不校验时间戳新鲜度,抓一次可长期复用
$.token = ($.isNode() ? process.env.POPBOX_TOKEN : $.getdata(CK_NAME)) || "";
$.xsign = ($.isNode() ? process.env.POPBOX_XSIGN : $.getdata(XSIGN_KEY)) || "";
$.is_debug = ($.isNode() ? process.env.IS_DEBUG : $.getdata("popbox_debug")) || "false";
$.messages = [];

const HOST = "https://prod-boxonline.paquapp.com";
const WX_APPID = "wx15f182efdb0ba66c";
const NOCE = "boxonline";

// ============ 签名 (body sign = MD5) ============

// 来自小程序 utils d00a:按 key 排序拼 k=v(对象/数组 JSON.stringify),跳过空值和 session_id/sign/charset/signType/v,
// 末尾接 &noceStr=boxonline,取 MD5 转大写。请求前会先往 data 里塞 ts(毫秒)。
function buildQueryString(e) {
    return Object.keys(e)
        .filter((t) => e[t] !== undefined && e[t] !== "" && ["session_id", "sign", "charset", "signType", "v"].indexOf(t) < 0)
        .sort()
        .map((t) => {
            const r = e[t];
            return "object" === typeof r ? t + "=" + JSON.stringify(r) : t + "=" + r;
        })
        .join("&");
}
function signData(data) {
    return md5(buildQueryString(data) + "&noceStr=" + NOCE).toUpperCase();
}

// ============ JWT ============

function parseJWT(token) {
    try {
        const raw = String(token).replace(/^Bearer\s+/i, "").trim();
        const parts = raw.split(".");
        if (parts.length !== 3) return null;
        let p = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        while (p.length % 4) p += "=";
        let decoded;
        if (typeof Buffer !== "undefined") decoded = Buffer.from(p, "base64").toString("utf-8");
        else decoded = decodeURIComponent(escape(atob(p)));
        return JSON.parse(decoded);
    } catch (e) {
        return null;
    }
}

// ============ 业务 ============

async function checkin() {
    const payload = parseJWT($.token);
    if (!payload || !payload.open_id) {
        saveStatus("cookie", "Cookie 解析失败");
        throw new Error("Cookie 解析失败,请重新抓取");
    }
    if (!$.xsign) {
        saveStatus("cookie", "缺少 X-Sign,请重新抓取");
        throw new Error("缺少 X-Sign,请重新进任务页抓取");
    }
    $.log(`[INFO] player_id=${payload.player_id} open_id=${payload.open_id}`);

    // 查签到状态:用于 401 判定(响应形态未知,best-effort,失败不阻断签到)
    const statusRes = await request("GET", "rightsserver/v1/user/getCheckInStatus", {});
    debug(statusRes, "getCheckInStatus");
    if (statusRes && isAuthErr(statusRes)) {
        saveStatus("cookie", `Cookie 失效: ${statusRes.message || statusRes.code || ""}`);
        throw new Error(`Cookie 失效: ${statusRes.message || statusRes.code || ""}`);
    }

    // 签到
    const res = await request("POST", "rightsserver/v1/user/dailyCheckIn", {});
    debug(res, "dailyCheckIn");

    if (!res) {
        saveStatus("fail", "签到无响应");
        $.messages.push("❌ 签到失败: 无响应");
        return;
    }
    if (isAuthErr(res)) {
        saveStatus("cookie", `Cookie 失效: ${res.message || res.code || ""}`);
        $.messages.push(`❌ Cookie 失效,请重新抓取: ${res.message || res.code || ""}`);
        return;
    }

    const raw = $.toStr(res).slice(0, 300);
    const code = res.code;
    const okCode = code === "OK" || code === 1 || code === 200 || code === 0 || res.success === true;
    const repeat = /已签|重复|repeat|already|signed|duplicate/i.test(raw);

    if (okCode && !repeat) {
        const info = rewardLine(res, statusRes);
        saveStatus("ok", "签到成功" + (info.msgSuffix || ""), info.asset);
        $.messages.push(`✅ 签到成功${info.msgSuffix || ""}${info.extraLine || ""}`);
        return;
    }
    if (okCode && repeat) {
        const info = rewardLine(res, statusRes);
        saveStatus("ok", "今日已签到", info.asset);
        $.messages.push(`✨ 今日已签到${info.extraLine || ""}`);
        return;
    }
    if (repeat) {
        saveStatus("ok", "今日已签到");
        $.messages.push("✨ 今日已签到");
        return;
    }

    // 其余:原样上报,便于定位(新脚本首版,接口回包形态以真机为准)
    saveStatus("fail", `code=${code} ${res.message || raw}`);
    $.messages.push(`❌ 签到失败: ${raw}`);
}

function isAuthErr(res) {
    const s = (res && (res.code || "")) + " " + (res && (res.message || res.error || ""));
    return /AuthError|ClientKeySignNotMatch|token|鉴权|登录|未登录|过期|invalid.*segment/i.test(s);
}

// 从回包里尽量取奖励/连签文字(字段形态未知,能取则取,取不到就省略)
function rewardLine(res, statusRes) {
    const d = (res && res.data) || {};
    const out = { asset: undefined, msgSuffix: "", extraLine: "" };
    const num = (v) => (typeof v === "number" ? v : null);
    const coin = num(d.coin) ?? num(d.gold) ?? num(d.point) ?? num(d.amount);
    if (coin != null) out.msgSuffix = ` +${coin}`;
    const sd = (statusRes && statusRes.data) || {};
    const streak = num(d.continuous) ?? num(d.continuous_days) ?? num(sd.continuous) ?? num(sd.continuous_days) ?? num(sd.days);
    if (streak != null) out.extraLine = `\n🔥 已连签 ${streak} 天`;
    return out;
}

// ============ 请求 ============

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, asset) {
    msg = String(msg).slice(0, 100);
    if (s === "fail" && /过期|重新登录|未登录|请登录|登录失效|登录已失效|token\s*(失效|过期|无效)|not\s*login/i.test(msg)) s = "cookie";
    let keep = null;
    if (s === "ok" && /^今日已/.test(msg)) {
        const day = (t) => new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 10);
        let old = null;
        try { old = JSON.parse($.getdata("popbox_status") || "null"); } catch (e) {}
        if (old && old.s === "ok" && !/^今日已/.test(old.msg) && day(old.t) === day(Date.now())) keep = old;
    }
    checkinReport("popbox_status", keep ? keepReward(keep, { s, msg, asset, exp: cookieExp() }) : { s, msg, asset, exp: cookieExp() }, { name: "泡泡抽盒机", author: "MaYIHEI", run: "http://1.1.1.1/checkin/popbox", open: "weixin://" });
}

// 组装请求头:authorization/X-Sign 原样复用,其余 POP 身份头从 JWT 解
function buildHeaders() {
    const p = parseJWT($.token) || {};
    return {
        "Accept": "application/json",
        "content-type": "application/json",
        "authorization": $.token,
        "union_id": p.union_id || "",
        "X-POP-OPEN-ID": p.open_id || "",
        "X-POP-UNION-ID": p.union_id || "",
        "X-POP-PLAYER-ID": p.player_id != null ? String(p.player_id) : "",
        "X-Project-ID": "boxonline",
        "X-Device-Os": "box",
        "Platform": "wx",
        "scene": "box",
        "X-Sign": $.xsign,
        "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.80(0x18005040) NetType/WIFI Language/zh_CN",
        "Referer": `https://servicewechat.com/${WX_APPID}/950/page-frame.html`,
    };
}

function request(method, path, data) {
    return new Promise((resolve) => {
        const headers = buildHeaders();
        const body = Object.assign({}, data || {}, { ts: Date.now() });
        body.sign = signData(body);

        let url = `${HOST}/${path}`;
        const opts = { url, headers };
        if (method === "POST") {
            opts.body = JSON.stringify(body);
        } else {
            const qs = Object.keys(body).map((k) => `${k}=${encodeURIComponent(body[k])}`).join("&");
            opts.url = url + (url.indexOf("?") >= 0 ? "&" : "?") + qs;
        }

        debug({ url: opts.url, headers, body: opts.body }, `${method} request`);

        const fn = method === "POST" ? $.post : $.get;
        fn.call($, opts, (err, resp, dataStr) => {
            if (err) {
                $.log(`[ERROR] ${method} ${path}: ${$.toStr(err)}`);
                resolve(null);
                return;
            }
            try {
                resolve(typeof dataStr === "string" ? JSON.parse(dataStr) : dataStr);
            } catch (e) {
                $.log(`[ERROR] 响应解析失败: ${(dataStr || "").substring(0, 300)}`);
                resolve(null);
            }
        });
    });
}

// ============ Cookie 抓取 ============

function getCookie() {
    try {
        const headers = ObjectKeys2LowerCase($request.headers);
        const auth = headers["authorization"] || "";
        const xsign = headers["x-sign"] || "";
        if (!auth || !xsign) {
            $.log("[WARN] 未抓到 authorization 或 X-Sign 头");
            return;
        }
        const payload = parseJWT(auth);
        if (!payload || !payload.open_id) {
            $.log("[WARN] JWT 解析失败,放弃保存");
            return;
        }
        if (auth === $.token && xsign === $.xsign) {
            $.log("[INFO] Cookie 未变化");
            return;
        }
        $.setdata(auth, CK_NAME);
        $.setdata(xsign, XSIGN_KEY);
        $.setdata("", "popbox_status"); // 新 Cookie 待签到验证,先撤掉旧的体检结果
        const expDate = payload.exp ? new Date(payload.exp * 1000).toLocaleDateString() : "?";
        $.msg($.name, "✅ 泡泡抽盒机 Cookie 获取成功", `昵称: ${payload.nickname || "?"}\n有效至: ${expDate}`);
    } catch (e) {
        $.log(`[ERROR] cookie 抓取异常: ${e}`);
    }
}

// ============ 工具 ============

function ObjectKeys2LowerCase(obj) {
    if (!obj) return {};
    return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k.toLowerCase(), v]));
}

function debug(content, title = "debug") {
    if ($.is_debug !== "true") return;
    $.log(`\n----- ${title} -----`);
    $.log(typeof content === "string" ? content : $.toStr(content));
    $.log(`----- end -----\n`);
}

async function sendMsg(message) {
    if (!message) return;
    if ($.isNode()) {
        try {
            const notify = require("./sendNotify");
            await notify.sendNotify($.name, message);
        } catch (e) {
            $.log(`\n${$.name}\n${message}`);
        }
    } else {
        $.msg($.name, "", message);
    }
}

// ============ MD5 (纯 JS, 无依赖, Joseph Myers 公共领域实现, 已对 HAR 样本验证) ============

function md5(str) {
    function toUtf8(s) { return unescape(encodeURIComponent(s)); }
    function add32(a, b) { return (a + b) & 0xffffffff; }
    function cmn(q, a, b, x, s, t) { a = add32(add32(a, q), add32(x, t)); return add32((a << s) | (a >>> (32 - s)), b); }
    function ff(a, b, c, d, x, s, t) { return cmn((b & c) | (~b & d), a, b, x, s, t); }
    function gg(a, b, c, d, x, s, t) { return cmn((b & d) | (c & ~d), a, b, x, s, t); }
    function hh(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
    function ii(a, b, c, d, x, s, t) { return cmn(c ^ (b | ~d), a, b, x, s, t); }
    function cycle(x, k) {
        let a = x[0], b = x[1], c = x[2], d = x[3];
        a = ff(a, b, c, d, k[0], 7, -680876936); d = ff(d, a, b, c, k[1], 12, -389564586); c = ff(c, d, a, b, k[2], 17, 606105819); b = ff(b, c, d, a, k[3], 22, -1044525330);
        a = ff(a, b, c, d, k[4], 7, -176418897); d = ff(d, a, b, c, k[5], 12, 1200080426); c = ff(c, d, a, b, k[6], 17, -1473231341); b = ff(b, c, d, a, k[7], 22, -45705983);
        a = ff(a, b, c, d, k[8], 7, 1770035416); d = ff(d, a, b, c, k[9], 12, -1958414417); c = ff(c, d, a, b, k[10], 17, -42063); b = ff(b, c, d, a, k[11], 22, -1990404162);
        a = ff(a, b, c, d, k[12], 7, 1804603682); d = ff(d, a, b, c, k[13], 12, -40341101); c = ff(c, d, a, b, k[14], 17, -1502002290); b = ff(b, c, d, a, k[15], 22, 1236535329);
        a = gg(a, b, c, d, k[1], 5, -165796510); d = gg(d, a, b, c, k[6], 9, -1069501632); c = gg(c, d, a, b, k[11], 14, 643717713); b = gg(b, c, d, a, k[0], 20, -373897302);
        a = gg(a, b, c, d, k[5], 5, -701558691); d = gg(d, a, b, c, k[10], 9, 38016083); c = gg(c, d, a, b, k[15], 14, -660478335); b = gg(b, c, d, a, k[4], 20, -405537848);
        a = gg(a, b, c, d, k[9], 5, 568446438); d = gg(d, a, b, c, k[14], 9, -1019803690); c = gg(c, d, a, b, k[3], 14, -187363961); b = gg(b, c, d, a, k[8], 20, 1163531501);
        a = gg(a, b, c, d, k[13], 5, -1444681467); d = gg(d, a, b, c, k[2], 9, -51403784); c = gg(c, d, a, b, k[7], 14, 1735328473); b = gg(b, c, d, a, k[12], 20, -1926607734);
        a = hh(a, b, c, d, k[5], 4, -378558); d = hh(d, a, b, c, k[8], 11, -2022574463); c = hh(c, d, a, b, k[11], 16, 1839030562); b = hh(b, c, d, a, k[14], 23, -35309556);
        a = hh(a, b, c, d, k[1], 4, -1530992060); d = hh(d, a, b, c, k[4], 11, 1272893353); c = hh(c, d, a, b, k[7], 16, -155497632); b = hh(b, c, d, a, k[10], 23, -1094730640);
        a = hh(a, b, c, d, k[13], 4, 681279174); d = hh(d, a, b, c, k[0], 11, -358537222); c = hh(c, d, a, b, k[3], 16, -722521979); b = hh(b, c, d, a, k[6], 23, 76029189);
        a = hh(a, b, c, d, k[9], 4, -640364487); d = hh(d, a, b, c, k[12], 11, -421815835); c = hh(c, d, a, b, k[15], 16, 530742520); b = hh(b, c, d, a, k[2], 23, -995338651);
        a = ii(a, b, c, d, k[0], 6, -198630844); d = ii(d, a, b, c, k[7], 10, 1126891415); c = ii(c, d, a, b, k[14], 15, -1416354905); b = ii(b, c, d, a, k[5], 21, -57434055);
        a = ii(a, b, c, d, k[12], 6, 1700485571); d = ii(d, a, b, c, k[3], 10, -1894986606); c = ii(c, d, a, b, k[10], 15, -1051523); b = ii(b, c, d, a, k[1], 21, -2054922799);
        a = ii(a, b, c, d, k[8], 6, 1873313359); d = ii(d, a, b, c, k[15], 10, -30611744); c = ii(c, d, a, b, k[6], 15, -1560198380); b = ii(b, c, d, a, k[13], 21, 1309151649);
        a = ii(a, b, c, d, k[4], 6, -145523070); d = ii(d, a, b, c, k[11], 10, -1120210379); c = ii(c, d, a, b, k[2], 15, 718787259); b = ii(b, c, d, a, k[9], 21, -343485551);
        x[0] = add32(a, x[0]); x[1] = add32(b, x[1]); x[2] = add32(c, x[2]); x[3] = add32(d, x[3]);
    }
    function md5blk(s) { const m = []; for (let i = 0; i < 64; i += 4) m[i >> 2] = s.charCodeAt(i) + (s.charCodeAt(i + 1) << 8) + (s.charCodeAt(i + 2) << 16) + (s.charCodeAt(i + 3) << 24); return m; }
    function md51(s) {
        const n = s.length, state = [1732584193, -271733879, -1732584194, 271733878];
        let i;
        for (i = 64; i <= n; i += 64) cycle(state, md5blk(s.substring(i - 64, i)));
        s = s.substring(i - 64);
        const tail = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        for (i = 0; i < s.length; i++) tail[i >> 2] |= s.charCodeAt(i) << ((i % 4) << 3);
        tail[i >> 2] |= 0x80 << ((i % 4) << 3);
        if (i > 55) { cycle(state, tail); for (i = 0; i < 16; i++) tail[i] = 0; }
        tail[14] = n * 8;
        cycle(state, tail);
        return state;
    }
    function rhex(n) { let s = "", j; for (j = 0; j < 4; j++) s += ((n >> (j * 8 + 4)) & 0x0f).toString(16) + ((n >> (j * 8)) & 0x0f).toString(16); return s; }
    function hex(x) { for (let i = 0; i < x.length; i++) x[i] = rhex(x[i]); return x.join(""); }
    return hex(md51(toUtf8(str)));
}

// ============ 入口 ============

if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    getCookie();
    $.done();
} else {
    (async () => {
        if (JSON.parse($.getdata("popbox_clear") || "false")) {
            $.setdata("", CK_NAME);
            $.setdata("", XSIGN_KEY);
            $.setdata("false", "popbox_clear");
            $.messages.push("✅ Cookie 已清除，请重新抓取");
            return;
        }
        if (!$.token) {
            saveStatus("none", "未抓取 Cookie");
            throw new Error("未配置 Cookie,请先进小程序任务页抓取");
        }
        const payload = parseJWT($.token);
        if (payload && payload.exp && payload.exp * 1000 < Date.now()) {
            saveStatus("cookie", "Cookie 已过期");
            throw new Error("Cookie 已过期,请重新抓取");
        }
        await checkin();
    })()
        .catch((e) => {
            $.messages.push(e.message || String(e));
            $.logErr(e);
        })
        .finally(async () => {
            await sendMsg($.messages.join("\n"));
            $.done();
        });
}

// Cookie(JWT)的过期时间,毫秒;JWT 里没有 exp 就不写
function cookieExp() {
    const p = parseJWT($.token || "");
    return p && typeof p.exp === "number" ? p.exp * 1000 : undefined;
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
