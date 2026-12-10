/**
 * 顺丰速运 · 顺丰速运 App 会员每日签到 + 积分任务
 *
 * 抓取:打开顺丰速运 App →「我的」→ 点会员/积分入口,自动抓登录凭据
 * 签到:cron 每日签到,完成可自动完成的积分任务并领取积分
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = ccsp-egmas.sf-express.com
 * [Script]
 * request if ${url} ~= /^https:\/\/ccsp-egmas\.sf-express\.com\/cx-app-member\/member\/app\/user\/universalSign/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js") with tag="顺丰速运 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png", requires_body=true
 * cron "45 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js") with tag="顺丰速运签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% ccsp-egmas.sf-express.com
 * [Script]
 * 顺丰速运 Cookie = type=http-request,pattern=^https:\/\/ccsp-egmas\.sf-express\.com\/cx-app-member\/member\/app\/user\/universalSign,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png
 * 顺丰速运签到 = type=cron,cronexp=45 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = ccsp-egmas.sf-express.com
 * [rewrite_local]
 * ^https:\/\/ccsp-egmas\.sf-express\.com\/cx-app-member\/member\/app\/user\/universalSign url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js
 * [task_local]
 * 45 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js, tag=顺丰速运签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/sfexpress.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 顺丰速运签到
 *       cron: '45 8 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "ccsp-egmas.sf-express.com"
 *   script:
 *     - match: ^https:\/\/ccsp-egmas\.sf-express\.com\/cx-app-member\/member\/app\/user\/universalSign
 *       name: 顺丰速运 Cookie
 *       type: request
 *       require-body: true
 * script-providers:
 *   顺丰速运签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/sfexpress/sfexpress.js
 *     interval: 86400
 */

