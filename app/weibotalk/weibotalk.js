/**
 * 微博超话 · 微博 APP「超话」每日签到所有关注超话
 *
 * 抓取①:打开微博 APP → 我的 → 超话社区 → 我的 → 关注,抓关注列表请求(container_timeline_topicsub)
 * 抓取②:在超话页手动签到一次,抓签到请求(page/button · X-Validator 与路径绑定,必须分开抓)
 * 签到:cron 定时自动签到
 *
 * @Author: @Evilbutcher (https://github.com/evilbutcher) / @toulanboy (https://github.com/toulanboy/scripts)
 * @Modifier: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 *
 * ===== Loon =====
 * [MITM]
 * hostname = api.weibo.cn
 * [Script]
 * request if ${url} ~= /^https:\/\/api\.weibo\.cn\/2\/(statuses\/container_timeline_topicsub|page\/button)/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/weibotalk/weibotalk.cookie.js") with tag="微博超话 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/weibo.png", requires_body=true
 * cron "0 8 * * *" then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/weibotalk/weibotalk.js") with tag="微博超话签到", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/weibo.png"
 *
 * ===== Surge =====
 * [MITM]
 * hostname = api.weibo.cn
 * [Script]
 * 微博超话 Cookie = type=http-request,pattern=^https:\/\/api\.weibo\.cn\/2\/(statuses\/container_timeline_topicsub|page\/button),requires-body=true,max-size=0,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/weibotalk/weibotalk.cookie.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/weibo.png
 * 微博超话签到 = type=cron,cronexp=0 8 * * *,timeout=60,script-path=https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/weibotalk/weibotalk.js,img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/weibo.png
 *
 * ===== Quantumult X =====
 * [MITM]
 * hostname = api.weibo.cn
 * [rewrite_local]
 * ^https:\/\/api\.weibo\.cn\/2\/(statuses\/container_timeline_topicsub|page\/button) url script-request-body https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/weibotalk/weibotalk.cookie.js
 * [task_local]
 * 0 8 * * * https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/weibotalk/weibotalk.js, tag=微博超话签到, img-url=https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/weibo.png, enabled=true
 *
 * ===== Stash =====
 * cron:
 *   script:
 *     - name: 微博超话签到
 *       cron: '0 8 * * *'
 *       timeout: 60
 * http:
 *   mitm:
 *     - "api.weibo.cn"
 *   script:
 *     - match: ^https:\/\/api\.weibo\.cn\/2\/(statuses\/container_timeline_topicsub|page\/button)
 *       name: 微博超话 Cookie
 *       type: request
 *       require-body: true
 * script-providers:
 *   微博超话签到:
 *     url: https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/app/weibotalk/weibotalk.js
 *     interval: 86400
 */

const $ = new Env("微博超话");

// 签到合集开启「统一通知」时不单独弹通知,结果由签到汇总统一发送
$.merge = typeof $argument === "string" ? /(^|&)merge=true(&|$)/.test($argument) : typeof $argument === "object" && !!$argument && $argument.merge === true; // Surge 传字符串,Loon 传对象
// 签到明细:签到时把要弹的通知原文存进 weibotalk_detail(一次运行弹多条就拼在一起),签到战报点开时显示;抓 Cookie 时不存;再跑只得到「今日已签」时战报仍显示上次的明细
{
    const post = $.msg.bind($), sent = [], run = Date.now(), capture = typeof $request !== "undefined" && !/^http:\/\/1\.1\.1\.1\/checkin\//.test($request.url);
    $.msg = (t = "", s = "", b = "", ...o) => {
        if (!capture) {
            sent.push([s, b].filter(Boolean).join("\n"));
            const get = (k) => { try { return JSON.parse($.getdata(k) || "null"); } catch (e) { return null; } };
            const old = get("weibotalk_detail"), st = get("weibotalk_status");
            // 上一次运行的明细留作 prev:再跑一次只得到「今日已签」、状态保留了上次的奖励时,战报显示 prev
            const prev = old && old.r !== run ? (st && st.t >= (old.r || 0) ? { t: old.t, r: old.r, text: old.text } : old.prev) : old && old.prev;
            $.setdata(JSON.stringify({ t: Date.now(), r: run, text: sent.join("\n\n").slice(0, 4000), prev }), "weibotalk_detail");
        }
        return $.merge ? console.log([t, s, b].filter((x) => typeof x === "string" && x).join("\n")) : post(t, s, b, ...o);
    };
}

