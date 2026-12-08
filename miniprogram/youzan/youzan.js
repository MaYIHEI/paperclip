/**
 * 有赞 · 有赞商城小程序每日签到领积分(影视飓风等,支持多个店铺)
 *
 * 抓取:打开店铺小程序 → 进「每日签到」页,自动抓登录 Cookie(每个店铺各进一次)
 * 签到:cron 定时给已抓的店铺逐个签到
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-08
 *
 * ===== Loon =====
 * [MITM]
 * hostname = h5.youzan.com
 * [Script]
 * request if ${url} ~= /^https:\/\/h5\.youzan\.com\/wscump\/checkin\/get_activity_by_yzuid_v2\.json/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js") with tag="有赞 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png"
 * cron "55 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js") with tag="有赞签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% h5.youzan.com
 * [Script]
 * 有赞 Cookie = type=http-request,pattern=^https:\/\/h5\.youzan\.com\/wscump\/checkin\/get_activity_by_yzuid_v2\.json,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png
 * 有赞签到 = type=cron,cronexp=55 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = h5.youzan.com
 * [rewrite_local]
 * ^https:\/\/h5\.youzan\.com\/wscump\/checkin\/get_activity_by_yzuid_v2\.json url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js
 * [task_local]
 * 55 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js, tag=有赞签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/youzan.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 有赞签到
 *       cron: '55 8 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "h5.youzan.com"
 *   script:
 *     - match: ^https:\/\/h5\.youzan\.com\/wscump\/checkin\/get_activity_by_yzuid_v2\.json
 *       name: 有赞 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   有赞签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/youzan/youzan.js
 *     interval: 86400
 */

const $ = new Env("有赞");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "object" && !!$argument && $argument.merge === true;
// 签到明细:签到时把要弹的通知原文存进 youzan_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存
{
    const post = $.msg.bind($), sent = [], capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) sent.push([s, b].filter(Boolean).join("\n")), $.setdata(JSON.stringify({ t: Date.now(), text: sent.join("\n\n").slice(0, 4000) }), "youzan_detail");
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/youzan 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("youzan_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-08.r1"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const CK_KEY = "youzan_data"; // {kdtId: {name, appId, checkinId, token, extra}}
const CLEAR_KEY = "youzan_clear";
const DEBUG_KEY = "youzan_debug";
const STATUS_KEY = "youzan_status";
const API = "https://h5.youzan.com";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.81(0x18005126) NetType/WIFI Language/zh_CN";
const CAPTURE_HINT = "ℹ️ 重新抓取:打开店铺小程序 → 进「每日签到」页";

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
            saveStatus("fail", String(e).slice(0, 40));
            $.msg($.name, "❌ 运行异常", `❌ ${String(e).slice(0, 200)}`);
        }
    })().finally(() => $.done());
}

// ─── 抓 Cookie ───────────────────────────────────────────────────────────────
function getCookie() {
    $.log(`[INFO] 抓取钩子触发 ${$request.url}`);
    const q = query($request.url);
    const h = $request.headers || {};
    const extra = Object.keys(h).filter((k) => k.toLowerCase() === "extra-data").map((k) => h[k])[0];
    if (!q.kdt_id || !q.app_id || !q.checkinId || !q.access_token || !extra) {
        $.log(`[WARN] 缺字段,跳过 kdt_id=${q.kdt_id} app_id=${q.app_id} checkinId=${q.checkinId} token=${!!q.access_token} extra=${!!extra}`);
        return;
    }
    const all = loadShops();
    const old = all[q.kdt_id] || {};
    // 进签到页会连发几次同一请求,凭据没变就不重复通知
    if (old.token === q.access_token && old.extra === extra && old.checkinId === q.checkinId) {
        $.log("[INFO] Cookie 未变化");
        return;
    }
    all[q.kdt_id] = { name: old.name, appId: q.app_id, checkinId: q.checkinId, token: q.access_token, extra };
    $.setdata(JSON.stringify(all), CK_KEY);
    $.setdata("", STATUS_KEY); // 新 Cookie 待签到验证,先撤掉旧的结果
    $.msg($.name, "✅ 有赞 Cookie 获取成功", `店铺:${old.name || q.kdt_id}\n已抓店铺:${Object.keys(all).length} 个`);
}

// ─── 签到 ────────────────────────────────────────────────────────────────────
async function main() {
    const all = loadShops();
    const ids = Object.keys(all);
    if (!ids.length) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "ℹ️ 抓取:开启重写规则，打开店铺小程序 → 进「每日签到」页");
        return;
    }

    const results = [];
    for (const id of ids) results.push(await signShop(id, all[id]));
    $.setdata(JSON.stringify(all), CK_KEY); // 签到时补上的店铺名写回

    const bad = results.filter((r) => r.s !== "ok");
    const good = results.filter((r) => r.s === "ok");
    const s = bad.some((r) => r.s === "cookie") ? "cookie" : bad.length ? "fail" : "ok";
    let msg;
    if (!good.length) msg = bad.length === 1 ? bad[0].sum : bad.map((r) => `${r.name} ${r.sum}`).join(" · ");
    else if (good.every((r) => r.already) && !bad.length) msg = `今日已签到 · ${good.map((r) => r.name).join(" · ")}`;
    else {
        msg = good.filter((r) => !r.already).map((r) => `${r.name} ${r.sum}`).join(" · ") || good.map((r) => `${r.name} 今日已签`).join(" · ");
        if (bad.length) msg += ` · 没完成:${bad.map((r) => r.name).join("、")}`;
    }
    saveStatus(s, msg);

    const sub = s === "cookie" ? "🚫 Cookie 已失效" : s === "fail" ? "❌ 签到失败" : good.every((r) => r.already) ? "✨ 今日已签到" : "✅ 签到成功";
    const lines = results.map((r) => r.line);
    if (s === "cookie") lines.push(CAPTURE_HINT);
    $.msg($.name, sub, lines.join("\n"));
}

