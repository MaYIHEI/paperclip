/**
 * 什么值得买 · 什么值得买 App 每日签到(积分)
 *
 * 抓取:打开什么值得买 App(首页即可),自动抓登录 Cookie
 * 签到:cron 每天自动签到
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = user-api.smzdm.com
 * [Script]
 * request if ${url} ~= /^https:\/\/user-api\.smzdm\.com\/(info\/core|checkin)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js") with tag="什么值得买 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png"
 * cron "25 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js") with tag="什么值得买签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% user-api.smzdm.com
 * [Script]
 * 什么值得买 Cookie = type=http-request,pattern=^https:\/\/user-api\.smzdm\.com\/(info\/core|checkin),requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png
 * 什么值得买签到 = type=cron,cronexp=25 9 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = user-api.smzdm.com
 * [rewrite_local]
 * ^https:\/\/user-api\.smzdm\.com\/(info\/core|checkin) url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js
 * [task_local]
 * 25 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js, tag=什么值得买签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/smzdm.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 什么值得买签到
 *       cron: '25 9 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "user-api.smzdm.com"
 *   script:
 *     - match: ^https:\/\/user-api\.smzdm\.com\/(info\/core|checkin)
 *       name: 什么值得买 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   什么值得买签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/smzdm/smzdm.js
 *     interval: 86400
 */

