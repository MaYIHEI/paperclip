/**
 * 签到汇总 · 一条通知看完所有签到脚本今天的结果和奖励
 *
 * 汇总:读取登记在 checkin_registry 里的各签到脚本最近一次结果;cron 每天 11:30,也可随时手动运行
 * 清除:有脚本需要重抓 Cookie 时,点汇总通知打开 http://1.1.1.1/checkin/clear,确认后只清这几个脚本的 Cookie
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-06
 *
 * ===== Loon =====
 * [Script]
 * cron "30 11 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/summary/summary.js") with tag="签到汇总", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-checkin.png"
 *
 * ===== Surge =====
 * [Script]
 * 签到汇总 = type=cron,cronexp=30 11 * * *,timeout=30,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/summary/summary.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-checkin.png
 *
 * ===== Quantumult X =====
 * [task_local]
 * 30 11 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/summary/summary.js, tag=签到汇总, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-checkin.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 签到汇总
 *       cron: '30 11 * * *'
 *       timeout: 30
 * script-providers:
 *   签到汇总:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/summary/summary.js
 *     interval: 86400
 */

const $ = new Env("Paperclip 签到汇总");

const SCRIPT_VERSION = "2026-12-06.r1"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

// 本仓库脚本 [显示名, 状态 key]:登记索引里还没有它们时兜底;没装或从未运行的脚本没有记录,自动跳过
const SCRIPTS = [
    ["微博超话", "weibotalk_status"],
    ["腾讯视频", "tenvideo_status"],
    ["米游社", "mihoyo_status"],
    ["一点万象", "newmixc_status"],
    ["小米商城", "mishop_status"],
    ["小米抽奖", "milottery_status"],
    ["小米有品", "youpin_status"],
    ["龙湖天街 App", "lhtj_app_status"],
    ["QQ音乐", "qqmusic_status"],
    ["万达电影", "wanda_status"],
    ["听听FM", "tingtingfm_status"],
    ["WPS", "wps_status"],
    ["扫描全能王", "camscanner_status"],
    ["追觅", "dreame_status"],
    ["灵狐灵购", "linghu_status"],
    ["NodeSeek", "nodeseek_status"],
    ["123社区", "pan1_status"],
    ["AgentRouter", "agentrouter_status"],
    ["网上国网", "sgcc_status"],
    ["中国移动", "cmcc_status"],
    ["小黑盒", "heybox_status"],
    ["百度网盘", "baidunetdisk_status"],
    ["徕芬", "laifen_status"],
    ["泡泡玛特", "ppmt_status"],
    ["途虎养车", "tuhu_status"],
    ["海底捞", "haidilao_status"],
    ["惠省红包墙", "huisheng_status"],
    ["名创优品", "miniso_status"],
    ["龙德广场", "longde_status"],
    ["龙湖天街", "lhtj_status"],
    ["味多美", "wedome_status"],
    ["北京华联", "bhg_status"],
    ["林里", "linli_status"],
];

// 一键清除用:各脚本「清除 Cookie」时自己会删的键,照抄各脚本的清除逻辑;AgentRouter 靠账号登录,不在这里清
const COOKIE_KEYS = {
    weibotalk_status: ["evil_tokenurl", "evil_tokenheaders", "evil_tokenbody", "evil_tokencheckinurl", "evil_tokencheckinheaders"],
    tenvideo_status: ["tenvideo_cookie"],
    mihoyo_status: ["mhy_stoken_cookie", "mhy_game_roles", "mhy_web_cookie", "mhy_web_headers"],
    newmixc_status: ["newmixc_data"],
    mishop_status: ["mishop_data"],
    milottery_status: ["milottery_data"],
    youpin_status: ["youpin_data"],
    lhtj_app_status: ["lhtj_app_data", "lhtj_app_done", "lhtj_app_target"],
    qqmusic_status: ["qqmusic_data", "qqmusic_run_state"],
    wanda_status: ["wanda_data"],
    tingtingfm_status: ["tingtingfm_data"],
    wps_status: ["wps_sid"],
    camscanner_status: ["camscanner_data"],
    dreame_status: ["dreame_data"],
    linghu_status: ["linghu_data"],
    nodeseek_status: ["nodeseek_cookie"],
    pan1_status: ["pan1_data"],
    sgcc_status: ["sgcc_session", "sgcc_device", "sgcc_sms_pending", "sgcc_sms"],
    cmcc_status: ["cmcc_login", "cmcc_score", "cmcc_constid"],
    heybox_status: ["heybox_data"],
    baidunetdisk_status: ["baidunetdisk_data", "baidunetdisk_track"],
    laifen_status: ["laifen_data"],
    ppmt_status: ["ppmt_data"],
    tuhu_status: ["tuhu_token", "tuhu_blackbox"],
    haidilao_status: ["hdl_data"],
    huisheng_status: ["huisheng_headers", "huisheng_list_body", "huisheng_a3", "huisheng_a6"],
    miniso_status: ["miniso_data"],
    longde_status: ["longde_token"],
    lhtj_status: ["lhtj_headers"],
    wedome_status: ["wedome_openid"],
    bhg_status: ["bhg_token", "bhg_mallid"],
    linli_status: ["linli_data"],
};
const CLEAR_URL = "http://1.1.1.1/checkin/clear";

