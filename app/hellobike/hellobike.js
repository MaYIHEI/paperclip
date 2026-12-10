/**
 * 哈啰 · 哈啰 App 福利中心每日签到 + 定时开宝箱、领限时礼物(奖励金)
 *
 * 抓取:打开哈啰 App →「福利中心」页,自动抓登录 Cookie
 * 签到:cron 每 5 分钟运行:当天第一次签到并通知,之后宝箱、限时礼物到点就领(不通知,结果在签到汇总里看)
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = api.hellobike.com
 * [Script]
 * request if ${url} ~= /^https:\/\/api\.hellobike\.com\/api\?common\.welfare\./i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js") with tag="哈啰 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png"
 * cron "0-59/5 * * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js") with tag="哈啰签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% api.hellobike.com
 * [Script]
 * 哈啰 Cookie = type=http-request,pattern=^https:\/\/api\.hellobike\.com\/api\?common\.welfare\.,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png
 * 哈啰签到 = type=cron,cronexp=0-59/5 * * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = api.hellobike.com
 * [rewrite_local]
 * ^https:\/\/api\.hellobike\.com\/api\?common\.welfare\. url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js
 * [task_local]
 * 0-59/5 * * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js, tag=哈啰签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/hellobike.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 哈啰签到
 *       cron: '0-59/5 * * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "api.hellobike.com"
 *   script:
 *     - match: ^https:\/\/api\.hellobike\.com\/api\?common\.welfare\.
 *       name: 哈啰 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   哈啰签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/hellobike/hellobike.js
 *     interval: 86400
 */

