/**
 * 签到汇总 · 一条通知看完所有签到脚本今天的结果和奖励
 *
 * 汇总:读取登记在 checkin_registry 里的各签到脚本最近一次结果;cron 每天 11:30,也可随时手动运行
 * 战报页:点汇总通知打开 http://1.1.1.1/checkin/report,列出今天的成功和奖励、失败、需重抓;需重抓的可在页面上一键清除 Cookie
 * Surge 面板:签到合集模块里的「签到汇总」面板显示成功/需重抓/失败个数,点一下刷新
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-27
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

const SCRIPT_VERSION = "2026-12-27.r11"; // 改一次 +1,确认拉到最新版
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
    ["中国联通", "unicom_status"],
    ["小黑盒", "heybox_status"],
    ["百度网盘", "baidunetdisk_status"],
    ["徕芬", "laifen_status"],
    ["顺丰速运", "sfexpress_status"],
    ["华住会", "huazhu_status"],
    ["网易云", "netease_status"],
    ["高德地图", "amap_status"],
    ["哈啰", "hellobike_status"],
    ["爱康", "ikang_status"],
    ["什么值得买", "smzdm_status"],
    ["拼多多", "pinduoduo_status"],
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
    ["影视飓风", "youzan_status"],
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
    wps_status: ["wps_sid", "wps_accounts"],
    camscanner_status: ["camscanner_data"],
    dreame_status: ["dreame_data"],
    linghu_status: ["linghu_data"],
    nodeseek_status: ["nodeseek_cookie"],
    pan1_status: ["pan1_data"],
    sgcc_status: ["sgcc_session", "sgcc_device", "sgcc_sms_pending", "sgcc_sms"],
    cmcc_status: ["cmcc_login", "cmcc_score", "cmcc_constid"],
    unicom_status: ["unicom_login"],
    heybox_status: ["heybox_data"],
    baidunetdisk_status: ["baidunetdisk_data", "baidunetdisk_track"],
    laifen_status: ["laifen_data"],
    sfexpress_status: ["sfexpress_data"],
    huazhu_status: ["huazhu_token", "huazhu_device"],
    netease_status: ["netease_cookie"],
    amap_status: ["amap_cookie", "amap_replay"],
    hellobike_status: ["hellobike_token", "hellobike_state"],
    ikang_status: ["ikang_token"],
    smzdm_status: ["smzdm_cookie"],
    pinduoduo_status: ["pinduoduo_cookie"],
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
    youzan_status: ["youzan_data"],
};
const REPORT_URL = "http://1.1.1.1/checkin/report";
const STATE_KEY = "checkin_summary"; // 汇总脚本自己记的本月累计和 Cookie 失效时间,见 track()

// 签到状态协议 v1:各脚本把自己登记在 checkin_registry({状态 key: {name, author}}),这里按索引发现脚本
let registry = {};
try { registry = JSON.parse($.getdata("checkin_registry") || "{}") || {}; } catch (e) {}
const own = new Map(SCRIPTS.map(([name, key]) => [key, name]));
// 本仓库撤掉的脚本(作者是自己但不在 SCRIPTS 里)不再显示,别人登记的照常显示
const keys = [...new Set([...own.keys(), ...Object.keys(registry).filter((k) => own.has(k) || (registry[k] || {}).author !== "MaYIHEI")])];
// 插件参数:Loon 传对象;Surge 传字符串「k=v&k=v」,签到开关的值是脚本名,填 # 是关
const ARG = typeof $argument === "string" ? surgeArg($argument) : typeof $argument === "object" && $argument ? $argument : null;

// 数据地址:请求 http://1.1.1.1/checkin/all 时返回索引和全部签到状态,只读,不受开关影响,不发通知
if (typeof $request !== "undefined" && /\/checkin\/report(\?|$)/.test($request.url)) {
    // 页面出错时把错误显示出来;不接住的话 Loon 会把请求原样放给真的 1.1.1.1,只看到 Not Found
    try { reportPage(/[?&]clear=1(&|$)/.test($request.url)); }
    catch (e) { $.done({ response: { status: 500, headers: { "Content-Type": "text/plain; charset=utf-8" }, body: `签到战报出错(签到汇总 ${SCRIPT_VERSION}):\n${e}\n${(e && e.stack) || ""}` } }); }
} else if (typeof $request !== "undefined") {
    const status = {};
    for (const key of keys) {
        try { const r = JSON.parse($.getdata(key) || "null"); if (r) status[key] = r; } catch (e) {}
    }
    $.done({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ v: 1, t: Date.now(), registry, status }) } });
} else if (typeof $input !== "undefined" && $input && $input.purpose === "panel") {
    panel();
} else if (ARG && ARG.merge === false) {
    $.log("[INFO] 统一通知已关闭,不发汇总"); // Surge 模块没法按开关停掉这条 cron,在这里跳过
    $.done();
} else {
    summarize();
    pushUpdates().finally(() => $.done());
}

// Surge 面板:一行计数,有需重抓或失败时标黄
function panel() {
    const { ok, cookie, fail } = collect();
    const counts = [`✅ ${ok.length}`, cookie.length && `⚠️ ${cookie.length}`, fail.length && `❌ ${fail.length}`].filter(Boolean);
    $.done({ title: "签到汇总", content: ok.length + cookie.length + fail.length ? counts.join(" · ") : "暂无记录", icon: "checkmark.seal", "icon-color": cookie.length || fail.length ? "#FF9500" : "#34C759" });
}

function surgeArg(str) {
    if (!str) return null;
    const o = {};
    for (const kv of str.split("&")) {
        const i = kv.indexOf("=");
        if (i <= 0) continue;
        const k = kv.slice(0, i).trim(), v = kv.slice(i + 1).trim();
        o[k] = v === "true" ? true : v === "false" || (own.has(`${k}_status`) && v.startsWith("#")) ? false : own.has(`${k}_status`) ? true : v;
    }
    return o;
}

// 汇总当前各脚本最近一次结果;签到合集插件会传入本仓库各脚本开关,只算打开的,别的作者登记的脚本不受开关影响
function collect() {
    const enabled = ARG;
    const today = day(Date.now());
    const res = { ok: [], cookie: [], fail: [], unused: 0, unusedNames: [] };
    for (const key of keys) {
        if (enabled && own.has(key) && enabled[key.replace(/_status$/, "")] !== true) continue;
        let r;
        try { r = JSON.parse($.getdata(key) || "null"); } catch (e) { r = null; }
        if (!r) continue;
        const name = (registry[key] && registry[key].name) || r.name || own.get(key) || key;
        if (r.s === "none") { res.unused++; res.unusedNames.push(name); continue; } // 没抓过 Cookie 或没配账号,不算问题
        const reg = registry[key] || {};
        const label = `${name}${day(r.t) === today ? "" : `(${day(r.t)})`}`; // 不是今天的结果标上日期
        if (r.s === "ok") res.ok.push({ key, label, r, reg, text: `${reward(r.msg)}${assetText(r)}` });
        else if (r.s === "cookie") res.cookie.push({ key, label, r, reg, text: r.msg || "", clearable: !!COOKIE_KEYS[key] });
        else res.fail.push({ key, label, r, reg, text: r.msg || "" });
    }
    res.state = track([...res.ok, ...res.cookie, ...res.fail]);
    return res;
}

function summarize() {
    const { ok, cookie, fail, unused } = collect();
    const counts = [ok.length && `✅ ${ok.length} 成功`, cookie.length && `⚠️ ${cookie.length} 需重抓`, fail.length && `❌ ${fail.length} 失败`].filter(Boolean);
    const lines = [];
    if (cookie.length) lines.push(`需重新抓取:${cookie.map((x) => x.label).join("、")}`);
    if (fail.length) lines.push(`失败:${fail.map((x) => `${x.label}(${x.text})`).join("、")}`);
    lines.push(...ok.map((x) => `${x.label} ${x.text}`));
    if (unused) lines.push(`未使用 ${unused} 个`);
    if (!lines.length) lines.push("暂无记录,签到脚本运行一次后会自动登记");
    lines.push(cookie.some((x) => x.clearable) ? "点这条通知看战报,可一键清除需重抓的 Cookie" : "点这条通知看战报");
    $.msg($.name, counts.join(" · "), lines.join("\n"), { openUrl: REPORT_URL });
}

// 战报页:今天的成功和奖励、失败、需重抓,点一行展开详情;带 clear=1 时先清掉需重抓脚本的 Cookie(只清它们,其他脚本、账号密码、任务开关都不动)
function reportPage(clear) {
    const res = collect();
    const todo = res.cookie.filter((x) => x.clearable);
    let cleared = [];
    if (clear && todo.length) {
        for (const x of todo) for (const k of COOKIE_KEYS[x.key]) $.setdata("", k);
        cleared = todo.map((x) => x.label);
        $.log(`[clear] 已清除 ${cleared.join("、")}`);
    }
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const fmt = (t) => new Date(t + 8 * 3600 * 1000).toISOString().slice(5, 16).replace("T", " "); // 北京时间 MM-DD HH:MM
    const httpLink = (v) => typeof v === "string" && /^(https?|weixin):\/\//i.test(v);
    const row = (x, short) => {
        const r = x.r, reg = x.reg;
        // 脚本存了签到明细(<id>_detail,签到时要弹的通知原文)就显示全文,没有就显示状态记录里的一句话结果
        let detail = null;
        try { detail = JSON.parse($.getdata(x.key.replace(/_status$/, "_detail")) || "null"); } catch (e) {}
        if (detail && detail.prev && detail.r > r.t) detail = detail.prev; // 状态保留的是上次运行的奖励(这次只是「今日已签」),明细也用上次的
        const full = detail && detail.text ? `<div class="full">${esc(detail.text)}</div>${Math.abs(detail.t - r.t) > 10 * 60 * 1000 ? `<p class="when">以上是 ${fmt(detail.t)} 那次运行的内容</p>` : ""}` : "";
        const ck = cookieTime(x.key), age = r.s === "fail" ? "" : cookieAge(x, ck, res.state);
        const facts = [["时间", fmt(r.t)], ["结果", full ? "" : r.msg], ["资产", r.asset], ["Cookie 抓取", ck ? fmt(ck) : ""], ["Cookie 到期", r.exp ? fmt(r.exp) : ""]].filter(([, v]) => v);
        const acts = [];
        if (r.s !== "ok" && httpLink(reg.run) && /^http:\/\/1\.1\.1\.1\//.test(reg.run)) acts.push(`<button data-run="${esc(reg.run)}">立即签到</button>`);
        if (r.s !== "ok" && httpLink(reg.open)) acts.push(`<a href="${esc(reg.open)}">打开 App</a>`);
        if (r.s !== "ok") acts.push(`<button data-copy="${esc([`${x.label} ${fmt(r.t)}`, r.msg, detail && detail.text].filter(Boolean).join("\n"))}">复制</button>`);
        return `<li><details><summary><span class="n">${esc(x.label)}${age ? `<small>${esc(age)}</small>` : ""}</span><span class="t">${esc(short)}</span></summary><dl>${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>${full}${acts.length ? `<div class="acts">${acts.join("")}</div>` : ""}</details></li>`;
    };
    const sec = (title, items) => (items.length ? `<h2>${title}</h2><ul>${items.join("")}</ul>` : "");
    const parts = [];
    if (cleared.length) parts.push(`<div class="done">已清除 ${cleared.length} 个脚本的 Cookie:${esc(cleared.join("、"))}。打开 Cookie 抓取合集,进这几个 App 或小程序重新抓取。</div>`);
    const counts = [res.ok.length && `${res.ok.length} 成功`, res.cookie.length && `${res.cookie.length} 需重抓`, res.fail.length && `${res.fail.length} 失败`].filter(Boolean);
    parts.push(`<h1>签到战报</h1><p class="sub">${esc(counts.join(" · ") || "暂无记录")} · 更新于 ${fmt(Date.now()).slice(6)}</p>`);
    if (res.cookie.length) {
        parts.push(sec("⚠️ 需重新抓取", res.cookie.map((x) => row(x, cleared.length && x.clearable ? "已清除,待重抓" : x.clearable ? x.text : "账号登录,检查 BoxJS 里的账号"))));
        if (todo.length && !cleared.length) parts.push(`<a class="btn" href="${REPORT_URL}?clear=1">清除这 ${todo.length} 个脚本的 Cookie</a><p class="note">只清这几个,其他脚本、账号密码和任务开关都不动。</p>`);
    }
    parts.push(sec("❌ 失败", res.fail.map((x) => row(x, x.text))));
    parts.push(sec("✅ 成功", res.ok.map((x) => row(x, x.text))));
    const month = monthGains([...res.ok, ...res.cookie, ...res.fail], res.state);
    if (month.length) parts.push(`<h2>📈 本月累计${res.state.from ? `(${res.state.from} 起)` : ""}</h2><ul>${month.map(([n, t]) => `<li><div class="row"><span class="n">${esc(n)}</span><span class="t">${esc(t)}</span></div></li>`).join("")}</ul><p class="note">从每天的签到结果里取「+N 单位」这类奖励相加,一天跑多次按当天最多的算;认不出数字的脚本不列。</p>`);
    if (res.unused) parts.push(`<details class="unused"><summary>未使用 ${res.unused} 个</summary><p>${esc(res.unusedNames.join("、"))}</p><p class="note">没抓过 Cookie 或没配账号的脚本。</p></details>`);
    if (!res.ok.length && !res.cookie.length && !res.fail.length) parts.push(`<p>签到脚本运行一次后会自动登记。</p>`);
    const css = `body{font:16px/1.45 -apple-system,sans-serif;margin:0;padding:20px 16px 48px;color:#1c1c1e;background:#f2f2f7}h1{font-size:28px;margin:0}h2{font-size:14px;color:#8e8e93;font-weight:600;margin:26px 6px 8px}.sub,.note{color:#8e8e93;margin:4px 2px 0;font-size:14px}ul{list-style:none;margin:0;padding:0;background:#fff;border-radius:12px;overflow:hidden}li{border-bottom:.5px solid #e5e5ea}li:last-child{border:0}summary{display:flex;align-items:flex-start;gap:12px;padding:12px 16px;list-style:none;cursor:pointer}summary::-webkit-details-marker{display:none}li summary::after{content:"›";color:#c7c7cc;font-size:20px;line-height:1;transition:transform .2s}li details[open] summary::after{transform:rotate(90deg)}.n{flex:none;white-space:nowrap;font-weight:500}.n small{display:block;font-size:12px;font-weight:400;color:#8e8e93}.row{display:flex;gap:12px;padding:12px 16px}.t{flex:1;min-width:0;text-align:right;color:#8e8e93;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}details[open] .t{visibility:hidden}dl{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;margin:0;padding:0 16px 12px;font-size:14px}dt{color:#8e8e93}dd{margin:0;word-break:break-all}.full{white-space:pre-wrap;word-break:break-all;font-size:14px;margin:0 16px 12px;padding:10px 12px;border-radius:10px;background:#f2f2f7}.when{color:#8e8e93;font-size:12px;margin:-6px 16px 12px}.acts{display:flex;gap:10px;padding:0 16px 14px}.acts a,.acts button{flex:1;font:inherit;font-size:15px;padding:9px;border-radius:10px;border:0;background:#e5e5ea;color:#007aff;text-align:center;text-decoration:none}.btn{display:block;text-align:center;margin:14px 0 4px;padding:14px;border-radius:12px;background:#ff3b30;color:#fff;text-decoration:none;font-weight:600}.done{background:#e8f8ec;color:#1b7a34;padding:12px 16px;border-radius:12px;margin-bottom:16px}.unused{margin-top:26px;color:#8e8e93}.unused summary{padding:0 6px;font-size:14px;font-weight:600}.unused p{margin:8px 6px 0;font-size:14px}@media(prefers-color-scheme:dark){body{color:#f2f2f7;background:#000}ul{background:#1c1c1e}li{border-color:#38383a}.acts a,.acts button{background:#2c2c2e;color:#0a84ff}.done{background:#0f3d1c;color:#7ee29a}.full{background:#2c2c2e}}`;
    // 页面是 http://1.1.1.1,不是安全上下文,没有 navigator.clipboard,复制只能用 execCommand
    const js = `document.querySelectorAll("button[data-run]").forEach(b=>b.onclick=()=>{b.disabled=true;b.textContent="签到中…";fetch(b.dataset.run,{cache:"no-store"}).then(()=>location.replace(location.pathname)).catch(()=>{b.textContent="失败,稍后再试";b.disabled=false})});document.querySelectorAll("button[data-copy]").forEach(b=>b.onclick=()=>{const t=document.createElement("textarea");t.value=b.dataset.copy;t.readOnly=true;document.body.appendChild(t);t.select();t.setSelectionRange(0,t.value.length);const ok=document.execCommand("copy");t.remove();b.textContent=ok?"已复制":"复制失败";setTimeout(()=>b.textContent="复制",1500)})`;
    const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>签到战报</title><style>${css}</style></head><body>${parts.join("")}<script>${js}</script></body></html>`;
    $.log(`[report] 页面 ${unescape(encodeURIComponent(html)).length} 字节`);
    $.done({ response: { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }, body: html } });
}

// ===== 推送给 Scripting 桌面小组件和实时活动(签到合集插件里填了推送密钥才做) =====
// 失败只记日志,不重试,下次运行再发;幂等 key = 日期 + 动作 + 内容摘要,同一份内容重发不会重复扣每日额度
async function pushUpdates() {
    const arg = ARG || {};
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

// 本月累计 + Cookie 失效时间,存在 checkin_summary,每次汇总、打开战报、刷新面板时更新:
// month 北京时间年月,跨月清零;from 开始统计的日期(只有第一个月有);
// sum {状态 key: {单位: 数}} 本月已过去的那些天的合计;cur {状态 key: {d: 日期, g: {单位: 数}}} 最近一天的奖励,同一天取各单位的最大值
// (一天跑多次时状态多是当天累计,取最大不重复算);dead {状态 key: 第一次看到需重抓的时间},算 Cookie 用了几天才失效
function track(list) {
    const now = Date.now(), month = ym(now);
    let st = null;
    try { st = JSON.parse($.getdata(STATE_KEY) || "null"); } catch (e) {}
    if (!st) st = { month, from: day(now), sum: {}, cur: {}, dead: {} };
    else if (st.month !== month) st = { month, sum: {}, cur: {}, dead: st.dead || {} };
    for (const { key, r } of list) {
        if (r.s === "ok" && ym(r.t) === month) {
            const d = day(r.t), c = st.cur[key], g = gains(r.msg);
            if (c && c.d !== d) { st.sum[key] = addGains(st.sum[key] || {}, c.g); st.cur[key] = { d, g }; }
            else if (c) for (const u in g) c.g[u] = Math.max(c.g[u] || 0, g[u]);
            else st.cur[key] = { d, g };
        }
        const ck = cookieTime(key);
        if (r.s === "cookie" && ck && r.t >= ck) { if (!(st.dead[key] >= ck)) st.dead[key] = r.t; }
        else if (r.s === "ok") delete st.dead[key];
    }
    $.setdata(JSON.stringify(st), STATE_KEY);
    return st;
}

// 从摘要里取「+5 积分」「金币 +30」这类奖励,按单位合计;认不出的不算
function gains(msg) {
    const g = {}, put = (u, n) => { g[u] = (g[u] || 0) + Number(n); return " "; };
    const unit = "([A-Za-z\\u4e00-\\u9fa5]{1,6})", num = "(\\d+(?:\\.\\d+)?)";
    String(msg || "")
        .replace(new RegExp(`\\+\\s*${num}\\s*${unit}`, "g"), (_, n, u) => put(u, n))
        .replace(new RegExp(`${unit}\\s*\\+\\s*${num}(?![\\d.])`, "g"), (_, u, n) => put(u, n));
    return g;
}

function addGains(a, b) {
    for (const u in b) a[u] = (a[u] || 0) + b[u];
    return a;
}

// 战报「本月累计」:[[显示名, "+312 云贝 · +5 积分"]],没有可统计奖励的脚本不列
function monthGains(list, st) {
    const out = [];
    for (const x of list) {
        const c = st.cur[x.key], g = addGains(addGains({}, st.sum[x.key] || {}), c ? c.g : {});
        const text = Object.keys(g).filter((u) => g[u] > 0).map((u) => `+${Math.round(g[u] * 100) / 100} ${u}`).join(" · ");
        if (text) out.push([x.label.replace(/\(\d\d-\d\d\)$/, ""), text]);
    }
    return out;
}

// 签到状态协议的可选 key <id>_ck:抓取脚本存下 Cookie 的时间(Cookie 变了才更新)
function cookieTime(key) {
    return Number($.getdata(key.replace(/_status$/, "_ck"))) || 0;
}

// 「Cookie 已用 N 天」/「Cookie 用了 N 天失效」,按北京日期算;没有 <id>_ck 不显示
function cookieAge(x, ck, st) {
    if (!ck) return "";
    const dead = x.r.s === "cookie" && st.dead[x.key] >= ck ? st.dead[x.key] : 0;
    const n = Math.floor((dead || Date.now()) / 864e5 + 8 / 24) - Math.floor(ck / 864e5 + 8 / 24);
    if (dead) return n ? `Cookie 用了 ${n} 天失效` : "Cookie 当天失效";
    return n ? `Cookie 已用 ${n} 天` : "Cookie 今天刚抓";
}

// 成功记录里去掉「签到成功」前缀,只留奖励;没有奖励时写「今日已签」/「签到成功」
function reward(msg) {
    const m = String(msg || "").trim();
    if (/^今日已签/.test(m)) return "今日已签";
    return m.replace(/^签到成功[\s,，、:：;；·]*/, "") || "签到成功";
}

// 资产数值(如「积分 735」);奖励文字里已经写了就不重复
function assetText(r) {
    return r.asset && !String(r.msg || "").includes(r.asset) ? ` · ${r.asset}` : "";
}

// 北京时间 MM-DD
function day(t) {
    return new Date(t + 8 * 3600 * 1000).toISOString().slice(5, 10);
}

// 北京时间 YYYY-MM
function ym(t) {
    return new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 7);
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
