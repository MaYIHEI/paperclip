/**
 * 拼多多 · 每日签到领现金(含每天 3 次免费抽奖) + 百亿补贴会员打卡,并每天自动续期 Cookie
 *
 * 抓取:打开拼多多 App(首页即可),自动抓登录 Cookie
 * 签到:cron 每天先续期 Cookie,再签到领现金与百亿补贴打卡
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-29
 *
 * ===== Loon =====
 * [MITM]
 * hostname = api.pinduoduo.com
 * [Script]
 * request if ${url} ~= /^https:\/\/api\.pinduoduo\.com\/api\/alexa\/homepage\/hub(\?|$)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js") with tag="拼多多 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png"
 * cron "40 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js") with tag="拼多多签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% api.pinduoduo.com
 * [Script]
 * 拼多多 Cookie = type=http-request,pattern=^https:\/\/api\.pinduoduo\.com\/api\/alexa\/homepage\/hub(\?|$),requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png
 * 拼多多签到 = type=cron,cronexp=40 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = api.pinduoduo.com
 * [rewrite_local]
 * ^https:\/\/api\.pinduoduo\.com\/api\/alexa\/homepage\/hub(\?|$) url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js
 * [task_local]
 * 40 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js, tag=拼多多签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/pinduoduo.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 拼多多签到
 *       cron: '40 8 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "api.pinduoduo.com"
 *   script:
 *     - match: ^https:\/\/api\.pinduoduo\.com\/api\/alexa\/homepage\/hub(\?|$)
 *       name: 拼多多 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   拼多多签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/pinduoduo/pinduoduo.js
 *     interval: 86400
 */

const $ = new Env("拼多多");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 pinduoduo_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("pinduoduo_detail"), st = get("pinduoduo_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "pinduoduo_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/pinduoduo 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("pinduoduo_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-29.r3"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

// {token, uid, uin, tokenCapturedAt, updatedAt};快递组件也从 BoxJS 读这一项,字段名别改
const KEY_COOKIE = "pinduoduo_cookie";
const CLEAR_KEY = "pinduoduo_clear";
const DEBUG_KEY = "pinduoduo_debug";
const STATUS_KEY = "pinduoduo_status";
const CK_KEY = "pinduoduo_ck";
const WEB = "https://m.pinduoduo.net";
// 换成普通浏览器的 UA,打卡页不返回打卡信息
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 ===  iOS/27.0.1 Model/iPhone15,3 BundleID/com.xunmeng.pinduoduo AppVersion/8.37.0 AppBuild/202612201602 pversion/0";
const RECAPTURE = "ℹ️ 重新抓取:打开拼多多 App(首页即可)";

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
    $.log("[INFO] 抓取钩子触发");
    const h = $request.headers || {};
    const key = Object.keys(h).find((k) => k.toLowerCase() === "accesstoken");
    const token = key ? String(h[key]) : "";
    const uid = ($request.url.match(/[?&]pdduid=(\d+)/) || [])[1];
    if (token.length <= 20 || !uid || uid === "0") {
        $.log("[WARN] 请求里没有登录信息(未登录?),跳过");
        return;
    }
    const old = readCookie();
    if (old.token === token && old.uid === uid) {
        $.log("[INFO] Cookie 未变化");
        return;
    }
    saveCookie({ token, uid, uin: old.uid === uid ? old.uin : "" }, old);
    $.setdata("", STATUS_KEY); // 新 Cookie 待签到验证,先撤掉旧的结果
    $.msg($.name, "✅ 拼多多 Cookie 获取成功", `token: ${mask(token)}`);
}

// ─── 续期 + 签到领现金 + 百亿补贴打卡 ───────────────────────────────────────────
async function main() {
    if (!readCookie().token) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "ℹ️ 抓取:开启重写规则，打开拼多多 App(首页即可)");
        return;
    }

    const renewLine = await renew();

    const cash = await signCash();
    if (cash.login) return cookieFailed();

    const bybt = await checkBybt();
    if (bybt.login) return cookieFailed();

    // 有一项没完成就算失败,签到战报才会提醒
    const undone = [...cash.undone, ...bybt.undone];
    const parts = [...cash.parts, ...bybt.parts];
    if (undone.length) parts.push(`没完成:${undone.join("、")}`);
    const asset = [cash.asset, bybt.asset].filter(Boolean).join(" · ");
    saveStatus(undone.length ? "fail" : "ok", parts.join(" · ") || "今日已签", asset);
    $.msg($.name, undone.length ? "⚠️ 部分没完成" : cash.signed ? "✅ 签到成功" : "✨ 今日已签", [...cash.lines, ...bybt.lines, renewLine, asset].filter(Boolean).join("\n"));
}

// signCash / checkBybt 都返回 {parts 写进状态的奖励, undone 没完成的项, lines 通知正文, asset 余额};parts 用「+数字 单位」,签到汇总靠它算本月累计