const SCRIPT_VERSION = "2026-12-11.r2"; // 改一次 +1,确认拉到最新版
$.log(`[INFO] 脚本版本 ${SCRIPT_VERSION}`);

$.delete_cookie = false;
$.msg_max_num = 30;
$.req_interval = 700;
$.debug = false;

const KEY_LIST_URL = 'evil_tokenurl';
const KEY_LIST_HEADERS = 'evil_tokenheaders';
const KEY_LIST_BODY = 'evil_tokenbody';
const KEY_CHECKIN_URL = 'evil_tokencheckinurl';
const KEY_CHECKIN_HEADERS = 'evil_tokencheckinheaders';

(async () => {
    if (!loadSettings()) return;
    if (!loadCookies()) return;

    $.log(`🌟 开始执行,签到间隔 ${$.req_interval}ms`);
    initState();

    try {
        // 拉所有页关注超话
        let page = 1;
        let sinceId = '';
        while (true) {
            const result = await fetchTopicPage(sinceId);
            if (!result || !result.list || result.list.length === 0) {
                if (page === 1) $.log('⚠️ 第一页没拉到超话,可能是 cookie 或解析问题');
                break;
            }
            $.log(`📃 第 ${page} 页: 拉到 ${result.list.length} 个超话`);
            $.topics.push(...result.list);
            // 不足一页(20条)说明已经是最后一页,不再翻
            if (result.list.length < 20) break;
            if (!result.nextSinceId) break;
            sinceId = result.nextSinceId;
            page++;
            if (page > 20) break;
            await sleep(500);
        }

        // 去重
        const seen = new Set();
        $.topics = $.topics.filter(t => {
            if (seen.has(t.fid)) return false;
            seen.add(t.fid);
            return true;
        });
        $.log(`📊 总计去重后关注超话: ${$.topics.length} 个`);

        for (const t of $.topics) {
            await checkin(t.fid, t.name);
            await sleep($.req_interval);
        }
    } catch (e) {
        $.log(`❌ 执行失败: ${e.message || e}`);
    }

    sendSummary();
})()
.catch((e) => $.log(`❌ ${e.message || e}`))
.finally(() => $.done());


function loadSettings() {
    $.delete_cookie = JSON.parse($.getdata('wb_delete_cookie') || $.delete_cookie);
    $.msg_max_num = parseInt($.getdata('wb_msg_max_num')) || $.msg_max_num;
    $.req_interval = parseInt($.getdata('wb_request_time')) || $.req_interval;

    if ($.delete_cookie) {
        [KEY_LIST_URL, KEY_LIST_HEADERS, KEY_LIST_BODY, KEY_CHECKIN_URL, KEY_CHECKIN_HEADERS]
            .forEach(k => $.setdata('', k));
        $.setdata('false', 'wb_delete_cookie');
        $.msg($.name, '', '✅ Cookie 已清空,请重新抓取');
        return false;
    }
    return true;
}