const $ = new Env("什么值得买");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 smzdm_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("smzdm_detail"), st = get("smzdm_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "smzdm_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/smzdm 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("smzdm_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-11.r4"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const KEY_COOKIE = "smzdm_cookie";
const CLEAR_KEY = "smzdm_clear";
const DEBUG_KEY = "smzdm_debug";
const STATUS_KEY = "smzdm_status";
const API = "https://user-api.smzdm.com";
const SIGN_KEY = "zok5JtAq3$QixaA%mncn*jGWlEpSL3E1";
const VERSION = "11.2.7";
const UA = `smzdm ${VERSION} rv:175.2 (iPhone 14 Pro Max; iOS 27.0.1; zh_CN)/iphone_smzdmapp/${VERSION}`;
const RECAPTURE = "ℹ️ 重新抓取:打开什么值得买 App(首页即可)";

if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    getCookie();
    $.done();
} else {
    (async () => {
        if (JSON.parse($.getdata(CLEAR_KEY) || "false")) {
            $.setdata("", KEY_COOKIE);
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
    // Loon HTTP/2 可能把多条 cookie 头合并成数组或逗号串,统一拼成一串再找 sess
    const raw = Object.keys(h).filter((k) => k.toLowerCase() === "cookie").map((k) => [].concat(h[k]).join("; ")).join("; ");
    const sess = (raw.match(/(?:^|[;,]\s*)sess=([^;,]+)/) || [])[1];
    if (!sess) {
        $.log("[WARN] Cookie 里没有 sess(未登录?),跳过");
        return;
    }
    // 打开 App 会连发好几个请求,凭据没变就不重复通知
    if ($.getdata(KEY_COOKIE) === sess) {
        $.log("[INFO] Cookie 未变化");
        return;
    }
    $.setdata(sess, KEY_COOKIE);
    $.setdata("", STATUS_KEY); // 新 Cookie 待签到验证,先撤掉旧的结果
    $.msg($.name, "✅ 什么值得买 Cookie 获取成功", `sess: ${mask(sess)}`);
    $.setdata(String(Date.now()), "smzdm_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
}

// ─── 签到 ────────────────────────────────────────────────────────────────────
async function main() {
    const sess = $.getdata(KEY_COOKIE);
    if (!sess) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "ℹ️ 抓取:开启重写规则，打开什么值得买 App(首页即可)");
        return;
    }

    let r = await api(sess, "/checkin");
    // 服务端偶尔回 -1「主页君较忙，请3秒后再试」,按提示等 3 秒再试一次
    if (r && String(r.error_code) === "-1") {
        $.log(`[WARN] ${r.error_msg},3 秒后重试`);
        await new Promise((ok) => setTimeout(ok, 3000));
        r = await api(sess, "/checkin");
    }
    if (r && String(r.error_code) === "11111") return cookieFailed();
    if (!r || String(r.error_code) !== "0" || !r.data) return failed("签到失败", r);

    const d = r.data;
    const signedNow = String(d.is_signed_today) !== "1"; // 这次请求前今天还没签
    const lines = [];
    const days = Number(d.daily_num) || 0;
    lines.push(`✅ 每日签到:${signedNow ? r.error_msg || "签到成功" : "今日已签"}${days ? `(连签 ${days} 天)` : ""}`);

    // 积分余额
    const info = await api(sess, "/info/core");
    const meta = info && String(info.error_code) === "0" && info.data && info.data.meta;
    const asset = meta ? `积分 ${meta.cpoints} · 经验 ${meta.cexperience}` : undefined;
    if (!meta) $.log(`[WARN] 查询积分失败: ${JSON.stringify(info).slice(0, 300)}`);

    const gain = signedNow && (String(r.error_msg).match(/\+\d+积分/) || [])[0];
    saveStatus("ok", gain ? `今日 ${gain}` : "今日已签到", asset);
    if (asset) lines.push(asset);
    $.msg($.name, signedNow ? "✅ 签到成功" : "✨ 今日已签到", lines.join("\n"));
}

// 登录失效:接口回 11111「请先登录」
function cookieFailed() {
    saveStatus("cookie", "登录已失效");
    $.msg($.name, "🚫 Cookie 已失效", `❌ 登录:已失效\n${RECAPTURE}`);
}

function failed(what, r) {
    $.log(`[ERROR] ${what}: ${JSON.stringify(r).slice(0, 300)}`);
    const m = (r ? `${what} ${r.error_msg || `code=${r.error_code}`}` : `${what}:请求无响应`).slice(0, 40);
    saveStatus("fail", m);
    $.msg($.name, "❌ 签到失败", `❌ ${m}`);
}

// ─── 工具函数 ────────────────────────────────────────────────────────────────
// App 接口:表单参数按 key 排序拼接 + &key=<盐> 取 md5 大写作 sign
function api(sess, path, extra = {}) {
    const p = Object.assign({ basic_v: "0", f: "iphone", time: String(Math.floor(Date.now() / 1000) * 1000), v: VERSION, weixin: "1", zhuanzai_ab: "a" }, extra);
    const base = Object.keys(p).sort().filter((k) => p[k] !== "").map((k) => `${k}=${p[k]}`).join("&");
    p.sign = md5(`${base}&key=${SIGN_KEY}`).toUpperCase();
    const body = Object.keys(p).map((k) => `${k}=${encodeURIComponent(p[k])}`).join("&");
    const opts = { url: `${API}${path}`, headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA, Cookie: `sess=${sess}` }, body };
    return new Promise((resolve) => {
        $.post(opts, (err, resp, data) => {
            if (err) {
                $.log(`[ERROR] ${path} ${err}`);
                return resolve(null);
            }
            debug(`${path} → ${String(data).slice(0, 500)}`);
            const j = parseJSON(data);
            if (!j) $.log(`[ERROR] ${path} 响应不是 JSON: ${String(data).slice(0, 300)}`);
            resolve(j || { error_msg: `HTTP ${resp && resp.statusCode} ${String(data).slice(0, 100)}` });
        });
    });
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, asset) {
    const rec = { s, msg: String(msg).slice(0, 100) };
    if (asset) rec.asset = asset;
    checkinReport(STATUS_KEY, rec, { name: "什么值得买", author: "MaYIHEI", run: "http://1.1.1.1/checkin/smzdm", open: "https://apps.apple.com/app/id518213356" });
}

function parseJSON(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
}

function mask(s) {
    if (!s || s.length < 12) return "***";
    return s.slice(0, 6) + "..." + s.slice(-4);
}

// 调试日志:BoxJS 设 smzdm_debug=true 才打印接口原始响应
function debug(content) {
    if (($.getdata(DEBUG_KEY) || "false") !== "true") return;
    $.log(`[DEBUG] ${content}`);
}

function md5(str) {
    function rotateLeft(lValue, iShiftBits) {
        return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits));
    }
    function addUnsigned(lX, lY) {
        const lX8 = (lX & 0x80000000), lY8 = (lY & 0x80000000);
        const lX4 = (lX & 0x40000000), lY4 = (lY & 0x40000000);
        const lResult = (lX & 0x3FFFFFFF) + (lY & 0x3FFFFFFF);
        if (lX4 & lY4) return (lResult ^ 0x80000000 ^ lX8 ^ lY8);
        if (lX4 | lY4) {
            if (lResult & 0x40000000) return (lResult ^ 0xC0000000 ^ lX8 ^ lY8);
            else return (lResult ^ 0x40000000 ^ lX8 ^ lY8);
        }
        return (lResult ^ lX8 ^ lY8);
    }
    function F(x, y, z) { return (x & y) | ((~x) & z); }
    function G(x, y, z) { return (x & z) | (y & (~z)); }
    function H(x, y, z) { return (x ^ y ^ z); }
    function I(x, y, z) { return (y ^ (x | (~z))); }
    function FF(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(F(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }
    function GG(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(G(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }
    function HH(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(H(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }
    function II(a, b, c, d, x, s, ac) {
        a = addUnsigned(a, addUnsigned(addUnsigned(I(b, c, d), x), ac));
        return addUnsigned(rotateLeft(a, s), b);
    }
    function convertToWordArray(str) {
        let lWordCount;
        const lMessageLength = str.length;
        const lNumberOfWords_temp1 = lMessageLength + 8;
        const lNumberOfWords_temp2 = (lNumberOfWords_temp1 - (lNumberOfWords_temp1 % 64)) / 64;
        const lNumberOfWords = (lNumberOfWords_temp2 + 1) * 16;
        const lWordArray = Array(lNumberOfWords - 1);
        let lBytePosition = 0;
        let lByteCount = 0;
        while (lByteCount < lMessageLength) {
            lWordCount = (lByteCount - (lByteCount % 4)) / 4;
            lBytePosition = (lByteCount % 4) * 8;
            lWordArray[lWordCount] = (lWordArray[lWordCount] | (str.charCodeAt(lByteCount) << lBytePosition));
            lByteCount++;
        }
        lWordCount = (lByteCount - (lByteCount % 4)) / 4;
        lBytePosition = (lByteCount % 4) * 8;
        lWordArray[lWordCount] = lWordArray[lWordCount] | (0x80 << lBytePosition);
        lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
        lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
        return lWordArray;
    }
    function wordToHex(lValue) {
        let WordToHexValue = "", WordToHexValue_temp = "", lByte, lCount;
        for (lCount = 0; lCount <= 3; lCount++) {
            lByte = (lValue >>> (lCount * 8)) & 255;
            WordToHexValue_temp = "0" + lByte.toString(16);
            WordToHexValue = WordToHexValue + WordToHexValue_temp.substr(WordToHexValue_temp.length - 2, 2);
        }
        return WordToHexValue;
    }
    function utf8Encode(string) {
        string = string.replace(/\r\n/g, "\n");
        let utftext = "";
        for (let n = 0; n < string.length; n++) {
            const c = string.charCodeAt(n);
            if (c < 128) utftext += String.fromCharCode(c);
            else if ((c > 127) && (c < 2048)) {
                utftext += String.fromCharCode((c >> 6) | 192);
                utftext += String.fromCharCode((c & 63) | 128);
            } else {
                utftext += String.fromCharCode((c >> 12) | 224);
                utftext += String.fromCharCode(((c >> 6) & 63) | 128);
                utftext += String.fromCharCode((c & 63) | 128);
            }
        }
        return utftext;
    }
    let x = [], k, AA, BB, CC, DD, a, b, c, d;
    const S11 = 7, S12 = 12, S13 = 17, S14 = 22;
    const S21 = 5, S22 = 9, S23 = 14, S24 = 20;
    const S31 = 4, S32 = 11, S33 = 16, S34 = 23;
    const S41 = 6, S42 = 10, S43 = 15, S44 = 21;
    str = utf8Encode(str);
    x = convertToWordArray(str);
    a = 0x67452301; b = 0xEFCDAB89; c = 0x98BADCFE; d = 0x10325476;
    for (k = 0; k < x.length; k += 16) {
        AA = a; BB = b; CC = c; DD = d;
        a = FF(a, b, c, d, x[k + 0], S11, 0xD76AA478);
        d = FF(d, a, b, c, x[k + 1], S12, 0xE8C7B756);
        c = FF(c, d, a, b, x[k + 2], S13, 0x242070DB);
        b = FF(b, c, d, a, x[k + 3], S14, 0xC1BDCEEE);
        a = FF(a, b, c, d, x[k + 4], S11, 0xF57C0FAF);
        d = FF(d, a, b, c, x[k + 5], S12, 0x4787C62A);
        c = FF(c, d, a, b, x[k + 6], S13, 0xA8304613);
        b = FF(b, c, d, a, x[k + 7], S14, 0xFD469501);
        a = FF(a, b, c, d, x[k + 8], S11, 0x698098D8);
        d = FF(d, a, b, c, x[k + 9], S12, 0x8B44F7AF);
        c = FF(c, d, a, b, x[k + 10], S13, 0xFFFF5BB1);
        b = FF(b, c, d, a, x[k + 11], S14, 0x895CD7BE);
        a = FF(a, b, c, d, x[k + 12], S11, 0x6B901122);
        d = FF(d, a, b, c, x[k + 13], S12, 0xFD987193);
        c = FF(c, d, a, b, x[k + 14], S13, 0xA679438E);
        b = FF(b, c, d, a, x[k + 15], S14, 0x49B40821);
        a = GG(a, b, c, d, x[k + 1], S21, 0xF61E2562);
        d = GG(d, a, b, c, x[k + 6], S22, 0xC040B340);
        c = GG(c, d, a, b, x[k + 11], S23, 0x265E5A51);
        b = GG(b, c, d, a, x[k + 0], S24, 0xE9B6C7AA);
        a = GG(a, b, c, d, x[k + 5], S21, 0xD62F105D);
        d = GG(d, a, b, c, x[k + 10], S22, 0x2441453);
        c = GG(c, d, a, b, x[k + 15], S23, 0xD8A1E681);
        b = GG(b, c, d, a, x[k + 4], S24, 0xE7D3FBC8);
        a = GG(a, b, c, d, x[k + 9], S21, 0x21E1CDE6);
        d = GG(d, a, b, c, x[k + 14], S22, 0xC33707D6);
        c = GG(c, d, a, b, x[k + 3], S23, 0xF4D50D87);
        b = GG(b, c, d, a, x[k + 8], S24, 0x455A14ED);
        a = GG(a, b, c, d, x[k + 13], S21, 0xA9E3E905);
        d = GG(d, a, b, c, x[k + 2], S22, 0xFCEFA3F8);
        c = GG(c, d, a, b, x[k + 7], S23, 0x676F02D9);
        b = GG(b, c, d, a, x[k + 12], S24, 0x8D2A4C8A);
        a = HH(a, b, c, d, x[k + 5], S31, 0xFFFA3942);
        d = HH(d, a, b, c, x[k + 8], S32, 0x8771F681);
        c = HH(c, d, a, b, x[k + 11], S33, 0x6D9D6122);
        b = HH(b, c, d, a, x[k + 14], S34, 0xFDE5380C);
        a = HH(a, b, c, d, x[k + 1], S31, 0xA4BEEA44);
        d = HH(d, a, b, c, x[k + 4], S32, 0x4BDECFA9);
        c = HH(c, d, a, b, x[k + 7], S33, 0xF6BB4B60);
        b = HH(b, c, d, a, x[k + 10], S34, 0xBEBFBC70);
        a = HH(a, b, c, d, x[k + 13], S31, 0x289B7EC6);
        d = HH(d, a, b, c, x[k + 0], S32, 0xEAA127FA);
        c = HH(c, d, a, b, x[k + 3], S33, 0xD4EF3085);
        b = HH(b, c, d, a, x[k + 6], S34, 0x4881D05);
        a = HH(a, b, c, d, x[k + 9], S31, 0xD9D4D039);
        d = HH(d, a, b, c, x[k + 12], S32, 0xE6DB99E5);
        c = HH(c, d, a, b, x[k + 15], S33, 0x1FA27CF8);
        b = HH(b, c, d, a, x[k + 2], S34, 0xC4AC5665);
        a = II(a, b, c, d, x[k + 0], S41, 0xF4292244);
        d = II(d, a, b, c, x[k + 7], S42, 0x432AFF97);
        c = II(c, d, a, b, x[k + 14], S43, 0xAB9423A7);
        b = II(b, c, d, a, x[k + 5], S44, 0xFC93A039);
        a = II(a, b, c, d, x[k + 12], S41, 0x655B59C3);
        d = II(d, a, b, c, x[k + 3], S42, 0x8F0CCC92);
        c = II(c, d, a, b, x[k + 10], S43, 0xFFEFF47D);
        b = II(b, c, d, a, x[k + 1], S44, 0x85845DD1);
        a = II(a, b, c, d, x[k + 8], S41, 0x6FA87E4F);
        d = II(d, a, b, c, x[k + 15], S42, 0xFE2CE6E0);
        c = II(c, d, a, b, x[k + 6], S43, 0xA3014314);
        b = II(b, c, d, a, x[k + 13], S44, 0x4E0811A1);
        a = II(a, b, c, d, x[k + 4], S41, 0xF7537E82);
        d = II(d, a, b, c, x[k + 11], S42, 0xBD3AF235);
        c = II(c, d, a, b, x[k + 2], S43, 0x2AD7D2BB);
        b = II(b, c, d, a, x[k + 9], S44, 0xEB86D391);
        a = addUnsigned(a, AA); b = addUnsigned(b, BB);
        c = addUnsigned(c, CC); d = addUnsigned(d, DD);
    }
    return (wordToHex(a) + wordToHex(b) + wordToHex(c) + wordToHex(d)).toLowerCase();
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