// 签到状态协议 v1:各脚本把自己登记在 checkin_registry({状态 key: {name, author}}),这里按索引发现脚本
let registry = {};
try { registry = JSON.parse($.getdata("checkin_registry") || "{}") || {}; } catch (e) {}
const own = new Map(SCRIPTS.map(([name, key]) => [key, name]));
const keys = [...new Set([...own.keys(), ...Object.keys(registry)])];

// 数据地址:请求 http://1.1.1.1/checkin/all 时返回索引和全部签到状态,只读,不受开关影响,不发通知
if (typeof $request !== "undefined" && /\/checkin\/clear(\?|$)/.test($request.url)) {
    clearPage(/[?&]go=1(&|$)/.test($request.url));
} else if (typeof $request !== "undefined") {
    const status = {};
    for (const key of keys) {
        try { const r = JSON.parse($.getdata(key) || "null"); if (r) status[key] = r; } catch (e) {}
    }
    $.done({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ v: 1, t: Date.now(), registry, status }) } });
} else {
    summarize();
    pushUpdates().finally(() => $.done());
}

function summarize() {
    // 签到合集插件会传入本仓库各脚本开关,只汇总打开的;别的作者登记的脚本不受开关影响
    const enabled = typeof $argument === "object" && $argument ? $argument : null;
    const today = day(Date.now());
    const cookie = [], fail = [], ok = [];
    let unused = 0, clearable = 0;
    for (const key of keys) {
        if (enabled && own.has(key) && enabled[key.replace(/_status$/, "")] !== true) continue;
        let r;
        try { r = JSON.parse($.getdata(key) || "null"); } catch (e) { r = null; }
        if (!r) continue;
        if (r.s === "none") { unused++; continue; } // 没抓过 Cookie 或没配账号,不算问题
        const name = (registry[key] && registry[key].name) || r.name || own.get(key) || key;
        const label = `${name}${day(r.t) === today ? "" : `(${day(r.t)})`}`; // 不是今天的结果标上日期
        if (r.s === "ok") ok.push(`${label} ${reward(r.msg)}${assetText(r)}`);
        else if (r.s === "cookie") { cookie.push(label); if (COOKIE_KEYS[key]) clearable++; }
        else fail.push(`${label}(${r.msg})`);
    }

    const counts = [ok.length && `✅ ${ok.length} 成功`, cookie.length && `⚠️ ${cookie.length} 需重抓`, fail.length && `❌ ${fail.length} 失败`].filter(Boolean);
    const lines = [];
    if (cookie.length) lines.push(`需重新抓取:${cookie.join("、")}`);
    if (fail.length) lines.push(`失败:${fail.join("、")}`);
    lines.push(...ok);
    if (unused) lines.push(`未使用 ${unused} 个`);
    if (!lines.length) lines.push("暂无记录,签到脚本运行一次后会自动登记");
    if (clearable) lines.push("点这条通知可一键清除需重抓的 Cookie");
    $.msg($.name, counts.join(" · "), lines.join("\n"), clearable ? { openUrl: CLEAR_URL } : undefined);
}

