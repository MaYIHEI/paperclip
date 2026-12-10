/**
 * 网易云 · 网易云音乐 App 云贝签到 + 每日云贝任务
 *
 * 抓取:打开网易云音乐 App → 进「云贝中心」,自动抓登录 Cookie;换账号登录后再进一次即可添加多个账号
 * 签到:cron 云贝签到、VIP 签到、听歌/浏览/分享任务、红包雨、免费抽奖、预约领云贝(红包雨分时段,一天跑 5 次)
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = interface3.music.163.com
 * [Script]
 * request if ${url} ~= /^https:\/\/interface3\.music\.163\.com\/x?eapi\/new\/yunbei\/task\/list\/all/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js") with tag="网易云 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png"
 * cron "5 9,13,17,21,23 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js") with tag="网易云签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png", timeout=180
 *
 * ===== Surge =====
 * [MITM]
 * hostname = %APPEND% interface3.music.163.com
 * [Script]
 * 网易云 Cookie = type=http-request,pattern=^https:\/\/interface3\.music\.163\.com\/x?eapi\/new\/yunbei\/task\/list\/all,requires-body=false,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png
 * 网易云签到 = type=cron,cronexp=5 9\,13\,17\,21\,23 * * *,timeout=180,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = interface3.music.163.com
 * [rewrite_local]
 * ^https:\/\/interface3\.music\.163\.com\/x?eapi\/new\/yunbei\/task\/list\/all url script-request-header https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js
 * [task_local]
 * 5 9,13,17,21,23 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js, tag=网易云签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/netease.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 网易云签到
 *       cron: '5 9,13,17,21,23 * * *'
 *       timeout: 180
 * http:
 *   mitm:
 *     - "interface3.music.163.com"
 *   script:
 *     - match: ^https:\/\/interface3\.music\.163\.com\/x?eapi\/new\/yunbei\/task\/list\/all
 *       name: 网易云 Cookie
 *       type: request
 *       require-body: false
 * script-providers:
 *   网易云签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/app/netease/netease.js
 *     interval: 86400
 */

