# Loon 插件

Loon 专用插件文件,后缀 `.lpx`(Loon Plugin Extension,旧称 `.plugin`,内容格式相同)。

---

## 📜 插件清单

| 插件 | 功能 | 状态 | 使用链接 |
|---|---|---|---|
| [`paperclip-checkin/`](./paperclip-checkin/) | 签到合集:全部在用签到脚本的定时签到,签到开关默认全开,统一通知每天一条汇总;设置在 BoxJS | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/paperclip-checkin/paperclip-checkin.lpx) |
| [`paperclip-cookie/`](./paperclip-cookie/) | 集中抓取全部在用签到脚本的 Cookie(29 个),规则常开,抓完关掉插件;签到用签到合集 | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/paperclip-cookie/paperclip-cookie.lpx) |
| [`nodecheck/`](./nodecheck/) | 在节点/策略组页面检测代理出口、本机网络与远端 TCP 可达性，辅助判断节点阻断或离线 | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/nodecheck/nodecheck.lpx) |
| [`ipquality-web-test/`](./ipquality-web-test/) | 节点 IP 质量检测：单项快速原生报告、多项网页报告、HTTPS 轻量测速与三网探针 | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/main/loon/ipquality-web-test/ipquality-web-test.lpx?v=poc12) |
| [Loon 面板](https://github.com/MaYIHEI/patch/tree/main/scripting/loon-panel) | Scripting 小组件配套插件：机场流量、节点检测与切换，代码在 patch 仓库 | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/patch/refs/heads/main/scripting/loon-panel/loon/loon-panel.lpx) |
| [`agentrouter/`](./agentrouter/) | AgentRouter 每日登录签到，插件内配置单账号或多账号 | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/agentrouter/agentrouter.lpx) |
| [`sgcc/`](./sgcc/) | 网上国网积分每日签到，插件内填写手机号和密码，无需抓包 | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/sgcc/sgcc.lpx) |
| [`cmcc/`](./cmcc/) | 中国移动签到有礼每日签到并领累计奖励，自动续登免短信，顺带查询积分 | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/cmcc/cmcc.lpx) |
| [`unicom/`](./unicom/) | 中国联通签到领话费红包 + 浏览任务，Cookie 也给 Scripting 移动组件用，支持多号码 | 🧪 待验证 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/unicom/unicom.lpx) |
| [`meituan/`](./meituan/) | 美团去广告：隐藏视频/小团 Tab、推荐流、搜索热词、开屏与购物车横幅（转自 ZenmoFeiShi） | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/meituan/MT.lpx) |
| [`hellobike/`](./hellobike/) | 哈啰净化：去弹窗、首页推荐流、借钱入口、会员横条和我的页推广（转自 ZenmoFeiShi） | ✅ 维护中 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/hellobike/hellobike.lpx) |
| [`txvideo/`](./txvideo/) | 腾讯视频净化：去开屏与播放前广告、底部多余 Tab、我的页顶部广告（转自 ZenmoFeiShi） | 🧪 待验证 | [点击复制](https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/loon/txvideo/txvideo.lpx) |
| [`ipquality/`](./ipquality/) | 原版节点 IP 质量检测，已被混合模式取代 | 📦 已归档 | - |

---

## 添加新插件规范

> 见仓库根目录 [`CONTRIBUTING.md`](../CONTRIBUTING.md)。