// 清除页:先列出需重抓的脚本,点「清除」(带 go=1)才删它们的 Cookie;别的脚本、账号密码、任务开关都不动
function clearPage(go) {
    const todo = [];
    for (const key of keys) {
        if (!COOKIE_KEYS[key]) continue;
        let r;
        try { r = JSON.parse($.getdata(key) || "null"); } catch (e) { r = null; }
        if (r && r.s === "cookie") todo.push({ key, name: (registry[key] && registry[key].name) || r.name || own.get(key) || key });
    }
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const list = todo.map((x) => `<li>${esc(x.name)}</li>`).join("");
    let body;
    if (!todo.length) body = "<h1>没有需要重抓的脚本</h1><p>签到汇总里没有提示「需重新抓取」的脚本。</p>";
    else if (go) {
        for (const x of todo) for (const k of COOKIE_KEYS[x.key]) $.setdata("", k);
        $.log(`[clear] 已清除 ${todo.map((x) => x.name).join("、")}`);
        body = `<h1>已清除 ${todo.length} 个脚本的 Cookie</h1><ul>${list}</ul><p>打开 Cookie 抓取合集，进这几个 App 或小程序重新抓取。重新抓到后，签到汇总里的「需重抓」会在下次签到后消失。</p>`;
    } else body = `<h1>清除这 ${todo.length} 个脚本的 Cookie？</h1><ul>${list}</ul><p>只清这几个脚本，其他脚本、账号密码和任务开关都不动。</p><a class="btn" href="${CLEAR_URL}?go=1">清除</a>`;
    const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>清除需重抓的 Cookie</title><style>body{font:17px/1.6 -apple-system,sans-serif;margin:0;padding:24px 20px;color:#1c1c1e;background:#f2f2f7}@media(prefers-color-scheme:dark){body{color:#f2f2f7;background:#000}}h1{font-size:22px;margin:0 0 12px}ul{padding-left:20px}p{color:#8e8e93}.btn{display:block;text-align:center;margin-top:24px;padding:14px;border-radius:12px;background:#ff3b30;color:#fff;text-decoration:none;font-weight:600}</style></head><body>${body}</body></html>`;
    $.done({ response: { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }, body: html } });
}

// ===== 推送给 Scripting 桌面小组件和实时活动(签到合集插件里填了推送密钥才做) =====
// 失败只记日志,不重试,下次运行再发;幂等 key = 日期 + 动作 + 内容摘要,同一份内容重发不会重复扣每日额度
async function pushUpdates() {
    const arg = typeof $argument === "object" && $argument ? $argument : {};
    const auth = String(arg.push_key || "").trim();
    if (!auth || typeof $httpClient === "undefined") return;
    const date = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10); // 北京日期
    let saved = {};
    try { saved = JSON.parse($.getdata("checkin_push") || "{}") || {}; } catch (e) {}
    if (saved.date !== date) saved = { date, activity: saved.activity, reqs: {} }; // reqs 只留当天发过的请求体
    const st = liveState();
    const digest = hash(JSON.stringify(Object.assign({}, st, { t: 0 })));
    const send = async (path, key, build) => {
        if (!saved.reqs[key]) {
            const body = await build();
            if (!body) return { ok: false };
            saved.reqs[key] = Object.assign(body, { idempotency_key: key });
        }
        $.setdata(JSON.stringify(saved), "checkin_push"); // 先存再发,重发时请求体不变
        const r = await pushCall(auth, path, saved.reqs[key]);
        if (!r.ok) $.log(`[push] ${path} 失败: ${r.code}`);
        return r;
    };

    for (const id of String(arg.widget_targets || "").split(",").map((x) => x.trim()).filter(Boolean)) {
        await send(`/widget-targets/${encodeURIComponent(id)}/reload`, `${date}:reload:${id}:${digest}`, async () => ({}));
    }

    const startTarget = String(arg.activity_start_target || "").trim();
    const version = String(arg.template_version || "").trim();
    if (!startTarget || !version) return $.setdata(JSON.stringify(saved), "checkin_push");
    let act = saved.activity;
    if (act && act.date !== date) { // 跨天:先结束昨天的,再开新的
        await send(`/activities/${encodeURIComponent(act.id)}/end`, `${date}:end:${act.id}`, async () => ({ dismiss_at: new Date().toISOString() }));
        act = saved.activity = null;
    }
    if (!act) {
        const alert = { title: "签到完成", body: `${st.done}/${st.total}${st.issueCount ? ` · ${st.issueCount} 个需处理` : ""}` };
        const r = await send(`/start-targets/${encodeURIComponent(startTarget)}/start`, `${date}:start:${digest}`, async () => ({ template_version: version, state: st, alert }));
        if (r.ok && r.data && r.data.target_id) saved.activity = { id: r.data.target_id, date, digest };
    } else if (act.digest !== digest) { // 内容和上次送达的一样就不再更新
        const path = `/activities/${encodeURIComponent(act.id)}`;
        const r = await send(`${path}/update`, `${date}:update:${digest}`, async () => {
            const cur = await pushCall(auth, `${path}/state`);
            if (!cur.ok || !cur.data) { $.log(`[push] 读取实时活动状态失败: ${cur.code}`); return null; }
            return { state: st, expected_revision: cur.data.revision };
        });
        if (r.ok) act.digest = digest;
    }
    $.setdata(JSON.stringify(saved), "checkin_push");
}

