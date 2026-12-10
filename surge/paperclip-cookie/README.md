<p align="center">
  <img src="https://raw.githubusercontent.com/MaYIHEI/pin/refs/heads/main/app/paperclip-cookie.png" width="80" alt="Paperclip Cookie 抓取合集" />
</p>

# Paperclip Cookie 抓取合集 · Surge

> 🧪 待验证 · Surge iOS 5.11.0+ / Mac 5.7.0+（需要模块参数）

集中抓取 paperclip 全部在用签到脚本的 Cookie，和 Loon 版「[Cookie 抓取合集](../../loon/paperclip-cookie/)」抓的是同一批。每个脚本一个开关；签到用「[签到合集](../paperclip-checkin/)」模块。

## 文件

- `paperclip-cookie.sgmodule` — Surge 模块（只含抓取规则和 MITM）

## 使用步骤

1. 安装模块：

   ```
   https://raw.githubusercontent.com/MaYIHEI/paperclip/refs/heads/testing/surge/paperclip-cookie/paperclip-cookie.sgmodule
   ```

2. 确认 Surge 的 MITM 已开启、证书已信任
3. 打开本模块，进要用的 App 或小程序页面（触发页面见各脚本 README），可以一次进好几个
4. 收到 `✅ <名称> Cookie 获取成功` 通知即抓取成功
5. 抓完关掉整个模块，避免一直解密这些域名；签到汇总提示需要重抓时再打开

## 模块参数

每个脚本一项（如 `weibotalk`、`smzdm`），默认值是它的抓取规则名。**改成 `#` 就不抓这个脚本**，想重新打开填回原来的名字（或任意不以 `#` 开头的名字）。

下面两组抓的是同一个地址，Surge 一次只会让排在前面的那条运行，抓后一个时先把前一个改成 `#`：

- 龙湖天街 App（`lhtj_app`）和龙湖天街小程序（`lhtj`）：开着 `lhtj_app` 去小程序签到页，会收到「通道不匹配」，把 `lhtj_app` 改成 `#` 再进一次
- 北京华联（`bhg`）和龙德广场（`longde`）：抓龙德广场时把 `bhg` 改成 `#`

## 维护记录

| 日期 | 变更 |
|---|---|
| 2026-12-11 | 初版：由 Loon 版 Cookie 抓取合集生成，每个脚本一个开关 |

## 已知限制

- 开关只管抓取规则，MITM 域名始终是全部脚本的，抓完请关掉整个模块
- AgentRouter、网上国网用账号登录，不需要抓 Cookie，不在本模块里