// 签一个店铺,返回 {name, s, already, sum(摘要), line(通知行)}
async function signShop(id, shop) {
    const qs = `app_id=${shop.appId}&kdt_id=${id}&access_token=${shop.token}`;
    const headers = { "content-type": "application/json", "extra-data": shop.extra, "user-agent": UA, "referer": `https://servicewechat.com/${shop.appId}/18/page-frame.html` };

    if (!shop.name) {
        const meta = await request(`${API}/wscdeco/shop/get-shop-meta-info-by-kdtId.json?${qs}`, headers);
        if (meta && meta.data && meta.data.shopName) shop.name = meta.data.shopName;
    }
    const name = shop.name || `店铺 ${id}`;
    const fail = (s, sum) => ({ name, s, sum, line: `❌ ${name}:${sum}` });

    // 1. 查今日签到状态
    const info = await request(`${API}/wscump/checkin/get_activity_by_yzuid_v2.json?checkinId=${shop.checkinId}&${qs}`, headers);
    if (!info) return fail("fail", "签到状态查询无响应，稍后手动运行一次");
    if (info.code !== 0 || !info.data) {
        $.log(`[ERROR] ${name} 签到状态查询失败: ${JSON.stringify(info).slice(0, 300)}`);
        return fail("fail", `签到状态查询失败 ${info.msg || `code=${info.code}`}`.slice(0, 40));
    }
    if (info.data.isOpen === false) return fail("fail", "店铺签到活动已关闭");
    if (info.data.isCheckin) return already(name, info.data.continuesDay);

    // 2. 签到(登录失效时服务端拿不到用户,状态查询照样回「未签」,要到这一步才报错)
    const res = await request(`${API}/wscump/checkin/checkinV2.json?checkinId=${shop.checkinId}&${qs}`, headers);
    if (!res) return fail("fail", "签到请求无响应，稍后手动运行一次");
    if (res.code === 1000030071) return already(name, info.data.continuesDay);
    if (res.code === 1000000002 || /userId/.test(res.msg || "")) return fail("cookie", "登录已失效");
    const d = res.data || {};
    if (res.code !== 0 || !d.success) {
        $.log(`[ERROR] ${name} 签到失败: ${JSON.stringify(res).slice(0, 300)}`);
        return fail("fail", `签到失败 ${res.msg || `code=${res.code}`}`.slice(0, 40));
    }
    const reward = (d.list || []).filter((x) => x.isSuccess !== false).map((x) => (x.infos && x.infos.title) || "").filter(Boolean).join("、") || "成功";

    // 3. 签到后再查一次连签天数
    const after = await request(`${API}/wscump/checkin/get_activity_by_yzuid_v2.json?checkinId=${shop.checkinId}&${qs}`, headers);
    const days = after && after.data && after.data.continuesDay;
    const tail = days ? ` · 连签 ${days} 天` : "";
    return { name, s: "ok", already: false, sum: `+${reward}${tail}`, line: `✅ ${name}:签到成功 +${reward}${tail}` };
}

function already(name, days) {
    const tail = days ? ` · 连签 ${days} 天` : "";
    return { name, s: "ok", already: true, sum: `今日已签${tail}`, line: `✅ ${name}:今日已签${tail}` };
}

// ─── 工具函数 ─────────────────────────────────────────────────────────────────
function loadShops() {
    return parseJSON($.getdata(CK_KEY)) || {};
}

function query(url) {
    const out = {};
    (url.split("?")[1] || "").split("&").forEach((p) => {
        const i = p.indexOf("=");
        if (i > 0) out[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1));
    });
    return out;
}

function request(url, headers) {
    return new Promise((resolve) => {
        $.get({ url, headers }, (err, resp, data) => {
            if (err) {
                $.log(`[ERROR] ${url.split("?")[0]} ${err}`);
                return resolve(null);
            }
            debug(`${url.split("?")[0]} → ${String(data).slice(0, 500)}`);
            const j = parseJSON(data);
            if (!j) $.log(`[ERROR] ${url.split("?")[0]} 响应不是 JSON: ${String(data).slice(0, 300)}`);
            resolve(j || { msg: `HTTP ${resp && resp.statusCode} ${String(data).slice(0, 100)}` });
        });
    });
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg) {
    msg = String(msg).slice(0, 100);
    const rec = { s, msg };
    // 同一天已有带奖励的成功记录时,再次运行得到的「今日已签」不覆盖它的奖励文字
    let keep = null;
    if (s === "ok" && /^今日已/.test(msg)) {
        const old = parseJSON($.getdata(STATUS_KEY));
        if (old && old.s === "ok" && !/^今日已/.test(old.msg) && day(old.t) === day(Date.now())) keep = old;
    }
    checkinReport(STATUS_KEY, keep ? keepReward(keep, rec) : rec, { name: "有赞", author: "MaYIHEI", run: "http://1.1.1.1/checkin/youzan", open: "weixin://" });
}

// 北京时间 YYYY-MM-DD
function day(t) {
    return new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function parseJSON(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
}

// 调试日志:BoxJS 设 youzan_debug=true 才打印接口原始响应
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
