/**
 * 一点万象 · Cookie 抓取
 *
 * 抓取:打开「一点万象」APP → 任意页停留 1 秒(触发 getPersonalData),抓 token + 设备参数;多个账号切换登录后各抓一次
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-12-11
 */

const $ = new Env("一点万象 [Cookie]");

const CK_KEY = 'newmixc_data';

(function main() {
    if (!$request) {
        $.log('[ERROR] 该脚本仅作为 http-request 重写脚本运行');
        $.done();
        return;
    }
    if ($request.method === 'OPTIONS') {
        $.done();
        return;
    }

    try {
        const url = $request.url;
        // 从 URL query 抠所有需要的字段
        const need = ['token', 'mallNo', 'imei', 'deviceParams', 'appVersion', 'osVersion'];
        const got = {};
        for (const k of need) {
            const m = url.match(new RegExp('[?&]' + k + '=([^&]+)'));
            if (m) got[k] = decodeURIComponent(m[1]);
        }

        const missing = need.filter(k => !got[k]);
        if (missing.length) {
            $.log(`[WARN] 缺字段: ${missing.join(',')}`);
            $.done();
            return;
        }

        // 解 deviceParams 拿手机号(显示用)
        let phone = '';
        try {
            const dpJson = JSON.parse(decodeBase64(got.deviceParams));
            phone = dpJson.phone || '';
        } catch (e) {
            $.log('[WARN] deviceParams 解析失败: ' + e);
        }

        const data = {
            token: got.token,
            mallNo: got.mallNo,
            imei: got.imei,
            deviceParams: got.deviceParams,
            appVersion: got.appVersion,
            osVersion: got.osVersion,
            phone: phone,
        };

        // 按账号(手机号)存成列表:同一账号重抓覆盖,新账号追加;旧版单账号对象自动并入
        let list = [];
        try {
            const v = JSON.parse($.getdata(CK_KEY) || '[]');
            list = Array.isArray(v) ? v : [v];
        } catch (e) {}
        const id = (it) => (it && (it.phone || it.token)) || '';
        const idx = list.findIndex((it) => id(it) === id(data));
        if (idx >= 0 && list[idx].token === data.token && list[idx].mallNo === data.mallNo) {
            $.log('[INFO] Token 未变,跳过更新');
            $.done();
            return;
        }
        const oldToken = idx >= 0 ? list[idx].token : '';
        if (idx >= 0) list[idx] = data;
        else list.push(data);

        $.setdata(JSON.stringify(list), CK_KEY);
        $.log(`[INFO] 已更新 token, phone=${maskPhone(phone)}, mallNo=${data.mallNo}, 共 ${list.length} 个账号`);
        $.setdata('', 'newmixc_status'); // 新 Cookie 待签到验证,先撤掉旧的体检结果
        if (oldToken !== data.token) $.setdata(String(Date.now()), 'newmixc_ck'); // Cookie 抓取时间(变了才记),签到战报显示 Cookie 已用几天
        $.msg('一点万象', '✅ 一点万象 Cookie 获取成功', `账号 ${maskPhone(phone)} · 商场 ${data.mallNo}${list.length > 1 ? ` · 共 ${list.length} 个账号` : ''}`);
    } catch (e) {
        $.log('[ERROR] cookie 抓取失败: ' + e);
    }

    $.done();
})();

function maskPhone(p) {
    if (!p || p.length !== 11) return p || '未知';
    return p.slice(0, 3) + '****' + p.slice(7);
}

function decodeBase64(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    if (typeof Buffer !== 'undefined') {
        return Buffer.from(s, 'base64').toString('utf-8');
    }
    // 浏览器/QX 环境 atob
    return decodeURIComponent(escape(atob(s)));
}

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
    this.done = (v = {}) => { if (typeof $done !== 'undefined') $done(v); };
}
