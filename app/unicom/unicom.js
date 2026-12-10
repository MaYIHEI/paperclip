/**
 * 中国联通 · 中国联通 APP 每日签到(话费红包),抓到的 Cookie 也给 Scripting 移动组件查话费流量
 *
 * 抓取:先划掉后台的「中国联通」APP 再重新打开,APP 自动登录时抓 Cookie;多个号码用 APP 切换账号各抓一次
 * 签到:cron 每天自动签到,顺带做浏览任务、领月签奖励,多个号码依次签
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = m.client.10010.com, loginxhm.10010.com, loginxx.10010.com
 * [Script]
 * request if ${url} ~= /^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png", requires_body=true
 * response if ${url} ~= /^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png", requires_body=true
 * request if ${url} ~= /^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png"
 * cron "30 9 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js") with tag="中国联通签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% m.client.10010.com, loginxhm.10010.com, loginxx.10010.com
 * [Script]
 * 中国联通 Cookie = type=http-request,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 * 中国联通 Cookie 2 = type=http-response,pattern=^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm,requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 * 中国联通 Cookie 3 = type=http-request,pattern=^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 * 中国联通签到 = type=cron,cronexp=30 9 * * *,timeout=120,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = m.client.10010.com, loginxhm.10010.com, loginxx.10010.com
 * [rewrite_local]
 * ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 * ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm url script-response-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 * ^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 * [task_local]
 * 30 9 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js, tag=中国联通签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/unicom.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 中国联通签到
 *       cron: '30 9 * * *'
 *       timeout: 120
 * http:
 *   mitm:
 *     - "m.client.10010.com"
 *     - "loginxhm.10010.com"
 *     - "loginxx.10010.com"
 *   script:
 *     - match: ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm
 *       name: 中国联通 Cookie
 *       type: request
 *       require-body: true
 *     - match: ^https:\/\/(m\.client|loginxhm|loginxx)\.10010\.com\/mobileService\/(onLine|radomLogin)\.htm
 *       name: 中国联通 Cookie
 *       type: response
 *       require-body: true
 *     - match: ^https:\/\/m\.client\.10010\.com\/mobileserviceimportant\/home\/queryUserInfoSeven
 *       name: 中国联通 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   中国联通 Cookie:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 *     interval: 86400
 *   中国联通签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/unicom/unicom.js
 *     interval: 86400
 */