const $ = new Env("顺丰速运");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 sfexpress_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("sfexpress_detail"), st = get("sfexpress_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "sfexpress_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/sfexpress 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("sfexpress_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-11.r2"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const CK_KEY = "sfexpress_data";
const CLEAR_KEY = "sfexpress_clear";
const DEBUG_KEY = "sfexpress_debug";
const STATUS_KEY = "sfexpress_status";
const WEB = "https://mcs-mimp-web.sf-express.com";
const API = `${WEB}/mcs-mimp/commonPost/~memberNonactivity~`;
const SIGN_TOKEN = "wwesldfs29aniversaryvdld29";
const WEB_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 mediaCode=SFEXPRESSAPP-iOS-ML";

if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    getCookie();
    $.done();
} else {
    (async () => {
        if (JSON.parse($.getdata(CLEAR_KEY) || "false")) {
            $.setdata("", CK_KEY);
            $.setdata("false", CLEAR_KEY);
            $.msg($.name, "", "✅ Cookie 已清除，请重新抓取");
            return;
        }
        try {
            await main();
        } catch (e) {
            saveStatus("fail", String(e));
            $.msg($.name, "❌ 运行异常", String(e));
        }
    })().finally(() => $.done());
}

// ─── 抓 Cookie ───────────────────────────────────────────────────────────────
// 保存 App 换取会员页登录态的整条请求,签到时原样重放,换出当天的网页登录态
function getCookie() {
    $.log(`[INFO] 抓取钩子触发 ${$request.url}`);
    const body = parseJSON($request.body);
    // App 也会为其他网页换登录态,只要会员页这条
    if (!body || body.name !== "mcs-mimp-web.sf-express.com") {
        $.log(`[INFO] 不是会员页的登录请求(${body && body.name}),跳过`);
        return;
    }
    const headers = {};
    for (const k of Object.keys($request.headers || {})) {
        const lk = k.toLowerCase();
        if (["cookie", "content-length", "host", "connection", "accept-encoding"].includes(lk)) continue;
        headers[lk] = $request.headers[k];
    }
    if (!headers.token) {
        $.log("[WARN] 请求头没有 token,跳过");
        return;
    }
    const ck = { url: $request.url, headers, body: $request.body };

    // 打开会员页会连发几次,登录 token 没变就不重复通知
    const old = parseJSON($.getdata(CK_KEY));
    $.setdata(JSON.stringify(ck), CK_KEY);
    if (old && old.headers && old.headers.token === headers.token) {
        $.log("[INFO] Cookie 未变化,已更新为最新请求");
        return;
    }
    $.setdata("", STATUS_KEY); // 新 Cookie 待签到验证,先撤掉旧的结果
    $.msg($.name, "✅ 顺丰速运 Cookie 获取成功", `token: ${mask(headers.token)}`);
    $.setdata(String(Date.now()), "sfexpress_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
}

// ─── 签到 ────────────────────────────────────────────────────────────────────
async function main() {
    const ck = parseJSON($.getdata(CK_KEY));
    if (!ck || !ck.url || !ck.headers) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "请先开启重写规则，打开顺丰速运 App →「我的」→ 点会员/积分入口");
        return;
    }

    // 1. 重放 App 请求,换会员页登录态
    const cookie = await login(ck);
    if (!cookie) return;

    // 2. 签到
    const lines = [];
    const today = await call("integralSignV2Service~getTodaySign", {}, cookie);
    if (!today) return fail("查询签到状态无响应", "❌ 网络无响应");
    if (!today.success) return fail(`查询签到状态失败 ${errMsg(today)}`, "❌ 查询签到状态失败");
    let signText, days, prizes = [];
    if (today.obj && today.obj.signed) {
        days = today.obj.dayCount;
        signText = `今日已签到，连签 ${days} 天`;
    } else {
        const s = await call("integralSignV2Service~sign", { tab: 2 }, cookie);
        if (!s) return fail("签到请求无响应", "❌ 网络无响应");
        if (!s.success || !s.obj) return fail(`签到失败 ${errMsg(s)}`, "❌ 签到失败");
        prizes = ((s.obj.award && s.obj.award.productDTOList) || []).map((p) => p.productName).filter(Boolean);
        days = s.obj.dayCount;
        signText = `成功，连签 ${days} 天` + (prizes.length ? `，获得 ${prizes.join("、")}` : "");
    }
    lines.push(`✅ 签到:${signText}`);

    // 3. 积分任务:未完成的逐个完成(要寄件等真实操作的会失败,跳过),再一次领取全部奖励
    const list = await call("integralTaskStrategyService~queryPointTaskAndSignFromES", { channelType: "1" }, cookie);
    const tasks = (list && list.success && list.obj && list.obj.taskTitleLevels) || [];
    if (!list || !list.success) $.log(`[WARN] 任务列表获取失败 ${list ? errMsg(list) : "无响应"}`);
    let done = 0;
    for (const t of tasks) {
        if (t.status !== 2) continue;
        const r = await post(`${WEB}/mcs-mimp/commonRoutePost/memberEs/taskRecord/finishTask`, { taskCode: t.taskCode }, cookie);
        const ok = r && r.success && r.obj === true;
        $.log(`[INFO] 任务「${t.title}」${ok ? "已完成" : "跳过," + (!r ? "无响应" : r.success ? "需要在 App 里实际操作" : errMsg(r))}`);
        if (ok) done++;
    }
    const reward = await post(`${WEB}/mcs-mimp/commonNoLoginPost/~memberNonactivity~integralTaskStrategyService~fetchTasksReward`, { channelType: "1" }, cookie);
    const got = ((reward && reward.success && reward.obj) || []).reduce((n, x) => n + (Number(x.point) || 0), 0);
    if (!reward || !reward.success) $.log(`[WARN] 领取任务积分失败 ${reward ? errMsg(reward) : "无响应"}`);
    lines.push(`${reward && reward.success ? "✅" : "⚠️"} 积分任务:完成 ${done} 个，领取 +${got} 积分`);

    // 4. 查积分余额
    const after = await call("integralTaskStrategyService~queryPointTaskAndSignFromES", { channelType: "1" }, cookie);
    const total = after && after.success && after.obj ? after.obj.totalPoint : undefined;
    if (total !== undefined) lines.push(`ℹ️ 当前积分:${total}`);

    const signed = !/^今日已签到/.test(signText);
    // 摘要:奖励在前、连签在后,40 字内;有领到任务积分时不用「今日已」开头,免得同一天再跑时被「今日已签到」的旧记录规则当成无奖励
    const parts = [prizes.length && `获得 ${prizes.join("、")}`, got && `任务 +${got} 积分`, days != null && `连签 ${days} 天`].filter(Boolean);
    const msg = (signed || got ? parts.join(" · ") : `今日已签到${days != null ? ` · 连签 ${days} 天` : ""}`).slice(0, 40) || "签到完成";
    saveStatus("ok", msg, total !== undefined ? `积分 ${total}` : undefined);
    $.msg($.name, signed ? "✅ 签到成功" : "✨ 今日已签到", lines.join("\n"));
}