// 实时活动的状态,按小组件固定的 schema:只算 7 天内有更新的 ok/cookie/fail;计数和奖励都是整数;
// 需处理按需重抓 → 失败排,最多 3 条,文字按上限截断,run/open 没有(或超长)就不带
function liveState() {
    const now = Date.now(), list = [];
    for (const key of keys) {
        let r;
        try { r = JSON.parse($.getdata(key) || "null"); } catch (e) { r = null; }
        if (!r || !["ok", "cookie", "fail"].includes(r.s) || !(r.t >= now - 7 * 86400 * 1000)) continue;
        list.push({ key, r, reg: registry[key] || {} });
    }
    const today = day(now);
    const reward = list.reduce((n, e) => {
        const m = e.r.s === "ok" && day(e.r.t) === today && String(e.r.msg || "").match(/\+\s*(\d+(\.\d+)?)/);
        return n + (m ? Number(m[1]) : 0);
    }, 0);
    const issues = list.filter((e) => e.r.s !== "ok").sort((a, b) => (a.r.s === "cookie" ? 0 : 1) - (b.r.s === "cookie" ? 0 : 1));
    const cut = (v, n) => Array.from(String(v == null ? "" : v)).slice(0, n).join(""); // 按 Unicode 字符数截断
    const link = (v, n) => (typeof v === "string" && v && Array.from(v).length <= n ? v : undefined); // 截断的链接打不开,超长就不带
    const count = (st) => list.filter((e) => e.r.s === st).length;
    return {
        v: 1, t: now, done: count("ok"), total: list.length, cookie: count("cookie"), fail: count("fail"), reward: Math.round(reward), issueCount: issues.length,
        issues: issues.slice(0, 3).map((e) => ({
            key: cut(e.key, 64), name: cut(e.reg.name || e.r.name || own.get(e.key) || e.key, 32), s: e.r.s, msg: cut(e.r.msg, 60),
            run: link(e.reg.run, 200), open: link(e.reg.open, 300),
        })),
    };
}

// Scripting 远程更新 HTTP API;不传 body 是 GET。结果 {ok, data, code}
function pushCall(auth, path, body) {
    return new Promise((resolve) => {
        const opts = { url: `https://push.scripting.fun/v1/remote-updates${path}`, headers: { Authorization: `Bearer ${auth}`, "Content-Type": "application/json" } };
        if (body) opts.body = JSON.stringify(body);
        $httpClient[body ? "post" : "get"](opts, (err, resp, data) => {
            if (err) return resolve({ ok: false, code: String(err) });
            let j = null;
            try { j = JSON.parse(data); } catch (e) {}
            resolve(j && j.ok ? { ok: true, data: j.data } : { ok: false, code: (j && j.code) || `HTTP ${resp && resp.status}` });
        });
    });
}

// 内容摘要(FNV-1a),只用来拼幂等 key
function hash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
    return h.toString(16);
}

// 成功记录里去掉「签到成功」前缀,只留奖励;没有奖励时写「今日已签」/「签到成功」
function reward(msg) {
    const m = String(msg || "").trim();
    if (/^今日已签/.test(m)) return "今日已签";
    return m.replace(/^签到成功\s*/, "") || "签到成功";
}

// 资产数值(如「积分 735」);奖励文字里已经写了就不重复
function assetText(r) {
    return r.asset && !String(r.msg || "").includes(r.asset) ? ` · ${r.asset}` : "";
}

// 北京时间 MM-DD
function day(t) {
    return new Date(t + 8 * 3600 * 1000).toISOString().slice(5, 10);
}

function Env(s) {
    this.name = s;
    this.isSurge = () => typeof $httpClient !== "undefined";
    this.isQuanX = () => typeof $task !== "undefined";
    this.isLoon = () => typeof $loon !== "undefined";
    this.log = (...a) => console.log(a.join("\n"));
    this.msg = (t = this.name, s = "", b = "", opts) => {
        const url = opts && opts.openUrl;
        if (this.isLoon()) $notification.post(t, s, b, url ? { openUrl: url } : undefined);
        else if (this.isSurge()) $notification.post(t, s, b, url ? { url } : undefined);
        else if (this.isQuanX()) $notify(t, s, b, url ? { "open-url": url } : undefined);
        console.log(["", "====📣" + t + "====", s, b].filter(Boolean).join("\n"));
    };
    this.setdata = (v, k) => {
        if (this.isSurge() || this.isLoon()) return $persistentStore.write(v, k);
        if (this.isQuanX()) return $prefs.setValueForKey(v, k);
        return false;
    };
    this.getdata = (k) => {
        if (this.isSurge() || this.isLoon()) return $persistentStore.read(k);
        if (this.isQuanX()) return $prefs.valueForKey(k);
        return null;
    };
    this.done = (v = {}) => { if (typeof $done !== "undefined") $done(v); };
}