// 每日签到领现金 + 抽奖:sign_in 的 result 0 本次签到 / 2 今日已签;金额单位分
async function signCash() {
    const r = await signIn();
    if (isLoginError(r)) return { login: true };
    if (!r || (r.result !== 0 && r.result !== 2)) {
        const why = reason(r);
        return { parts: [], undone: [`签到领现金(${why})`], lines: [`❌ 签到领现金:${why}`] };
    }
    const signed = r.result === 0;
    const draw = await drawLottery();
    const st = await signStatus();
    const label = signed ? `签到成功${st && st.today_amount > 0 ? ` +${yuan(st.today_amount)}` : ""}` : "今日已签";
    const got = draw.times ? `抽奖 ${draw.times} 次 +${yuan(draw.won)}` : "";
    return {
        signed,
        parts: [signed && label, got].filter(Boolean),
        undone: draw.err ? [`抽奖(${draw.err})`] : [],
        lines: [
            `${signed ? "✅" : "✨"} 签到领现金:${label}`,
            got && `🎁 ${got}`,
            draw.err ? `❌ 抽奖:${draw.err}` : !got && "ℹ️ 抽奖:今日无可用次数",
        ].filter(Boolean),
        asset: st && st.amount >= 0 ? `签到现金 ${yuan(st.amount)}` : "",
    };
}

// 签到抽奖:每天 3 次免费,只抽面板上已有的次数(不下单刷次数)
async function drawLottery() {
    const panel = await lotteryPanel();
    if (!panel) return { times: 0, won: 0, err: "没查到次数" };
    let times = 0, won = 0;
    for (let i = 0; i < Math.min(panel.rest_lottery_chance || 0, 10); i++) {
        const r = await lottery();
        if (!r || r.result !== true) return { times, won, err: reason(r) };
        times++;
        won += (r.reward_list || []).reduce((n, x) => n + (Number(x.withdraw_amount) || 0), 0);
    }
    return { times, won };
}

// 百亿补贴会员打卡:走 m.pinduoduo.net 代理 + Cookie
async function checkBybt() {
    const before = await query();
    if (isLoginError(before)) return { login: true };
    if (!before || !before.success || !before.result) return bybtFail("查询失败", before);

    const sign = before.result.sign_in;
    const items = (sign && sign.seven_sign_item_list) || [];
    // 每天一项,status:0 今天可打 / 2 还没到 / 3 已打
    const today = items.find((x) => x.status === 0);
    const point = Number(before.result.point) || 0;
    const done = (line, part, total = point) => ({ parts: part ? [part] : [], undone: [], lines: [line], asset: `积分 ${total}` });
    // 查询成功但没有 sign_in = 该账号当前没有打卡活动,不算失败
    if (!sign) return done("ℹ️ 百亿补贴打卡:当前无打卡活动");
    if (!today || sign.sign_btn_status !== 0) return done("✨ 百亿补贴打卡:今日已打卡");
    if (today.is_draw) return done("ℹ️ 百亿补贴打卡:今日抽奖日,未自动抽奖", "百亿补贴抽奖日未抽");

    const r = await api("manual_sign", { is_draw: false });
    if (isLoginError(r)) return { login: true };
    if (!r || !r.success) return bybtFail("打卡失败", r);

    // 以复查结果为准:积分涨了或今天那项不再可打,才算打上
    const after = await query();
    const now = after && after.success && after.result;
    if (!now) return bybtFail("打卡已提交，但没查到结果", after);
    const total = Number(now.point) || 0, gain = total - point;
    const left = ((now.sign_in && now.sign_in.seven_sign_item_list) || []).find((x) => x.status === 0);
    if (gain <= 0 && left && now.sign_in.sign_btn_status === 0) return bybtFail("打卡已提交，但没有生效", r);
    const got = gain > 0 ? `+${gain} 积分` : "打卡成功";
    return done(`✅ 百亿补贴打卡:${got}`, `百亿补贴 ${got}`, total);
}

function bybtFail(what, r) {
    const m = `${what} ${reason(r)}`.slice(0, 60);
    return { parts: [], undone: [`百亿补贴打卡(${m})`], lines: [`❌ 百亿补贴打卡:${m}`] };
}

const yuan = (n) => `${(n / 100).toFixed(2)} 元`;

// 用现有 token 换一次登录,服务器给了新的就存下;失败不影响签到,登录是否失效以签到接口为准
async function renew() {
    const ck = readCookie();
    const r = await request(`https://api.pinduoduo.com/api/galilei/refresh/token?pdduid=${ck.uid}`, { access_token: ck.token }, { accesstoken: ck.token });
    if (!r || String(r.access_token || "").length <= 20) return `⚠️ Cookie 续期:失败 ${reason(r)}`;
    const cur = readCookie();
    if (cur.token !== ck.token) return "ℹ️ Cookie 续期:期间已抓到新 Cookie"; // 别用旧结果盖掉刚抓到的
    saveCookie({ token: r.access_token, uid: String(r.uid || ck.uid), uin: r.uin || ck.uin }, ck);
    return `✅ Cookie 续期:${r.access_token === ck.token ? "正常" : "已换新"}`;
}