// 重放 App 请求拿 sign,再用 sign 换会员页登录 Cookie;失败时写状态、通知,返回空
async function login(ck) {
    const r = await request("POST", ck.url, ck.headers, ck.body);
    if (!r) {
        fail("登录请求无响应", "❌ 网络无响应");
        return "";
    }
    const sign = r.json && r.json.success && r.json.obj && r.json.obj.sign;
    if (!sign) {
        const m = r.json ? errMsg(r.json) : `HTTP ${r.status}`;
        saveStatus("cookie", `登录失效 ${m}`);
        $.msg($.name, "🚫 Cookie 已失效", `${m}\n请打开顺丰速运 App →「我的」→ 点会员/积分入口重新抓取`);
        return "";
    }
    const biz = JSON.stringify({ path: "/up-member/newHome", supportShare: "YES", from: "autoappmy" });
    const url = `${WEB}/mcs-mimp/share/app/activityRedirect?sign=${encodeURIComponent(sign)}&source=SFAPP&bizCode=${encodeURIComponent(biz)}`;
    const jump = await request("GET", url, { "user-agent": WEB_UA }, undefined, true);
    const cookie = pickCookies(jump && jump.headers, ["sessionId", "JSESSIONID", "_login_user_id_", "_login_mobile_"]);
    if (!/sessionId=/.test(cookie)) {
        fail(`换取会员页登录态失败 HTTP ${jump ? jump.status : "无响应"}`, "❌ 登录会员页失败");
        return "";
    }
    return cookie;
}

function fail(msg, title) {
    // 会员页提示用户信息失效时,按需要重新抓取处理
    saveStatus(/用户信息失效|重新进入/.test(msg) ? "cookie" : "fail", msg);
    $.msg($.name, title, msg);
}

// ─── 工具函数 ─────────────────────────────────────────────────────────────────
function call(path, body, cookie) {
    return post(API + path, body, cookie);
}

// 会员页接口:带 signature 请求头的 JSON POST
async function post(url, body, cookie) {
    const ts = String(Date.now());
    const headers = {
        "content-type": "application/json",
        "accept": "application/json, text/plain, */*",
        "cookie": cookie,
        "timestamp": ts,
        "signature": md5(`token=${SIGN_TOKEN}&timestamp=${ts}&sysCode=MCS-MIMP-CORE`),
        "syscode": "MCS-MIMP-CORE",
        "platform": "SFAPP",
        "channel": "autoappmy",
        "origin": WEB,
        "user-agent": WEB_UA,
    };
    const r = await request("POST", url, headers, JSON.stringify(body));
    if (!r) return null;
    return r.json || { success: false, errorMessage: `HTTP ${r.status} ${String(r.body).slice(0, 100)}` };
}

// 返回 { status, headers, body, json };网络错误返回 null
function request(method, url, headers, body, noRedirect) {
    return new Promise((resolve) => {
        const req = { url, headers };
        if (body !== undefined) req.body = body;
        if (noRedirect) {
            req["auto-redirect"] = false; // Loon / Surge
            req.opts = { redirection: false }; // Quantumult X
        }
        (method === "POST" ? $.post : $.get)(req, (err, resp, data) => {
            if (err) {
                $.log(`[ERROR] ${url.split("?")[0]} ${err}`);
                return resolve(null);
            }
            const status = resp && (resp.status || resp.statusCode);
            debug(`${url.split("?")[0]} → HTTP ${status} ${String(data).slice(0, 500)}`);
            const json = parseJSON(data);
            if (!json && !noRedirect) $.log(`[ERROR] ${url.split("?")[0]} 响应不是 JSON: ${String(data).slice(0, 300)}`);
            resolve({ status, headers: (resp && resp.headers) || {}, body: data, json });
        });
    });
}

// 从响应头的 Set-Cookie 里取指定名字的 Cookie(各平台可能合并成一个字符串)
function pickCookies(headers, names) {
    const key = Object.keys(headers || {}).find((k) => k.toLowerCase() === "set-cookie");
    const raw = key ? [].concat(headers[key]).join("\n") : "";
    const out = [];
    for (const n of names) {
        const m = raw.match(new RegExp(`(?:^|[\\n,]\\s*)${n}=([^;\\s,]+)`));
        if (m) out.push(`${n}=${m[1]}`);
    }
    return out.join("; ");
}

function errMsg(j) {
    return j.errorMessage || j.message || JSON.stringify(j).slice(0, 200);
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, asset) {
    msg = String(msg).slice(0, 100);
    // 同一天已有带奖励的成功记录时,再次运行得到的「今日已签」不覆盖它的奖励文字,只合并本次的资产等信息
    let keep = null;
    if (s === "ok" && /^今日已/.test(msg)) {
        const old = parseJSON($.getdata(STATUS_KEY));
        if (old && old.s === "ok" && !/^今日已/.test(old.msg) && day(old.t) === day(Date.now())) keep = old;
    }
    const rec = { s, msg, asset };
    checkinReport(STATUS_KEY, keep ? keepReward(keep, rec) : rec, { name: "顺丰速运", author: "MaYIHEI", run: "http://1.1.1.1/checkin/sfexpress", open: "https://apps.apple.com/app/id899529698" });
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

// 调试日志:BoxJS 设 sfexpress_debug=true 才打印接口原始响应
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

/**
 * 轻量 MD5 实现 (基于 Joseph Myers 公版实现 v2.2,~3KB)
 * 输入 utf-8 字符串,输出 32 位小写 hex
 */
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