const $ = new Env("中国联通");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 unicom_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("unicom_detail"), st = get("unicom_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "unicom_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/unicom 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("unicom_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-11.r7"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const KEY_LOGIN = "unicom_login"; // [{ appId, token, cookie }],Scripting 移动组件从 BoxJS 导入
const KEY_REQ = "unicom_login_req"; // 请求阶段暂存的 appId / token_online,响应阶段配对用
const KEY_NOTIFY = "unicom_login_notify"; // { 手机号: 上次通知时间 },首页抓取 10 分钟内不重复通知
const CLEAR_KEY = "unicom_clear";
const DEBUG_KEY = "unicom_debug";
const STATUS_KEY = "unicom_status";
const RE_HOME = /\/mobileserviceimportant\/home\/queryUserInfoSeven/;
const ACT = "https://activity.10010.com/sixPalaceGridTurntableLottery";
const VERSION = "iphone_c@13.0200";
const APP_UA = `ChinaUnicom4.x/13.2 (com.chinaunicom.mobilebusiness; iOS 18.0) Alamofire/4.7.3 unicom{version:${VERSION}}`;
const WEB_UA = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)  unicom{version:${VERSION}};ltst;OSVersion/27.0.1`;
const RECAPTURE = "ℹ️ 重新抓取:划掉中国联通 APP 再重新打开";

if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    try {
        if (typeof $response !== "undefined") onLogin();
        else RE_HOME.test($request.url) ? onHome() : onLoginRequest();
    } catch (e) {
        $.log("[ERROR] 抓取失败: " + e);
    }
    $.done({});
} else {
    (async () => {
        if (JSON.parse($.getdata(CLEAR_KEY) || "false")) {
            $.setdata("", KEY_LOGIN);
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

// ─── 签到 ────────────────────────────────────────────────────────────────────
async function main() {
    const list = loadList().filter((it) => it && it.cookie);
    if (!list.length) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "ℹ️ 抓取:开启重写规则,划掉中国联通 APP 再重新打开");
        return;
    }
    const results = [];
    for (const item of list) results.push(await signOne(item));
    if (results.some((r) => r.renewed)) $.setdata(JSON.stringify(list), KEY_LOGIN);

    const multi = results.length > 1;
    const body = results.map((r) => (multi ? [`📱 ${r.phone}`, ...r.lines] : r.lines).join("\n")).join("\n\n");
    const bad = results.filter((r) => r.state !== "ok");
    const signedNow = results.some((r) => r.signedNow);
    const gain = results.map((r) => r.gain).filter(Boolean);
    const asset = results.filter((r) => r.asset).map((r) => (multi ? `${r.phone} ${r.asset}` : r.asset)).join(";");
    if (!bad.length) saveStatus("ok", signedNow ? `今日 ${gain.join(" ") || "签到成功"}` : "今日已签到", asset);
    else if (bad.some((r) => r.state === "cookie")) saveStatus("cookie", multi ? `${bad.map((r) => r.phone).join("、")} 登录已失效` : "登录已失效", asset);
    else saveStatus("fail", bad[0].error, asset);

    const title = bad.length ? (bad.some((r) => r.state === "cookie") ? "🚫 Cookie 已失效" : "❌ 签到失败") : signedNow ? "✅ 签到成功" : "✨ 今日已签到";
    $.msg($.name, title, body + (bad.some((r) => r.state === "cookie") ? `\n${RECAPTURE}` : ""));
}

// 单个号码:查签到状态(顺带验 Cookie,失效时用 token_online 续登一次)→ 签到 → 浏览任务 → 月签奖励 → 余额
async function signOne(item) {
    const phone = mask(cookieValue(item.cookie, "c_mobile") || "未知号码");
    const imei = cookieValue(item.cookie, "d_deviceCode");
    const out = { phone, lines: [], state: "ok" };
    const contPath = `/signin/getContinuous?taskId=&channel=shouye&imei=${encodeURIComponent(imei)}`;

    let cont = await act(item, "GET", contPath);
    if (!isOk(cont)) {
        $.log(`[WARN] ${phone} 查签到状态失败,尝试续登: ${JSON.stringify(cont).slice(0, 200)}`);
        if (!(await relogin(item))) {
            out.state = "cookie";
            out.lines.push("❌ 登录:已失效");
            return out;
        }
        out.renewed = true;
        cont = await act(item, "GET", contPath);
        if (!isOk(cont)) return fail(out, "查询签到状态失败", cont);
    }

    // 每日签到
    if (cont.data.todayIsSignIn === "y") {
        out.lines.push(`✅ 每日签到:今日已签(连签 ${cont.data.continueCount} 天)`);
    } else {
        const r = await act(item, "POST", "/signin/daySign", "shareCl=&shareCode=");
        const d = (r && r.data) || {};
        if (!isOk(r) || d.status !== "0000") return fail(out, `签到失败 ${d.statusDesc || (r && r.desc) || ""}`.trim(), r);
        out.signedNow = true;
        out.gain = d.redSignMessage || "";
        out.lines.push(`✅ 每日签到:${d.statusDesc || "签到成功"} ${out.gain}(连签 ${Number(cont.data.continueCount || 0) + 1} 天)`);
    }

    // 浏览任务:未完成(1)先完成再领,待领取(0)直接领
    const list = await act(item, "GET", "/task/taskList?type=2");
    const tasks = isOk(list) ? collectTasks(list.data) : [];
    if (!isOk(list)) $.log(`[WARN] ${phone} 任务列表失败: ${JSON.stringify(list).slice(0, 200)}`);
    let done = 0, sum = 0;
    for (const t of tasks) {
        if (t.taskType !== "5" || (t.taskState !== "1" && t.taskState !== "0")) continue;
        if (t.taskState === "1") {
            const c = await act(item, "GET", `/task/completeTask?taskId=${t.id}&orderId=&systemCode=QDQD`);
            if (!isOk(c)) {
                $.log(`[WARN] ${t.taskName} 完成失败: ${JSON.stringify(c).slice(0, 200)}`);
                continue;
            }
            await wait(1000);
        }
        const g = await act(item, "GET", `/task/getTaskReward?taskId=${t.id}`);
        const gd = (g && g.data) || {};
        if (isOk(g) && gd.code === "0000") {
            done++;
            sum += Number(gd.prizeCount) || 0;
            $.log(`[INFO] ${t.taskName} ${gd.prizeNameRed || gd.prizeCount || ""}`);
        } else {
            $.log(`[WARN] ${t.taskName} 领奖失败: ${JSON.stringify(g).slice(0, 200)}`);
        }
        await wait(1000);
    }
    if (done) out.lines.push(`✅ 浏览任务:完成 ${done} 个 +${sum.toFixed(2)}元`);

    // 月签有礼:可领(1)的领掉
    const month = await act(item, "GET", "/floor/getMonthSign");
    for (const t of (isOk(month) && month.data.taskList) || []) {
        if (t.taskStatus !== "1") continue;
        const g = await act(item, "GET", `/task/getTaskReward?taskId=${t.taskId}&taskType=30&id=${t.id}`);
        const gd = (g && g.data) || {};
        if (isOk(g) && gd.code === "0000") out.lines.push(`✅ 月签有礼:${t.taskName} ${gd.prizeNameRed || ""}`.trim());
        else $.log(`[WARN] 月签 ${t.taskName} 领取失败: ${JSON.stringify(g).slice(0, 200)}`);
    }

    // 余额:本月话费红包(act.10010.com)+ 积分
    const tel = await act(item, "POST", "https://act.10010.com/SigninApp/convert/getTelephone", "");
    const pts = await act(item, "GET", "/signin/getIntegral");
    const parts = [];
    if (tel && tel.status === "0000" && tel.data) parts.push(`本月话费红包 ${tel.data.telephone} 元`);
    if (isOk(pts)) parts.push(`积分 ${pts.data.integralTotal}`);
    if (parts.length) {
        out.asset = parts.join(" · ");
        out.lines.push(out.asset);
    }
    return out;
}

function fail(out, msg, r) {
    $.log(`[ERROR] ${out.phone} ${msg}: ${JSON.stringify(r).slice(0, 300)}`);
    out.state = "fail";
    out.error = msg.slice(0, 40);
    out.lines.push(`❌ ${msg}`);
    return out;
}

// 任务列表 type=2:推荐/日常分组在 tagList[].taskDTOList,其余在 taskList,按 id 去重
function collectTasks(data) {
    const seen = {}, out = [];
    const all = [].concat(...((data && data.tagList) || []).map((g) => g.taskDTOList || []), (data && data.taskList) || []);
    for (const t of all) {
        if (!t || !t.id || seen[t.id]) continue;
        seen[t.id] = true;
        out.push(t);
    }
    return out;
}

// Cookie 失效时用 token_online 换一套新 Cookie;新 token 和 Cookie 写回 item,由 main 统一存回 BoxJS
async function relogin(item) {
    if (!item.appId || !item.token) {
        $.log("[WARN] 没有续登凭证(只抓到了首页 Cookie),无法续登");
        return false;
    }
    const body = `appId=${encodeURIComponent(item.appId)}&token_online=${encodeURIComponent(item.token)}&version=${VERSION}`;
    const res = await request("POST", { url: "https://m.client.10010.com/mobileService/onLine.htm", headers: { "User-Agent": APP_UA, Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" }, body });
    const j = res && parseJSON(res.data);
    if (!j || String(j.code) !== "0") {
        $.log(`[WARN] 续登失败: ${res ? String(res.data).slice(0, 200) : "无响应"}`);
        return false;
    }
    const cookie = mergeCookies(item.cookie, header(res.resp && res.resp.headers, "set-cookie"), true);
    if (!cookieValue(cookie, "ecs_token")) {
        $.log("[WARN] 续登响应里没有 ecs_token");
        return false;
    }
    item.cookie = cookie;
    item.token = str(j.token_online) || item.token;
    $.log("[INFO] 续登成功,已换新 Cookie");
    return true;
}

// 签到页接口:只认 Cookie;path 以 http 开头时用完整地址
async function act(item, method, path, body) {
    const url = /^https?:/.test(path) ? path : ACT + path;
    const headers = { "User-Agent": WEB_UA, Accept: "application/json, text/plain, */*", Origin: "https://img.client.10010.com", Referer: "https://img.client.10010.com/SigininApp/index.html?channel=shouye", Cookie: item.cookie };
    if (method === "POST") headers["Content-Type"] = "application/x-www-form-urlencoded";
    const res = await request(method, method === "POST" ? { url, headers, body: body || "" } : { url, headers });
    if (!res) return null;
    const name = url.split("?")[0].split("/").pop();
    debug(`${name} → ${String(res.data).slice(0, 500)}`);
    const j = parseJSON(res.data);
    if (!j) $.log(`[WARN] ${name} 响应不是 JSON: HTTP ${res.resp && res.resp.statusCode} ${String(res.data).slice(0, 100)}`);
    return j || { desc: `HTTP ${res.resp && res.resp.statusCode} ${String(res.data).slice(0, 60)}` };
}

function request(method, opts) {
    return new Promise((resolve) => {
        $.send(opts, method, (err, resp, data) => {
            if (err) {
                $.log(`[ERROR] ${opts.url.split("?")[0]} ${err}`);
                return resolve(null);
            }
            resolve({ resp, data });
        });
    });
}

function isOk(r) {
    return !!r && r.code === "0000" && !!r.data;
}

function loadList() {
    try {
        const list = JSON.parse($.getdata(KEY_LOGIN) || "[]");
        return Array.isArray(list) ? list : [];
    } catch (e) {
        return [];
    }
}

function wait(ms) {
    return new Promise((ok) => setTimeout(ok, ms));
}

function parseJSON(s) {
    try { return JSON.parse(s); } catch (e) { return null; }
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, asset) {
    const rec = { s, msg: String(msg).slice(0, 100) };
    if (asset) rec.asset = asset;
    checkinReport(STATUS_KEY, rec, { name: "中国联通", author: "MaYIHEI", run: "http://1.1.1.1/checkin/unicom", open: "https://apps.apple.com/app/id416457422" });
}

// 调试日志:BoxJS 设 unicom_debug=true 才打印接口原始响应
function debug(content) {
    if (($.getdata(DEBUG_KEY) || "false") !== "true") return;
    $.log(`[DEBUG] ${content}`);
}

// ─── 抓 Cookie ───────────────────────────────────────────────────────────────

// 登录请求:记下表单里的 appId / token_online(响应里不一定带 appId)
function onLoginRequest() {
    const body = $request.body || "";
    const appId = field(body, "appId");
    const token = field(body, "token_online");
    if (!appId && !token) return;
    $.setdata(JSON.stringify({ appId, token }), KEY_REQ);
}

// 登录响应:token_online 取响应体,appId 取同一次请求的;Cookie = 已存 + 请求带的 + 响应下发的
function onLogin() {
    let body;
    try {
        body = JSON.parse($response.body || "");
    } catch (e) {
        return skip("响应不是 JSON");
    }
    const data = body.data && typeof body.data === "object" ? body.data : {};
    const code = body.code === undefined ? "" : String(body.code);
    if (code && code !== "0" && code !== "0000") return skip(`登录未成功 code=${code}`);

    const setCookie = header($response.headers, "set-cookie");
    const reqCookie = requestCookie();
    let req = {};
    try {
        req = JSON.parse($.getdata(KEY_REQ) || "{}") || {};
    } catch (e) {}

    // desmobile 可能是密文,只认明文手机号
    const phone = [body.desmobile, data.desmobile, cookieValue(setCookie, "c_mobile"), cookieValue(reqCookie, "c_mobile")].map(str).find(isPhone);
    const token = str(body.token_online) || str(data.token_online) || str(req.token);
    const appId = str(body.appId) || str(data.appId) || str(req.appId);
    if (!phone || !token || !appId) {
        return skip(`缺字段:${[!phone && "手机号", !token && "token", !appId && "appId"].filter(Boolean).join("、")}`);
    }

    const r = save(phone, [[reqCookie], [setCookie, true]], { appId, token });
    if (r.error) return skip(r.error);
    $.setdata("", KEY_REQ);
    notify(phone, r);
}

// 首页查询:只更新 Cookie,不动 token;该号还没有 token 时先存 Cookie,等登录抓取补上
function onHome() {
    const reqCookie = requestCookie();
    const m = $request.url.match(/[?&]desmobiel=(\d{11})(?:&|$)/);
    const phone = [m && m[1], cookieValue(reqCookie, "c_mobile")].map(str).find(isPhone);
    if (!phone) return $.log("[WARN] 首页请求里没有手机号,跳过");

    const r = save(phone, [[reqCookie]], null);
    if (r.error) return $.log(`[WARN] ${r.error},跳过`);
    // 组件刷新也会请求首页:同号 10 分钟内只通知一次,已有完整凭证且 Cookie 没变就不通知
    if (Date.now() - lastNotify(phone) < 10 * 60 * 1000) return $.log(`[INFO] ${mask(phone)} 10 分钟内已通知过`);
    if (!r.item.token) {
        $.msg("中国联通", "✅ 中国联通 Cookie 获取成功", `ℹ️ 号码:${mask(phone)}\n⚠️ 已取 Cookie,划掉 APP 重开以获取自动续期凭证`);
        return lastNotify(phone, Date.now());
    }
    if (r.changed) notify(phone, r);
}

// 合并 Cookie 并存进 unicom_login;cred 为空时保留该号已有的 appId / token
function save(phone, sources, cred) {
    let list = [];
    try {
        list = JSON.parse($.getdata(KEY_LOGIN) || "[]");
        if (!Array.isArray(list)) list = [];
    } catch (e) {}
    const idx = list.findIndex((it) => it && cookieValue(it.cookie, "c_mobile") === phone);
    const old = idx >= 0 ? list[idx] : { appId: "", token: "", cookie: "" };

    // 换号时请求 Cookie 可能是旧号的,c_mobile 对不上就不用
    let cookie = old.cookie || "";
    for (const [src, isSet] of sources) {
        const mobile = cookieValue(src, "c_mobile");
        if (src && (!mobile || mobile === phone)) cookie = mergeCookies(cookie, src, isSet);
    }
    if (cookieValue(cookie, "c_mobile") !== phone) cookie = mergeCookies(cookie, `c_mobile=${phone}`);
    const lack = ["ecs_token", "ecs_acc"].filter((k) => !cookieValue(cookie, k));
    if (lack.length) return { error: `Cookie 里没有 ${lack.join("、")}` };

    const item = { appId: cred ? cred.appId : old.appId || "", token: cred ? cred.token : old.token || "", cookie };
    const changed = idx < 0 || item.cookie !== old.cookie || item.token !== old.token || item.appId !== old.appId;
    if (changed) {
        if (idx >= 0) list[idx] = item;
        else list.push(item);
        $.setdata(JSON.stringify(list), KEY_LOGIN);
    }
    if (cred && item.token && item.token !== old.token) $.setdata(String(Date.now()), "unicom_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
    $.log(`[INFO] ${mask(phone)} ${changed ? "已保存" : "未变"},共 ${list.length} 个号码`);
    return { item, changed, isNew: idx < 0, count: list.length };
}

function notify(phone, r) {
    $.msg("中国联通", "✅ 中国联通 Cookie 获取成功", `ℹ️ 号码:${mask(phone)}${r.isNew ? "(新增)" : "(已更新)"}\nℹ️ 已保存:${r.count} 个号码`);
    lastNotify(phone, Date.now());
}

function lastNotify(phone, t) {
    let map = {};
    try {
        map = JSON.parse($.getdata(KEY_NOTIFY) || "{}") || {};
    } catch (e) {}
    if (t === undefined) return Number(map[phone]) || 0;
    map[phone] = t;
    $.setdata(JSON.stringify(map), KEY_NOTIFY);
}

function skip(reason) {
    $.log(`[WARN] ${reason},跳过`);
    $.msg("中国联通", "⚠️ 中国联通 Cookie 未保存", `❌ ${reason}\nℹ️ 划掉 APP 重开再试;仍不行把 Loon 日志发给作者`);
}

// 请求头 Cookie;HTTP/2 多个 cookie 头可能被合成多行并带「cookie:」前缀
function requestCookie() {
    return header($request && $request.headers, "cookie").replace(/^\s*cookie:\s*/gim, "").replace(/\n/g, "; ");
}

function isPhone(p) {
    return /^1\d{10}$/.test(p);
}

function str(v) {
    return v === undefined || v === null ? "" : String(v).trim();
}

function mask(p) {
    return p.slice(0, 3) + "****" + p.slice(7);
}

// 表单或 JSON 请求体里取字段
function field(body, name) {
    try {
        const j = JSON.parse(body);
        if (j && typeof j === "object" && j[name] !== undefined) return str(j[name]);
    } catch (e) {}
    const m = String(body).match(new RegExp("(?:^|&)" + name + "=([^&]*)"));
    if (!m) return "";
    try {
        return decodeURIComponent(m[1].replace(/\+/g, " "));
    } catch (e) {
        return m[1];
    }
}

function header(headers, name) {
    for (const k in headers || {}) {
        if (k.toLowerCase() === name) {
            const v = headers[k];
            return Array.isArray(v) ? v.join(", ") : str(v);
        }
    }
    return "";
}

// Set-Cookie 可能合成一行,Expires 里也带逗号:只在「, 名字=」处切开,每段只留 name=value
function cookiePairs(s) {
    const out = [];
    for (const part of String(s || "").split(/[,;\n]\s*(?=[^;,=\s]+=)/)) {
        const pair = part.split(";")[0].trim();
        const i = pair.indexOf("=");
        if (i > 0) out.push([pair.slice(0, i).trim(), pair.slice(i + 1).trim()]);
    }
    return out;
}

function cookieValue(s, name) {
    const hit = cookiePairs(s).filter(([k]) => k === name).pop();
    return hit ? hit[1] : "";
}

// 旧 Cookie 按名字覆盖上新的,空值视为删除;isSet 时 add 是 Set-Cookie(每段只取第一个 name=value)
function mergeCookies(old, add, isSet) {
    const jar = {};
    for (const [k, v] of cookiePairs(old)) jar[k] = v;
    const pairs = isSet
        ? String(add || "").split(/,\s*(?=[^;,=\s]+=)/).map((line) => cookiePairs(line.split(";")[0])[0]).filter(Boolean)
        : cookiePairs(add);
    for (const [k, v] of pairs) {
        if (v) jar[k] = v;
        else delete jar[k];
    }
    return Object.keys(jar).map((k) => `${k}=${jar[k]}`).join("; ");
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

function Env(s) {
    this.name = s;
    this.isSurge = () => typeof $httpClient !== "undefined";
    this.isQuanX = () => typeof $task !== "undefined";
    this.isLoon = () => typeof $loon !== "undefined";
    this.log = (...a) => console.log(a.join("\n"));
    this.msg = (t = this.name, s = "", b = "") => {
        if (this.isSurge() || this.isLoon()) $notification.post(t, s, b);
        else if (this.isQuanX()) $notify(t, s, b);
        console.log(["", "====📣" + t + "====", s, b].filter(Boolean).join("\n"));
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
    this.done = (v = {}) => {
        if (typeof $done !== "undefined") $done(v);
    };
}