const query = () => api("index", { access_from: "home" });

// 40001:登录失效
const isLoginError = (r) => !!r && Number(r.error_code) === 40001;

function cookieFailed() {
    saveStatus("cookie", "登录已失效");
    $.msg($.name, "🚫 Cookie 已失效", `❌ 登录:已失效\n${RECAPTURE}`);
}

function reason(r) {
    if (!r) return "请求无响应";
    return r.error_msg || (r.error_code !== undefined ? `code=${r.error_code}` : r.result !== undefined ? `result=${r.result}` : "返回异常");
}

// ─── 工具函数 ────────────────────────────────────────────────────────────────
function readCookie() {
    return parseJSON($.getdata(KEY_COOKIE)) || {};
}

function saveCookie(next, old) {
    const now = Date.now(), changed = next.token !== old.token;
    $.setdata(JSON.stringify({ ...next, tokenCapturedAt: changed ? now : old.tokenCapturedAt || now, updatedAt: now }), KEY_COOKIE);
    if (changed) $.setdata(String(now), CK_KEY); // Cookie 更换时间,签到战报显示 Cookie 已用几天
}

function api(name, body) {
    const ck = readCookie();
    const cookie = [`PDDAccessToken=${ck.token}`, `pdd_user_id=${ck.uid}`, ck.uin && `pdd_user_uin=${ck.uin}`].filter(Boolean).join("; ");
    return request(`${WEB}/proxy/api/api/brand-burberry/bybt_point/${name}?pdduid=${ck.uid}`, body, { Origin: WEB, Referer: `${WEB}/tandy_vase.html`, Cookie: cookie });
}

// 签到领现金接口:api.pinduoduo.com/api/amazon/rome,认 accesstoken 头(非 Cookie)
const signIn = () => rome(`v6/sign_in?pdduid=${readCookie().uid}`, { action_type: 0, sign_scene: "user_retention", platform: 2, fun_pl: 11, send_coupon: 0, sign_card: 0, silence_send_coupon: true });
const signStatus = () => rome(`v6/query_sign_status?page_sn=10211&pdduid=${readCookie().uid}&fun_pl=11&in_index=false`, null, "GET");
const lottery = () => rome(`lottery?pdduid=${readCookie().uid}`, { support_memo: true, fun_pl: 11 });

// 抽奖面板:取剩余次数 rest_lottery_chance(单键 combo_query,面板直接在顶层,不在 .result 下)
async function lotteryPanel() {
    const r = await rome(`combo_query?pdduid=${readCookie().uid}`, { keys: ["main_lottery_panel_vo"], extra_info: {}, fun_id: "0", fun_pl: 11 });
    return r && r.main_lottery_panel_vo && r.main_lottery_panel_vo.result;
}

function rome(pathAndQuery, body, method = "POST") {
    return request(`https://api.pinduoduo.com/api/amazon/rome/${pathAndQuery}`, body, { accesstoken: readCookie().token }, method);
}

function request(url, body, headers, method = "POST") {
    const path = url.replace(/^https:\/\/[^/]+|\?.*$/g, "");
    return new Promise((resolve) => {
        const opt = { url, headers: { "Content-Type": "application/json;charset=UTF-8", "User-Agent": UA, ...headers } };
        if (method !== "GET") opt.body = JSON.stringify(body);
        (method === "GET" ? $.get : $.post)(opt, (err, resp, data) => {
            if (err) {
                $.log(`[ERROR] ${path} ${err}`);
                return resolve(null);
            }
            // 续期接口的响应里有完整 token,打印前遮住
            debug(`${path} → HTTP ${resp && resp.statusCode} ${String(data).replace(/("access_token"\s*:\s*")[^"]+/g, "$1***").slice(0, 3000)}`);
            resolve(parseJSON(data) || { error_msg: `HTTP ${resp && resp.statusCode} 响应不是 JSON` });
        });
    });
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, asset) {
    const rec = { s, msg: String(msg).slice(0, 100) };
    if (asset) rec.asset = asset;
    checkinReport(STATUS_KEY, rec, { name: "拼多多", author: "MaYIHEI", run: "http://1.1.1.1/checkin/pinduoduo", open: "https://apps.apple.com/app/id1044283059" });
}

function parseJSON(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
}

function mask(s) {
    if (!s || s.length < 12) return "***";
    return s.slice(0, 4) + "..." + s.slice(-4);
}

// 调试日志:BoxJS 设 pinduoduo_debug=true 才打印接口原始响应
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