function loadCookies() {
    $.listUrl = $.getdata(KEY_LIST_URL);
    $.listHeadersStr = $.getdata(KEY_LIST_HEADERS);
    $.listBody = $.getdata(KEY_LIST_BODY) || '';
    $.checkinUrl = $.getdata(KEY_CHECKIN_URL);
    $.checkinHeadersStr = $.getdata(KEY_CHECKIN_HEADERS);

    const missing = [];
    if (!$.listUrl || !$.listHeadersStr) missing.push('列表 cookie');
    if (!$.checkinUrl || !$.checkinHeadersStr) missing.push('签到 cookie');

    if (missing.length > 0) {
        saveStatus(missing.length === 2 ? 'none' : 'cookie', `缺少${missing.join(' + ')}`);
        $.msg(
            '微博超话',
            `🚫 缺少 ${missing.join(' + ')}`,
            '请开启 cookie 抓取脚本,然后:\n1️⃣ 进 我的→超话社区→我的→关注\n2️⃣ 进任一超话页面手动签到一次'
        );
        return false;
    }

    try {
        $.listHeaders = JSON.parse($.listHeadersStr);
        $.checkinHeaders = JSON.parse($.checkinHeadersStr);
        return true;
    } catch (e) {
        saveStatus('cookie', 'Cookie 解析失败');
        $.msg('微博超话', '🚫 Cookie 解析失败', '请清空 cookie 后重新抓取');
        return false;
    }
}

function initState() {
    $.topics = [];
    $.successNum = 0;
    $.failNum = 0;
    $.alreadyNum = 0;
    $.message = [];
}

function fetchTopicPage(sinceId) {
    return new Promise((resolve) => {
        // 抓到的可能是下滑翻页的请求,先还原成第一页
        let body = $.listBody
            .replace(/(^|&)(page|since_id)=[^&]*/g, '')
            .replace(/^&/, '')
            .replace(/(^|&)taskType=loadMore(?=&|$)/, '$1taskType=refresh');
        if (sinceId) {
            body += (body ? '&' : '') + `since_id=${encodeURIComponent(sinceId)}`;
        }
        const cleanedHeaders = cleanHeaders($.listHeaders);
        const opts = { url: $.listUrl, headers: cleanedHeaders, body: body };

        $.log(`[列表] URL长度=${$.listUrl.length} headers=${Object.keys(cleanedHeaders).length}个 body长度=${body.length}`);
        if ($.debug) {
            $.log(`[列表] headers: ${JSON.stringify(cleanedHeaders)}`);
            $.log(`[列表] body: ${body}`);
        }

        $.post(opts, (err, resp, data) => {
            if (err) {
                $.log(`[列表] 请求错误: ${JSON.stringify(err)}`);
                resolve(null);
                return;
            }
            if (resp && resp.statusCode !== 200) {
                $.log(`[列表] HTTP ${resp.statusCode}: ${(data || '').substring(0, 200)}`);
                resolve(null);
                return;
            }
            try {
                const obj = JSON.parse(data);
                if (obj.errmsg || obj.errno) {
                    const em = obj.errmsg || `errno: ${obj.errno}`;
                    $.log(`[列表] 微博错误: ${em}`);
                    $.listError = em;
                    let hint = '\n\n🔍 风控签名(X-Validator)可能已过期。\n请重新抓 cookie:\n1️⃣ 进 我的→超话社区→我的→关注\n2️⃣ 进任一超话签到一次';
                    $.msg('微博超话', '🚨 拉取关注列表失败', `${em}${hint}`);
                    resolve(null);
                    return;
                }
                const list = extractTopics(obj);
                $.log(`[列表] 解析到 ${list.length} 个超话`);
                const nextSinceId = (obj.moreInfo && obj.moreInfo.params && obj.moreInfo.params.since_id) || '';
                resolve({ list, nextSinceId: (nextSinceId === '-1_1' || !nextSinceId) ? '' : nextSinceId });
            } catch (e) {
                $.log(`[列表] 解析失败: ${e}`);
                $.log(`[列表] 响应前500: ${(data || '').substring(0, 500)}`);
                resolve(null);
            }
        });
    });
}

// 递归找 card_type:8 的超话卡片
function extractTopics(obj) {
    const result = [];
    function walk(node) {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) { node.forEach(walk); return; }
        const data = node.data;
        if (data && data.card_type === 8 && data.scheme && data.title_sub) {
            const m = data.scheme.match(/containerid=(1008\d{2}[a-f0-9]{32})/);
            if (m) {
                result.push({
                    fid: m[1],
                    name: String(data.title_sub).replace(/超话$/, ''),
                });
            }
        }
        Object.values(node).forEach(v => { if (v && typeof v === 'object') walk(v); });
    }
    walk(obj);
    return result;
}

