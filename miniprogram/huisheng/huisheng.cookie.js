/**
 * 惠省红包墙 · Cookie 抓取
 *
 * 抓取:打开「惠省」小程序,首页停留 3 秒(自动触发 listActivityCoupon),抓 headers + body
 *
 * @Author: MaYIHEI <https://github.com/MaYIHEI/paperclip>
 * @Channel: Telegram 频道 https://t.me/mayihei
 * @Updated: 2026-05-18
 *
 * [Script]
 * request if ${url} ~= /^https:\/\/media\.meituan\.com\/fulishemini\/couponActivity\/listActivityCoupon/i then script("https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/miniprogram/huisheng/huisheng.cookie.js") with tag="惠省红包墙 Cookie", img_url="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/huisheng.png", requires_body=true
 *
 * [MITM]
 * hostname = media.meituan.com
 */

const $ = new Env("惠省 [Cookie]");

const KEY_HEADERS = 'huisheng_headers';
const KEY_LIST_BODY = 'huisheng_list_body';
const KEY_A3 = 'huisheng_a3';
const KEY_A6 = 'huisheng_a6';

// 从请求的 mtgsig 里抠出设备级固定字段 a3(设备指纹 id) 和 a6(设备指纹密文),
// 签到时由本地签名器复用它们现算新的 mtgsig
function pickFinger(headers) {
    const k = Object.keys(headers || {}).find(x => x.toLowerCase() === 'mtgsig');
    if (!k) return null;
    try {
        const sig = JSON.parse(headers[k]);
        if (sig && sig.a3 && sig.a6) return { a3: String(sig.a3), a6: String(sig.a6) };
    } catch (e) {}
    return null;
}

(function main() {
    if (!$request) { $.log('[ERROR] 仅作为 http-request 重写脚本运行'); $.done(); return; }
    if ($request.method === 'OPTIONS') { $.done(); return; }

    try {
        const headers = $request.headers || {};
        let body = $request.body || '';

        // 保存
        const okH = $.setdata(JSON.stringify(headers), KEY_HEADERS);
        let okB = true;
        if (body && body.length > 10) okB = $.setdata(body, KEY_LIST_BODY);

        // 抓设备指纹 a3/a6(签到现算 mtgsig 要用)
        const fp = pickFinger(headers);
        if (fp) { $.setdata(fp.a3, KEY_A3); $.setdata(fp.a6, KEY_A6); }

        // 读回校验
        const verifyH = ($.getdata(KEY_HEADERS) || '').length;
        const verifyB = ($.getdata(KEY_LIST_BODY) || '').length;
        const verifyF = (($.getdata(KEY_A3) || '').length > 0) && (($.getdata(KEY_A6) || '').length > 0);

        $.log(`[OK] headers ${Object.keys(headers).length} 个,body ${body.length} 字符;写入返回 H=${okH} B=${okB};读回验证 H=${verifyH} B=${verifyB} 指纹=${verifyF}`);

        if (verifyH > 0 && verifyB > 0 && verifyF) {
            $.setdata('', 'huisheng_status'); // 新 Cookie 待签到验证,先撤掉旧的体检结果
            $.msg('惠省', '✅ 惠省 Cookie 获取成功', `headers ${verifyH} 字符 / body ${verifyB} 字符\n可关闭本脚本,主脚本可跑`);
        } else if (verifyH > 0 && verifyB > 0 && !verifyF) {
            $.msg('惠省', '⚠️ 缺少设备指纹', '没抓到 mtgsig 里的 a3/a6,请在小程序首页下拉刷新一次再抓');
        } else {
            $.msg('惠省', '⚠️ 写入异常', `存储读回为空 (H=${verifyH} B=${verifyB})\n检查 Loon 持久化存储权限`);
        }
    } catch (e) {
        $.log('[ERROR] ' + e);
        $.msg('惠省', '❌ 抓取异常', String(e));
    }
    $.done();
})();


function Env(s) {
    this.name = s;
    // 注意:Loon http-request 重写脚本里 $httpClient 是 undefined,只有 $persistentStore / $notification / $done
    // 所以用 $persistentStore 判断存储能力,而不是 $httpClient
    this.hasStore = () => typeof $persistentStore !== 'undefined';
    this.isQuanX = () => typeof $prefs !== 'undefined';
    this.log = (...a) => console.log(a.join('\n'));
    this.msg = (t = this.name, s = '', b = '') => {
        if (typeof $notification !== 'undefined') $notification.post(t, s, b);
        else if (typeof $notify !== 'undefined') $notify(t, s, b);
        console.log(['', '====📣' + t + '====', s, b].filter(Boolean).join('\n'));
    };
    this.getdata = (k) => {
        if (this.hasStore()) return $persistentStore.read(k);
        if (this.isQuanX()) return $prefs.valueForKey(k);
        return null;
    };
    this.setdata = (v, k) => {
        if (this.hasStore()) return $persistentStore.write(v, k);
        if (this.isQuanX()) return $prefs.setValueForKey(v, k);
        return false;
    };
    this.done = (v = {}) => { if (typeof $done !== 'undefined') $done(v); };
}