const $ = new Env("网易云");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 netease_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("netease_detail"), st = get("netease_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "netease_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

// 补签入口:请求 http://1.1.1.1/checkin/netease 时现跑一次签到,跑完把本脚本的签到状态作为响应返回
const CHECKIN_RUN = typeof $request !== "undefined" && /^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
if (CHECKIN_RUN) { const end = $.done.bind($); $.done = () => end({ response: { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" }, body: $.getdata("netease_status") || "{}" } }); }

const SCRIPT_VERSION = "2026-12-11.r3"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

const KEY_COOKIE = "netease_cookie";
const CLEAR_KEY = "netease_clear";
const DEBUG_KEY = "netease_debug";
const STATUS_KEY = "netease_status";
const API = "https://interface3.music.163.com/eapi/";
const UA = "NeteaseMusic 9.6.41/7870 (iPhone; iOS 27.0.1; zh_CN)";
const EAPI_KEY = "e82ckenh8dichen8";
const LISTEN_TIMES = 10; // 听歌任务每天 10 首
const SHARE_SONG_ID = 3451010797; // 分享任务用的歌曲
const TASK_BROWSE = 666; // 任务列表里「浏览会员中心」的 actionType
const TASK_SHARE = 3100317; // 任务列表里「分享歌曲」的 actionType
// 云贝中心的小游戏:只抽每天的免费次数,看广告换的次数不碰
const GAMES = [
    { name: "刮刮乐", id: 4274502, source: "AD_INCOME_SCRATCH" },
    { name: "翻卡", id: 4268502, source: "AD_INCOME_RAFFLE_FLIP" },
    { name: "扭蛋", id: 4236504, source: "AD_INCOME_GASHAPON" },
];

// ─── 抓 Cookie ───────────────────────────────────────────────────────────────
// 账号列表存在 netease_cookie:[{uid, name, token}],按用户 ID 区分;同账号重抓覆盖,新账号追加
async function getCookie() {
    $.log(`[INFO] 抓取钩子触发 ${$request.url}`);
    const h = $request.headers || {};
    // Loon 走 HTTP/2 时 Cookie 会拆成多个头,全部拼起来再找
    const cookie = Object.keys(h).filter((k) => k.toLowerCase() === "cookie").map((k) => h[k]).join("; ");
    const m = cookie.match(/(?:^|[;,\s])MUSIC_U=([^;,\s]+)/);
    if (!m) {
        $.log("[WARN] Cookie 里没有 MUSIC_U,跳过");
        return;
    }
    const token = m[1];
    const list = loadAccounts();
    // 云贝中心会连发几次同一请求,凭据没变就不重复通知
    if (list.some((a) => a.token === token)) {
        $.log("[INFO] Cookie 未变化");
        return;
    }
    const acc = await api(`MUSIC_U=${token}`, "/api/nuser/account/get");
    if (!acc || !acc.account) {
        $.log(`[WARN] 抓到的 Cookie 查不到账号,跳过: ${JSON.stringify(acc).slice(0, 200)}`);
        return;
    }
    const uid = acc.account.id, name = (acc.profile && acc.profile.nickname) || String(uid);
    const i = list.findIndex((a) => a.uid === uid);
    if (i >= 0) list[i] = { uid, name, token };
    else list.push({ uid, name, token });
    saveAccounts(list);
    if (list.length === 1) $.setdata("", STATUS_KEY); // 单账号:新 Cookie 待签到验证,先撤掉旧结果;多账号时保留,别丢了其他账号今天的累计
    $.setdata(String(Date.now()), "netease_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
    $.msg($.name, "✅ 网易云 Cookie 获取成功", `${i >= 0 ? "已更新" : "已添加"}账号:${maskName(name)}(共 ${list.length} 个)\nMUSIC_U: ${mask(token)}`);
}

// 读账号列表;旧版只存了一串 MUSIC_U,读出来当作一个还没查过用户 ID 的账号
function loadAccounts() {
    const raw = $.getdata(KEY_COOKIE);
    if (!raw) return [];
    const list = parseJSON(raw);
    return Array.isArray(list) ? list : [{ uid: 0, name: "", token: raw }];
}

function saveAccounts(list) {
    $.setdata(JSON.stringify(list), KEY_COOKIE);
}

// ─── 签到 ────────────────────────────────────────────────────────────────────
async function main() {
    const list = loadAccounts();
    if (!list.length) {
        saveStatus("none", "未抓取 Cookie");
        $.msg($.name, "🚫 缺少 Cookie", "ℹ️ 抓取:开启重写规则，打开网易云音乐 App → 进「云贝中心」");
        return;
    }
    // 多个账号同时跑:每个账号内部仍按原来的间隔一项项做,总耗时和单账号差不多,不会超时
    const res = await Promise.all(list.map((a) => runAccount(a).catch((e) => ({ s: "fail", title: "❌ 运行异常", text: `❌ 运行异常:${String(e).slice(0, 100)}`, why: String(e).slice(0, 40) }))));

    // 旧版单账号数据补上用户 ID 和昵称;同一账号重复的只留一条
    const seen = new Set(), next = [];
    list.forEach((a, k) => {
        const r = res[k];
        if (r.uid) Object.assign(a, { uid: r.uid, name: r.name });
        if (a.uid && seen.has(a.uid)) return;
        seen.add(a.uid);
        next.push(a);
    });
    if (JSON.stringify(next) !== $.getdata(KEY_COOKIE)) saveAccounts(next);

    // 一天跑多次:今日云贝按账号累计,当天的旧记录接着加
    const old = parseJSON($.getdata(STATUS_KEY));
    const today = old && old.t && day(old.t) === day(Date.now());
    // 旧版记录只有合计 gain,单账号时算到这个账号上
    const gains = !today ? {} : old.gains ? Object.assign({}, old.gains) : old.gain && res.length === 1 && res[0].uid ? { [res[0].uid]: old.gain } : {};
    res.forEach((r) => { if (r.uid) gains[r.uid] = (gains[r.uid] || 0) + (r.gain || 0); });
    const total = Object.values(gains).reduce((x, y) => x + y, 0);
    const assets = res.filter((r) => r.balance !== undefined).map((r) => r.balance);
    const asset = assets.length ? `云贝 ${assets.join(" / ")}` : undefined;

    if (res.length === 1) {
        const r = res[0];
        if (r.s !== "ok") saveStatus(r.s, r.why);
        else {
            const parts = [total > 0 ? `今日 +${total} 云贝` : "今日已签"];
            if (r.rain) parts.push(`红包雨 ${r.rain}`);
            if (r.undone.length) parts.push(`没完成:${r.undone.join("、")}`);
            saveStatus("ok", parts.join(" · "), asset, total, gains);
        }
        $.msg($.name, r.title, r.text);
        return;
    }

    const count = (s) => res.filter((r) => r.s === s).length;
    const ok = count("ok"), ck = count("cookie"), bad = count("fail");
    const parts = [`${res.length} 个账号:` + [ok && `✅ ${ok}`, ck && `🚫 ${ck}`, bad && `❌ ${bad}`].filter(Boolean).join(" · ")];
    if (total > 0) parts.push(`今日 +${total} 云贝`);
    // 有账号要重抓时整体记为需重抓,汇总里才会提醒
    saveStatus(ck ? "cookie" : bad && !ok ? "fail" : "ok", parts.join(" · "), asset, total, gains);
    const title = ck ? "🚫 有账号 Cookie 已失效" : bad ? "⚠️ 部分账号失败" : res.some((r) => r.undone && r.undone.length) ? "⚠️ 部分没完成" : res.some((r) => r.gain > 0) ? "✅ 签到成功" : "✨ 今日已签到";
    $.msg($.name, title, res.map((r, k) => `👤 ${maskName(r.name || list[k].name) || `账号 ${k + 1}`}\n${r.text}`).join("\n\n"));
}

// 跑一个账号:返回 { s, uid, name, title, text, why, gain, balance, rain, undone }
async function runAccount(a) {
    const cookie = `MUSIC_U=${a.token}`;
    const acc = await api(cookie, "/api/nuser/account/get");
    if (!acc) return { s: "fail", title: "❌ 网络无响应", text: "❌ 账号查询:无响应，稍后手动运行一次", why: "账号查询无响应" };
    if (!acc.account || acc.code === 301) return { s: "cookie", title: "🚫 Cookie 已失效", text: "❌ 登录:已失效\nℹ️ 重新抓取:打开网易云音乐 App → 进「云贝中心」", why: "登录已失效" };
    const uid = acc.account.id, name = (acc.profile && acc.profile.nickname) || a.name;

    // 每项独立跑,一项出错不影响后面
    const steps = [
        ["云贝签到", () => doSign(cookie)],
        ["VIP 签到", () => doVipSign(cookie)],
        ["听歌任务", () => doListen(cookie)],
        ["每日任务", () => doTasks(cookie)],
        ["红包雨", () => doRedPacket(cookie, uid)],
        ["抽奖", () => doGames(cookie)],
        ["预约领云贝", () => doReserve(cookie)],
    ];
    const lines = [], undone = [];
    let gain = 0, rain = "";
    for (const [n, fn] of steps) {
        let r;
        try {
            r = await fn();
        } catch (e) {
            r = { line: `❌ ${n}:${String(e).slice(0, 60)}`, undone: [n] };
        }
        lines.push(...[].concat(r.line));
        gain += r.gain || 0;
        if (r.undone) undone.push(...r.undone);
        if (r.rain) rain = r.rain;
    }

    const home = await api(cookie, "/api/pointmall/point/home/core");
    const balance = home && home.data ? home.data.yunbeiBalance : undefined;
    if (balance !== undefined) lines.push(`云贝 ${balance}`);
    const title = undone.length ? "⚠️ 部分没完成" : gain > 0 ? "✅ 签到成功" : "✨ 今日已签到";
    return { s: "ok", uid, name, title, text: lines.join("\n"), gain, balance, rain, undone };
}

// 云贝签到:已签时返回 sign:false
async function doSign(cookie) {
    const r = await api(cookie, "/api/pointmall/user/sign");
    if (!r || r.code !== 200) return fail("云贝签到", r);
    if (!r.data.sign) return { line: "✅ 云贝签到:今日已签" };
    return { line: `✅ 云贝签到:+${r.data.yunbeiNum} 云贝`, gain: r.data.yunbeiNum };
}

// 会员中心签到:加的是会员成长值,不是云贝
async function doVipSign(cookie) {
    const r = await api(cookie, "/api/vip-center-bff/task/sign");
    if (!r || r.code !== 200) return fail("VIP 签到", r);
    return { line: "✅ VIP 签到:成功" };
}

// 听歌任务「探索小众歌曲」:每天 10 次,每次领一份云贝
async function doListen(cookie) {
    const r = await api(cookie, "/api/ad/power/yunbei/distribution/list");
    if (!r || r.code !== 200 || !r.data) return fail("听歌任务", r);
    const { singleAmount } = r.data;
    let times = r.data.times || 0, gain = 0;
    while (times < LISTEN_TIMES) {
        if (gain) await wait(3, 6); // 每首之间停几秒,不连发
        const c = await api(cookie, "/api/ad/power/yunbei/distribution/create", { yunbeiAmount: singleAmount });
        if (!c || c.code !== 200 || !c.data) {
            $.log(`[ERROR] 听歌任务第 ${times + 1} 首失败: ${JSON.stringify(c).slice(0, 300)}`);
            break;
        }
        times++;
        gain += singleAmount;
    }
    if (times < LISTEN_TIMES) return { line: `⚠️ 听歌任务:${times}/${LISTEN_TIMES}${gain ? ` +${gain} 云贝` : ""}`, gain, undone: ["听歌任务"] };
    return { line: gain ? `✅ 听歌任务:+${gain} 云贝(${times}/${LISTEN_TIMES})` : `✅ 听歌任务:已完成 ${times}/${LISTEN_TIMES}`, gain };
}

// 任务列表里的「浏览会员中心」「分享歌曲」:上报一次后再查列表确认是否完成
async function doTasks(cookie) {
    const list = await api(cookie, "/api/usertool/task/list/all");
    if (!list || list.code !== 200 || !Array.isArray(list.data)) return fail("每日任务", list);
    const want = list.data.filter((t) => (t.actionType === TASK_BROWSE || t.actionType === TASK_SHARE) && !t.completed);
    for (const t of want) {
        const r = t.actionType === TASK_BROWSE
            ? await api(cookie, "/api/yunbei/click/task", { taskId: t.taskId, type: "feizhu", subAction: t.subAction || "", checkToken: "" })
            : await api(cookie, "/api/music/songshare/share/count/add", { songId: SHARE_SONG_ID });
        if (!r || r.code !== 200) $.log(`[ERROR] ${t.taskName} 上报失败: ${JSON.stringify(r).slice(0, 300)}`);
    }
    const after = want.length ? await api(cookie, "/api/usertool/task/list/all") : list;
    const done = new Set(((after && after.data) || []).filter((t) => t.completed).map((t) => t.taskId));
    const lines = [], undone = [];
    let gain = 0;
    for (const t of list.data.filter((t) => t.actionType === TASK_BROWSE || t.actionType === TASK_SHARE)) {
        if (t.completed) lines.push(`✅ ${t.taskName}:今日已完成`);
        else if (done.has(t.taskId)) lines.push(`✅ ${t.taskName}:+${t.taskPoint} 云贝`), (gain += t.taskPoint);
        else lines.push(`⚠️ ${t.taskName}:没完成，请在 App 里手动做`), undone.push(t.taskName);
    }
    return { line: lines.length ? lines : "ℹ️ 每日任务:今天没有浏览/分享任务", gain, undone };
}

// 红包雨:一天 5 个时段各有几局,本时段的次数一次跑完,按最高档领奖
async function doRedPacket(cookie, uid) {
    const info = await api(cookie, "/api/ad/listening/coin/center/red/packet/info", { userId: uid });
    if (!info || info.code !== 200 || !info.data) return fail("红包雨", info);
    const d = info.data;
    const top = (d.coinRank || []).reduce((a, b) => (b.amount > a.amount ? b : a), { rank: 0, amount: 0 });
    let played = 0, gain = 0;
    for (let i = 0; i < (d.remainingChance || 0) && d.hasChance && d.currentActivity; i++) {
        const p = await api(cookie, "/api/ad/listening/coin/center/red/packet/play", { userId: uid, activityId: d.currentActivity });
        if (!p || p.code !== 200 || !p.data) {
            $.log(`[ERROR] 红包雨开局失败: ${JSON.stringify(p).slice(0, 300)}`);
            break;
        }
        await wait(8, 10); // 和 App 里玩一局的时长差不多
        const g = await api(cookie, "/api/ad/right/direct/gain/form", { reqUid: p.data, userId: uid, source: 93, rightType: 6, bizParams: JSON.stringify({ rank: top.rank }) });
        played++;
        if (!g || g.code !== 200) {
            $.log(`[ERROR] 红包雨领奖失败: ${JSON.stringify(g).slice(0, 300)}`);
            continue;
        }
        gain += top.amount;
    }
    const acts = d.activityInfo || [];
    const used = acts.reduce((a, x) => a + (x.usedCount || 0), 0) + played;
    const all = acts.reduce((a, x) => a + (x.count || 0), 0);
    const rain = all ? `${used}/${all}` : "";
    if (!played) return { line: "ℹ️ 红包雨:本时段次数已用完", rain };
    return { line: `✅ 红包雨:+${gain} 云贝(本时段 ${played} 局，今日 ${rain})`, gain, rain };
}

// 刮刮乐 / 翻卡 / 扭蛋:只抽免费次数
async function doGames(cookie) {
    const got = [];
    let gain = 0;
    for (const g of GAMES) {
        const c = await api(cookie, "/api/middle/play/lottery/day/chance/get", { playId: g.id });
        let left = c && c.code === 200 && c.data ? c.data.remainChance : 0;
        while (left-- > 0) {
            if (got.length) await wait(2, 4);
            const r = await api(cookie, "/api/middle/play/do/lottery", { activityId: g.id, drawCount: 1, ext: JSON.stringify({ AD_COIN_CENTER_SOURCE: { sourceCode: g.source } }) });
            if (!r || r.code !== 200 || !r.data) {
                $.log(`[ERROR] ${g.name}抽奖失败: ${JSON.stringify(r).slice(0, 300)}`);
                break;
            }
            const n = (r.data.drawPrizeInfoList || []).reduce((a, x) => a + (x.winCount || 0), 0);
            got.push(`${g.name} +${n}`);
            gain += n;
        }
    }
    if (!got.length) return { line: "ℹ️ 抽奖:今日免费次数已用完" };
    return { line: `✅ 抽奖:${got.join(" · ")} 云贝`, gain };
}

// 预约领云贝:先领昨天预约的奖励,再预约明天
async function doReserve(cookie) {
    let info = await api(cookie, "/api/new/yunbei/activity/reserve/info");
    if (!info || info.code !== 200 || !info.data) return fail("预约领云贝", info);
    const out = [];
    let gain = 0;
    if (info.data.type === "PREV_BOOKED_UNCLAIMED") {
        const amount = info.data.currentAmount || 0;
        const r = await api(cookie, "/api/new/yunbei/activity/reserve/reward/receive", { reqId: info.data.reqId });
        if (r && r.code === 200) out.push(`领取 +${amount} 云贝`), (gain += amount);
        else {
            $.log(`[ERROR] 预约奖励领取失败: ${JSON.stringify(r).slice(0, 300)}`);
            out.push("昨天的奖励没领到");
        }
        info = await api(cookie, "/api/new/yunbei/activity/reserve/info");
        if (!info || !info.data) return { line: `⚠️ 预约领云贝:${out.join(" · ")}`, gain };
    }
    if (info.data.type === "PREV_CLAIMED_NO_BOOKED" || info.data.type === "NO_PREV_NO_BOOK") {
        const r = await api(cookie, "/api/new/yunbei/activity/reserve/booked", { reqId: info.data.reqId });
        if (r && r.code === 200) out.push("已预约明天");
        else {
            $.log(`[ERROR] 预约失败: ${JSON.stringify(r).slice(0, 300)}`);
            return { line: `⚠️ 预约领云贝:${out.concat("预约明天失败").join(" · ")}`, gain, undone: ["预约"] };
        }
    } else if (/BOOKED$/.test(info.data.type)) out.push("明天已预约");
    else out.push(`状态 ${info.data.type}`);
    return { line: `✅ 预约领云贝:${out.join(" · ")}`, gain };
}

function fail(name, r) {
    $.log(`[ERROR] ${name}: ${JSON.stringify(r).slice(0, 300)}`);
    const why = !r ? "无响应" : r.message || `code=${r.code}`;
    return { line: `❌ ${name}:${why}`, undone: [name] };
}

// ─── 工具函数 ─────────────────────────────────────────────────────────────────
// 调网易云 eapi 接口:请求体按 App 的 eapi 格式加密,响应是明文 JSON
function api(cookie, path, data = {}) {
    const text = JSON.stringify(data);
    const plain = `${path}-36cd479b6b5-${text}-36cd479b6b5-${md5Hex(`nobody${path}use${text}md5forencrypt`)}`;
    const body = `params=${aesEcbHex(plain, EAPI_KEY)}`;
    const url = API + path.replace(/^\/api\//, "");
    const headers = { "content-type": "application/x-www-form-urlencoded", "cookie": cookie, "user-agent": UA };
    return new Promise((resolve) => {
        $.post({ url, headers, body }, (err, resp, res) => {
            if (err) {
                $.log(`[ERROR] ${path} ${err}`);
                return resolve(null);
            }
            debug(`${path} ${text} → ${String(res).slice(0, 500)}`);
            const j = parseJSON(res);
            if (!j) $.log(`[ERROR] ${path} 响应不是 JSON: ${String(res).slice(0, 300)}`);
            resolve(j || { message: `HTTP ${resp && resp.statusCode} ${String(res).slice(0, 100)}` });
        });
    });
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg, asset, gain, gains) {
    const rec = { s, msg: String(msg).slice(0, 100) };
    if (asset) rec.asset = asset;
    if (gain !== undefined) rec.gain = gain; // 今日累计云贝(所有账号合计)
    if (gains) rec.gains = gains; // 按用户 ID 的今日累计,同一天再次运行时接着加
    checkinReport(STATUS_KEY, rec, { name: "网易云", author: "MaYIHEI", run: "http://1.1.1.1/checkin/netease", open: "https://apps.apple.com/app/id590338362" });
}

// 随机停 min~max 秒
function wait(min, max) {
    return new Promise((resolve) => setTimeout(resolve, (min + Math.random() * (max - min)) * 1000));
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

// 昵称脱敏:留首尾各一个字
function maskName(s) {
    s = String(s || "");
    if (s.length <= 2) return s ? s[0] + "*" : "";
    return s[0] + "*".repeat(Math.min(s.length - 2, 3)) + s[s.length - 1];
}

// 调试日志:BoxJS 设 netease_debug=true 才打印接口原始响应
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

// ============ 纯 JS AES-128-ECB 加密 + MD5(Loon 等环境没有 crypto;与 node:crypto 对拍一致)============

const _SB = [];
(function () {
    const p = [], l = [];
    let x = 1;
    for (let i = 0; i < 256; i++) {
        p[i] = x;
        x ^= (x << 1) ^ (x & 0x80 ? 0x11b : 0);
        p[i] &= 0xff;
    }
    for (let i = 0; i < 255; i++) l[p[i]] = i;
    let si = 0;
    for (let i = 0; i < 256; i++) {
        let xx = si ? p[255 - l[si]] : 0;
        let t = xx;
        for (let r = 0; r < 4; r++) {
            t = ((t << 1) | (t >>> 7)) & 0xff;
            xx ^= t;
        }
        xx = (xx ^ 0x63) & 0xff;
        _SB[si] = xx;
        si = si ? p[(l[si] + 1) % 255] : 1;
    }
})();
const _RCON = [1, 2, 4, 8, 16, 32, 64, 128, 27, 54];
function _xt(a) { return ((a << 1) ^ (a & 0x80 ? 0x11b : 0)) & 0xff; }
function _mul(a, b) {
    let r = 0;
    for (; b; b >>= 1) {
        if (b & 1) r ^= a;
        a = _xt(a);
    }
    return r;
}
function _keyExp(key) {
    const Nk = key.length / 4, Nr = Nk + 6, w = [];
    for (let i = 0; i < Nk; i++) w[i] = [key[4 * i], key[4 * i + 1], key[4 * i + 2], key[4 * i + 3]];
    for (let i = Nk; i < 4 * (Nr + 1); i++) {
        let t = w[i - 1].slice();
        if (i % Nk === 0) {
            t.push(t.shift());
            t = t.map((b) => _SB[b]);
            t[0] ^= _RCON[i / Nk - 1];
        } else if (Nk > 6 && i % Nk === 4) {
            t = t.map((b) => _SB[b]);
        }
        w[i] = w[i - Nk].map((b, j) => b ^ t[j]);
    }
    return { w, Nr };
}
function _enc(inp, ks) {
    let s = [[], [], [], []];
    for (let i = 0; i < 16; i++) s[i % 4][i >> 2] = inp[i];
    const ar = (k) => {
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) s[r][c] ^= k[c][r];
    };
    ar(ks.w.slice(0, 4));
    for (let rd = 1; rd < ks.Nr; rd++) {
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s[r][c] = _SB[s[r][c]];
        for (let r = 1; r < 4; r++) {
            const row = s[r].slice();
            for (let c = 0; c < 4; c++) s[r][c] = row[(c + r) % 4];
        }
        for (let c = 0; c < 4; c++) {
            const a = [s[0][c], s[1][c], s[2][c], s[3][c]];
            s[0][c] = _mul(a[0], 2) ^ _mul(a[1], 3) ^ a[2] ^ a[3];
            s[1][c] = a[0] ^ _mul(a[1], 2) ^ _mul(a[2], 3) ^ a[3];
            s[2][c] = a[0] ^ a[1] ^ _mul(a[2], 2) ^ _mul(a[3], 3);
            s[3][c] = _mul(a[0], 3) ^ a[1] ^ a[2] ^ _mul(a[3], 2);
        }
        ar(ks.w.slice(4 * rd, 4 * rd + 4));
    }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s[r][c] = _SB[s[r][c]];
    for (let r = 1; r < 4; r++) {
        const row = s[r].slice();
        for (let c = 0; c < 4; c++) s[r][c] = row[(c + r) % 4];
    }
    ar(ks.w.slice(4 * ks.Nr, 4 * ks.Nr + 4));
    const out = [];
    for (let i = 0; i < 16; i++) out[i] = s[i % 4][i >> 2];
    return out;
}
function utf8Bytes(str) {
    const out = [];
    for (const ch of unescape(encodeURIComponent(str))) out.push(ch.charCodeAt(0));
    return out;
}
// AES-ECB + Pkcs7,key 为 UTF8 字符串,输出大写 hex
function aesEcbHex(plain, keyStr) {
    const ks = _keyExp(utf8Bytes(keyStr));
    const data = utf8Bytes(plain);
    const pad = 16 - (data.length % 16);
    for (let i = 0; i < pad; i++) data.push(pad);
    let hex = "";
    for (let i = 0; i < data.length; i += 16) for (const b of _enc(data.slice(i, i + 16), ks)) hex += b.toString(16).padStart(2, "0");
    return hex.toUpperCase();
}

function md5Hex(str) {
    const rol = (n, c) => (n << c) | (n >>> (32 - c));
    const s = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
        5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
        4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
        6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    const K = [];
    for (let i = 0; i < 64; i++) K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    const m = utf8Bytes(str);
    const origLen = m.length;
    m.push(0x80);
    while (m.length % 64 !== 56) m.push(0);
    const bitLen = origLen * 8;
    for (let i = 0; i < 8; i++) m.push(Math.floor(bitLen / Math.pow(2, 8 * i)) & 0xff);
    for (let off = 0; off < m.length; off += 64) {
        const M = [];
        for (let i = 0; i < 16; i++)
            M[i] = (m[off + i * 4]) | (m[off + i * 4 + 1] << 8) | (m[off + i * 4 + 2] << 16) | (m[off + i * 4 + 3] << 24);
        let A = a0, B = b0, C = c0, D = d0;
        for (let i = 0; i < 64; i++) {
            let F, g;
            if (i < 16) { F = (B & C) | (~B & D); g = i; }
            else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
            else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
            else { F = C ^ (B | ~D); g = (7 * i) % 16; }
            F = (F + A + K[i] + M[g]) >>> 0;
            A = D; D = C; C = B;
            B = (B + rol(F, s[i])) >>> 0;
        }
        a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    const hexLE = (n) => { let h = ""; for (let i = 0; i < 4; i++) h += ((n >>> (i * 8)) & 0xff).toString(16).padStart(2, "0"); return h; };
    return hexLE(a0) + hexLE(b0) + hexLE(c0) + hexLE(d0);
}

// ─── 入口(放在最后:加密表等常量要先初始化)──────────────────────────────────
if (typeof $request !== "undefined" && !CHECKIN_RUN) {
    getCookie().finally(() => $.done());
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