// 签到: 用签到 cookie,只替换 fid 和 pageid
function checkin(fid, name) {
    return new Promise((resolve) => {
        const url = buildCheckinUrl(fid);
        const cleanedHeaders = cleanHeaders($.checkinHeaders);
        const opts = { url: url, headers: cleanedHeaders };

        if ($.debug) {
            $.log(`[签到 ${name}] URL: ${url}`);
        }

        $.get(opts, (err, resp, data) => {
            if (err) {
                $.failNum++;
                $.message.push(`【${name}】❌ 网络错误`);
                resolve();
                return;
            }
            const code = resp && resp.statusCode;
            if (code === 418) { $.failNum++; $.message.push(`【${name}】⚠️ 签到太频繁`); resolve(); return; }
            if (code === 511) { $.failNum++; $.message.push(`【${name}】⚠️ 需要身份验证`); resolve(); return; }
            if (code !== 200) { $.failNum++; $.message.push(`【${name}】❌ HTTP ${code}`); resolve(); return; }

            try {
                const r = JSON.parse(data);
                const btnName = (r.button && r.button.name) || '';
                const errno = r.errno || r.errcode;
                const errmsg = r.errmsg || r.error_msg || r.msg || '';

                // 已签信号: errno=382004 是重复签到的明确错误码
                // 注意: ext_button.type='sign_in' 不是已签信号,首次签到成功响应里也会带
                const alreadyChecked =
                    String(errno) === '382004'
                    || /已签/.test(errmsg);

                if (alreadyChecked) {
                    $.alreadyNum++;
                    $.message.push(`【${name}】✨ 今日已签`);
                } else if (r.result == 1) {
                    $.successNum++;
                    $.message.push(`【${name}】✅ ${btnName || '签到成功'}`);
                } else if (errmsg) {
                    $.failNum++;
                    $.message.push(`【${name}】❌ ${errmsg}`);
                } else {
                    $.failNum++;
                    $.message.push(`【${name}】❌ 未知响应`);
                    // 仅打到 console,不进通知,避免污染锁屏
                    $.log(`[签到 ${name}] raw: ${(data || '').substring(0, 300)}`);
                }
            } catch (e) {
                $.failNum++;
                $.message.push(`【${name}】❌ 响应解析失败`);
                $.log(`[签到 ${name}] 解析失败 raw: ${(data || '').substring(0, 300)}`);
            }
            resolve();
        });
    });
}

// 拼装签到 URL: 用抓到的 checkinUrl 做模板,替换 fid 和 pageid
function buildCheckinUrl(fid) {
    let url = $.checkinUrl;
    // fid 参数: ...&fid=1008xxxxxxxxxx_-_recommend&...
    url = url.replace(/([?&])fid=[^&]*/, `$1fid=${fid}_-_recommend`);
    // request_url 里也有 pageid: ...pageid%3D1008xxxxxxxx%26...
    url = url.replace(/(pageid%3D)[a-f0-9]+/g, `$1${fid}`);
    return url;
}

function cleanHeaders(h) {
    const blocked = ['content-length', 'host', 'connection', 'accept-encoding'];
    const out = {};
    Object.keys(h || {}).forEach((k) => {
        if (!blocked.includes(k.toLowerCase()) && !k.startsWith(':')) {
            out[k] = h[k];
        }
    });
    return out;
}

