/**
 * WPS · Cookie 抓取
 *
 * 抓取:打开「WPS」APP → 进任意活动页(任务中心/福利中心,如「天天领福利」)→ 自动触发 page_info,抓 wps_sid;多个账号切换登录后各抓一次
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 */

const $ = new Env("WPS [Cookie]");

const CK_KEY = "wps_sid"; // 旧版单账号存法,签到脚本运行时会并入列表
const LIST_KEY = "wps_accounts"; // 账号列表 [{uid, sid}],按 uid 去重:同号重抓覆盖,新号追加

(async function main() {
    if (typeof $request === "undefined") {
        $.log("[ERROR] 该脚本仅作为 http-request 重写脚本运行");
        return;
    }
    if ($request.method === "OPTIONS") return;

    // page_info 请求头里带整套 cookie,从中只取 wps_sid(域 wps.cn 的持久登录态,不轮换、无需刷新)
    const cookie = ($request.headers["Cookie"] || $request.headers["cookie"] || "");
    const m = cookie.match(/(?:^|;\s*)wps_sids?=([^;]+)/);
    if (!m) {
        $.log("[WARN] 请求头里没找到 wps_sid,可能该请求未带登录态,换个活动页重试");
        return;
    }
    const sid = m[1];

    let list = [];
    try { list = JSON.parse($.getdata(LIST_KEY) || "[]"); } catch (e) {}
    if (!Array.isArray(list)) list = [];
    if ($.getdata(CK_KEY) === sid) $.setdata("", CK_KEY); // 旧存法里就是这个号,放进列表后不再重复跑
    if (list.some((a) => a && a.sid === sid)) {
        $.log("[INFO] wps_sid 未变,跳过更新");
        return;
    }

    // 用这个 wps_sid 查账号 ID,按 ID 判断是新号还是同号重新登录
    let uid = "";
    try {
        const ua = $request.headers["User-Agent"] || $request.headers["user-agent"] || "";
        const j = JSON.parse(await get("https://account.wps.cn/api/v3/islogin", sid, ua));
        if (j.result !== "ok" || !j.userid) {
            $.log(`[WARN] 抓到的 wps_sid 未登录或已失效: ${JSON.stringify(j).slice(0, 200)}`);
            return;
        }
        uid = String(j.userid);
    } catch (e) {
        $.log(`[WARN] 查账号失败,本次未保存,稍后再进活动页: ${e}`);
        return;
    }

    const i = list.findIndex((a) => a && a.uid === uid);
    const changed = i < 0 || list[i].sid !== sid;
    if (i >= 0) list[i] = { uid, sid };
    else list.push({ uid, sid });
    $.setdata(JSON.stringify(list), LIST_KEY);
    $.log(`[INFO] 已保存 ${maskUid(uid)} (${maskSid(sid)}),共 ${list.length} 个账号`);
    $.setdata("", "wps_status"); // 新 Cookie 待签到验证,先撤掉旧的体检结果
    if (changed) $.setdata(String(Date.now()), "wps_ck"); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
    $.msg("WPS", "✅ WPS Cookie 获取成功", `ℹ️ 账号:${maskUid(uid)}${i >= 0 ? "(已更新)" : "(新增)"}\nℹ️ 已保存:${list.length} 个账号`);
})().catch((e) => $.log("[ERROR] cookie 抓取失败: " + e)).finally(() => $.done());

function get(url, sid, ua) {
    const req = { url, headers: { "Cookie": `wps_sid=${sid}; wps_sids=${sid}`, "User-Agent": ua } };
    return new Promise((resolve, reject) => {
        if (typeof $task !== "undefined") {
            req.method = "GET";
            $task.fetch(req).then((r) => resolve(r.body), (e) => reject(e.error || e));
        } else {
            $httpClient.get(req, (err, resp, data) => (err ? reject(err) : resolve(data)));
        }
    });
}

function maskUid(uid) {
    return uid.length > 5 ? uid.slice(0, 3) + "***" + uid.slice(-2) : uid.slice(0, 1) + "***";
}

function maskSid(s) {
    if (!s || s.length < 12) return "已获取";
    return s.slice(0, 6) + "***" + s.slice(-4);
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
    this.done = (v = {}) => { if (typeof $done !== "undefined") $done(v); };
}