const $ = new Env("哈啰");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 hellobike_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("hellobike_detail"), st = get("hellobike_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "hellobike_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/hellobike 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("hellobike_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-11.r3"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const KEY_TOKEN = "hellobike_token";
const STATE_KEY = "hellobike_state"; // 当天进度:签到、宝箱/礼物次数与下次可领时间
const CLEAR_KEY = "hellobike_clear";
const DEBUG_KEY = "hellobike_debug";
const STATUS_KEY = "hellobike_status";
const API = "https://api.hellobike.com/api";
const HEADERS = {
    "accept": "application/json, text/plain, */*",
    "content-type": "application/json",
    "origin": "https://m.hellobike.com",
    "referer": "https://m.hellobike.com/",
    "accept-language": "zh-CN,zh-Hans;q=0.9",
    "user-agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Ariver/1.0.15  NebulaSDK; app=easybike; version=7.0.95 WK RVKType(1) NebulaX/1.0.0",
};
const RECAPTURE = "ℹ️ 重新抓取:打开哈啰 App →「福利中心」页";

if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    getCookie();
    $.done();
} else {
    (async () => {
        if (JSON.parse($.getdata(CLEAR_KEY) || "false")) {
            $.setdata("", KEY_TOKEN);
            $.setdata("", STATE_KEY);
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
    // 福利中心一进页面会连发十几个请求,凭据没变就不重复通知
    if ($.getdata(KEY_TOKEN) === token) {
        $.log("[INFO] Cookie 未变化");
        return;
    }
    $.setdata(token, KEY_TOKEN);
    $.setdata("", STATUS_KEY); // 新 Cookie 待签到验证,先撤掉旧的结果
    const st = loadState();
    $.setdata(String(Date.now()), "hellobike_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
    st.warned = false;
    $.setdata(JSON.stringify(st), STATE_KEY);
    $.msg($.name, "✅ 哈啰 Cookie 获取成功", `token: ${mask(token)}`);
}

// ─── 签到 / 宝箱 / 限时礼物 ──────────────────────────────────────────────────
async function main() {
    const token = $.getdata(KEY_TOKEN);
    if (!token) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "ℹ️ 抓取:开启重写规则，打开哈啰 App →「福利中心」页");
        return;
    }
    const st = loadState();
    const now = Date.now();
    const lines = [];
    let signedNow = false;

    // 1. 每日签到:当天还没签过才请求
    if (!st.signed) {
        const r = await call(token, "common.welfare.sign", { newWelfare: true });
        if (authFailed(r, st)) return;
        const d = (r && r.code === 0 && r.data) || null;
        if (!d) {
            $.log(`[ERROR] 签到失败: ${JSON.stringify(r).slice(0, 300)}`);
            const m = (r ? `签到失败 ${r.msg || `code=${r.code}`}` : "签到请求无响应").slice(0, 40);
            saveStatus("fail", m);
            $.msg($.name, "❌ 签到失败", `❌ 每日签到:${m}`);
            return;
        }
        st.signed = true;
        st.streak = (String(d.title || "").match(/连签(\d+)天/) || [])[1] || "";
        if (d.doSignThisTime) {
            st.sign = Number(d.bountyCountToday) || 0;
            signedNow = true;
            lines.push(`✅ 每日签到:+${st.sign} 奖励金${st.streak ? `(已连签 ${st.streak} 天)` : ""}`);
        } else {
            lines.push("✅ 每日签到:今日已签");
        }
    }

    // 2. 宝箱:到下次可开时间才查,能开就开(只开普通宝箱,不看视频)
    if (now >= st.boxNext && !st.boxDone) {
        const q = await call(token, "common.welfare.query.treasure.box", {});
        if (authFailed(q, st)) return;
        const b = (q && q.code === 0 && q.data) || null;
        if (!b) {
            $.log(`[ERROR] 宝箱查询失败: ${JSON.stringify(q).slice(0, 300)}`);
            lines.push("⚠️ 宝箱:查询失败");
        } else if (!b.show || b.todayOpenCount >= b.maxDailyCount) {
            st.boxDone = true;
            lines.push(`ℹ️ 宝箱:今天已开满 ${b.todayOpenCount} 次`);
        } else if (b.status === "AVAILABLE") {
            const o = await call(token, "common.welfare.open.treasure.box", { boxType: 1 });
            if (authFailed(o, st)) return;
            const od = (o && o.data) || {};
            if (o && o.code === 0 && od.success) {
                st.boxN += 1;
                st.box += Number(od.rewardAmount) || 0;
                st.boxNext = Number(od.nextAvailableTime) || now + 5 * 60 * 1000;
                lines.push(`✅ 宝箱:+${od.rewardAmount} 奖励金(今天第 ${od.todayOpenCount} 次)`);
            } else {
                $.log(`[WARN] 宝箱没开成: ${JSON.stringify(o).slice(0, 300)}`);
                st.boxNext = now + 5 * 60 * 1000;
                lines.push("⚠️ 宝箱:没开成，稍后再试");
            }
        } else {
            st.boxNext = Number(b.nextAvailableTime) || now + 5 * 60 * 1000;
            lines.push(`ℹ️ 宝箱:冷却中，${clock(st.boxNext)} 可开`);
        }
    }

    // 3. 限时礼物:每轮可领一次,领到时返回下一轮开始时间;冷却中只回 code 0、没有 data
    if (now >= st.giftNext) {
        const g = await call(token, "common.welfare.banner.gift", {});
        if (authFailed(g, st)) return;
        if (g && g.code === 0 && g.data && g.data.nextCycleStartTime) {
            st.giftN += 1;
            st.giftNext = Number(g.data.nextCycleStartTime);
            lines.push(`✅ 限时礼物:已领取，下一轮 ${clock(st.giftNext)}`);
        } else if (g && g.code === 0) {
            st.giftNext = now + 5 * 60 * 1000;
            lines.push("ℹ️ 限时礼物:还没到下一轮");
        } else {
            $.log(`[WARN] 限时礼物失败: ${JSON.stringify(g).slice(0, 300)}`);
            st.giftNext = now + 5 * 60 * 1000;
            lines.push("⚠️ 限时礼物:领取失败");
        }
    }
    $.setdata(JSON.stringify(st), STATE_KEY);

    if (!lines.length) {
        if (!CHECKIN_RUN) {
            $.log("[INFO] 宝箱和限时礼物都还没到时间,本次不请求");
            return;
        }
        lines.push(`ℹ️ 宝箱、限时礼物:还没到时间(宝箱 ${st.boxDone ? "今天已开满" : `${clock(st.boxNext)} 可开`})`);
    }

    // 4. 奖励金余额
    const p = await call(token, "user.taurus.pointInfo", { pointType: 1 });
    const pd = (p && p.code === 0 && p.data) || null;
    const asset = pd ? `奖励金 ${pd.points}(¥${pd.amount})` : undefined;
    saveStatus("ok", summary(st), asset);

    // 当天第一次签到、或手动「立即签到」才弹通知(通知内容会进日志);其余定时运行只更新签到汇总,结果打进日志
    if (!(signedNow || CHECKIN_RUN)) $.log(lines.join("\n"));
    else {
        if (st.boxN || st.giftN) lines.push(`ℹ️ 今天累计:${[st.boxN ? `宝箱 ${st.boxN} 次 +${st.box}` : "", st.giftN ? `限时礼物 ${st.giftN} 次` : ""].filter(Boolean).join(" · ")}`);
        if (asset) lines.push(asset);
        $.msg($.name, signedNow ? "✅ 签到成功" : "✨ 今日已签到", lines.join("\n"));
    }
}

// 摘要:今天拿到了什么
function summary(st) {
    const parts = [];
    if (st.sign) parts.push(`签到 +${st.sign} 奖励金`);
    if (st.boxN) parts.push(`宝箱 ${st.boxN} 次 +${st.box}`);
    if (st.giftN) parts.push(`限时礼物 ${st.giftN} 次`);
    if (!st.sign) parts.unshift("今日已签到");
    if (st.streak) parts.push(`连签 ${st.streak} 天`);
    return parts.join(" · ");
}

// 登录失效:服务端回 code 103「登录信息已失效」;每 5 分钟都会运行,同一个 Cookie 只提醒一次
function authFailed(r, st) {
    if (!r || String(r.code) !== "103") return false;
    saveStatus("cookie", "登录已失效");
    if (!st.warned) {
        st.warned = true;
        $.setdata(JSON.stringify(st), STATE_KEY);
        $.msg($.name, "🚫 Cookie 已失效", `❌ 登录:已失效\n${RECAPTURE}`);
    }
    return true;
}

// 当天进度,过了北京时间零点自动重置
function loadState() {
    const today = day(Date.now());
    const old = parseJSON($.getdata(STATE_KEY)) || {};
    const fresh = { day: today, signed: false, sign: 0, streak: "", boxN: 0, box: 0, boxNext: 0, boxDone: false, giftN: 0, giftNext: 0, warned: !!old.warned };
    return old.day === today ? Object.assign(fresh, old) : fresh;
}

// ─── 工具函数 ────────────────────────────────────────────────────────────────
function call(token, action, extra) {
    const body = JSON.stringify(Object.assign({ from: "h5", systemCode: 61, platform: 4, version: "7.0.95", action, token }, extra));
    const url = `${API}?${action}`;
    return new Promise((resolve) => {
        $.post({ url, headers: Object.assign({ token }, HEADERS), body }, (err, resp, data) => {
            if (err) {
                $.log(`[ERROR] ${action} ${err}`);
                return resolve(null);
            }
            debug(`${action} → ${String(data).slice(0, 500)}`);
            const j = parseJSON(data);
            if (!j) $.log(`[ERROR] ${action} 响应不是 JSON: ${String(data).slice(0, 300)}`);
            resolve(j || { msg: `HTTP ${resp && resp.statusCode} ${String(data).slice(0, 100)}` });
        });
    });
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, asset) {
    const rec = { s, msg: String(msg).slice(0, 100) };
    if (asset) rec.asset = asset;
    checkinReport(STATUS_KEY, rec, { name: "哈啰", author: "MaYIHEI", run: "http://1.1.1.1/checkin/hellobike", open: "https://apps.apple.com/app/id1165227346" });
}

// 北京时间 YYYY-MM-DD
function day(t) {
    return new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

// 北京时间 HH:MM
function clock(t) {
    return new Date(t + 8 * 3600 * 1000).toISOString().slice(11, 16);
}

function parseJSON(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
}

function mask(s) {
    if (!s || s.length < 12) return "***";
    return s.slice(0, 6) + "..." + s.slice(-4);
}

// 调试日志:BoxJS 设 hellobike_debug=true 才打印接口原始响应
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