// 记录本次结果,供「签到汇总」:ok 正常 / cookie 需重新抓取 / fail 其他失败 / none 未使用
function saveStatus(s, msg) {
    msg = String(msg).slice(0, 100);
    // 服务器明确提示登录过期的失败,按需要重新抓取处理
    if (s === 'fail' && /过期|重新登录|未登录|请登录|登录失效|登录已失效|token\s*(失效|过期|无效)|not\s*login/i.test(msg)) s = 'cookie';
    // 同一天已有带奖励的成功记录时,再次运行得到的「今日已签」不覆盖它的奖励文字,只合并本次的资产等信息
    let keep = null;
    if (s === 'ok' && /^今日已/.test(msg)) {
        const day = (t) => new Date(t + 8 * 3600 * 1000).toISOString().slice(0, 10);
        let old = null;
        try { old = JSON.parse($.getdata('weibotalk_status') || 'null'); } catch (e) {}
        if (old && old.s === 'ok' && !/^今日已/.test(old.msg) && day(old.t) === day(Date.now())) keep = old;
    }
    checkinReport('weibotalk_status', keep ? keepReward(keep, { s, msg }) : { s, msg }, { name: '微博超话', author: 'MaYIHEI', open: 'https://apps.apple.com/app/id350962117' });
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function sendSummary() {
    const total = $.successNum + $.alreadyNum + $.failNum;
    const title = `${$.name}: 新签 ${$.successNum},已签 ${$.alreadyNum},失败 ${$.failNum} (共${total})`;
    if ($.message.length === 0) {
        // 关注列表被微博拒绝 = 风控签名过期,需要重抓;其他情况(没关注超话/网络)算失败
        saveStatus($.listError ? 'cookie' : 'fail', $.listError ? `拉取关注列表失败:${$.listError}` : '没有签到任何超话');
        $.msg(title, '', '⚠️ 没有签到任何超话,请检查 cookie 或关注列表');
        return;
    }
    // 超话签到没有奖励,摘要写签了几个超话;全是已签时以「今日已签到」开头,保留同日早上的记录
    const fails = $.failNum ? ` · 失败 ${$.failNum} 个` : '';
    if ($.successNum + $.alreadyNum === 0) saveStatus('fail', `${$.failNum} 个超话签到失败`);
    else saveStatus('ok', $.successNum ? `新签 ${$.successNum} 个超话 · 已签 ${$.alreadyNum} 个${fails}` : `今日已签到 · ${$.alreadyNum} 个超话${fails}`);
    for (let i = 0; i < $.message.length; i += $.msg_max_num) {
        const chunk = $.message.slice(i, i + $.msg_max_num).join('\n');
        const subtitle = `第 ${Math.floor(i / $.msg_max_num) + 1} 页 / 共 ${Math.ceil($.message.length / $.msg_max_num)} 页`;
        $.msg(title, subtitle, chunk);
    }
}


// 保留当天带奖励的旧记录(状态、奖励文字、时间),合并本次拿到的资产、过期时间等;本次没有的沿用旧值
function keepReward(old, rec) {
    const out = { s: old.s, msg: old.msg, t: old.t, asset: old.asset, exp: old.exp };
    for (const k in rec) if (rec[k] !== undefined && k !== 's' && k !== 'msg') out[k] = rec[k];
    return out;
}

// 签到状态协议 v1:写本次结果,并把自己登记进公共索引 checkin_registry(Loon/Surge/QX/Stash 通用,不依赖 Env)
function checkinReport(key, rec, info) {
    const read = (k) => (typeof $prefs !== 'undefined' ? $prefs.valueForKey(k) : $persistentStore.read(k));
    const write = (v, k) => (typeof $prefs !== 'undefined' ? $prefs.setValueForKey(v, k) : $persistentStore.write(v, k));
    const registry = () => { try { return JSON.parse(read('checkin_registry') || '{}') || {}; } catch (e) { return {}; } };
    write(JSON.stringify(Object.assign({ v: 1, t: Date.now(), name: info.name, author: info.author }, rec)), key);
    const reg = registry();
    if (JSON.stringify(reg[key]) === JSON.stringify(info)) return;
    reg[key] = info;
    write(JSON.stringify(reg), 'checkin_registry');
    if (!registry()[key]) console.log(`[checkin] ${key} 登记没写上,下次运行再补`);
}

// @Chavy Env
function Env(s) {
    this.name = s;
    this.isSurge = () => typeof $httpClient !== 'undefined';
    this.isQuanX = () => typeof $task !== 'undefined';
    this.isLoon = () => typeof $loon !== 'undefined';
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
    this.get = (req, cb) => this.send(req, 'GET', cb);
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
