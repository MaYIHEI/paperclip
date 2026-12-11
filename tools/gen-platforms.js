#!/usr/bin/env node
// 以 Loon 插件为唯一来源，生成 Surge 模块和 Quantumult X 任务仓库。
//   node tools/gen-platforms.js          按 testing 生成
//   node tools/gen-platforms.js --main   转正用：链接换成 main，去掉「测试版」字样
// 改了 loon/paperclip-checkin 或 loon/paperclip-cookie 之后跑一次，把生成结果一起提交。

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const MAIN = process.argv.includes("--main");

const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const write = (p, s) => {
  const file = path.join(ROOT, p);
  const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (old === s) return console.log(`unchanged  ${p}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, s);
  console.log(`written    ${p}`);
};

// ---------- 解析 Loon 插件 ----------

function parseLpx(text) {
  const meta = {}, args = [], lines = [], mitm = [];
  let section = "";
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) { if (section === "Script") lines.push({ blank: true }); continue; }
    const m = /^#!([\w-]+)\s*=\s*(.*)$/.exec(line);
    if (m) { meta[m[1]] = m[2]; continue; }
    const sec = /^\[(\w+)\]$/.exec(line);
    if (sec) { section = sec[1]; continue; }
    if (section === "Argument") args.push(parseArg(line));
    else if (section === "Script") lines.push(line.startsWith("#") ? { comment: line } : parseScript(line));
    else if (section === "MITM") mitm.push(...line.replace(/^hostname\s*=\s*/, "").split(/\s*,\s*/));
  }
  while (lines.length && lines[lines.length - 1].blank) lines.pop();
  return { meta, args, lines, mitm };
}

function parseArg(line) {
  const [, key, type, rest] = /^(\w+)\s*=\s*(\w+),(.*)$/.exec(line);
  const def = /^("([^"]*)"|[^,]*)/.exec(rest);
  const tag = /tag=([^,]*)/.exec(rest);
  return { key, type, def: def[2] !== undefined ? def[2] : def[1], tag: tag ? tag[1] : "" };
}

function parseScript(line) {
  const m = /^(cron|request|response) (.+?) then script\("([^"]+)"(?:, \{(.*?)\})?\) with (.*)$/.exec(line);
  if (!m) throw new Error(`无法解析: ${line}`);
  const [, kind, cond, url, argList, opts] = m;
  const s = { kind, url, args: argList ? argList.match(/\$\{(\w+)\}/g).map((x) => x.slice(2, -1)) : [] };
  if (kind === "cron") {
    const c = /^"([^"]+)"$|^\$\{(\w+)\}$/.exec(cond);
    s.cron = c[1] ? c[1] : `{{{${c[2]}}}}`;
  } else {
    const p = /^if \$\{url\} ~= \/(.+?)\/i?(?: && (.+))?$/.exec(cond);
    s.pattern = p[1];
    s.extra = p[2] || "";
  }
  for (const [, k, v] of opts.matchAll(/(\w+)=("[^"]*"|\$\{\w+\}|[^,\s]+)/g)) {
    s[k] = v.replace(/^"|"$/g, "").replace(/^\$\{(\w+)\}$/, "$1");
  }
  return s;
}

const commonPrefix = (list) => list.reduce((a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i); }).trim();
const dirOf = (url) => url.replace(/^.*\/refs\/heads\/[^/]+\//, "").replace(/\/[^/]+$/, "");

function finish(text) {
  if (!MAIN) return text;
  return text
    .replace(/refs\/heads\/testing\//g, "refs/heads/main/")
    .replace(/\/tree\/testing\//g, "/tree/main/")
    .replace(/\/paperclip\/testing\//g, "/paperclip/main/")
    .replace(/【测试版[^】]*】/g, "")
    .replace(/（测试版）/g, "");
}

// ---------- 签到合集 ----------

const checkin = parseLpx(read("loon/paperclip-checkin/paperclip-checkin.lpx"));
const scripts = checkin.lines.filter((l) => l.kind);
// 单个脚本行带的参数（merge）是传值参数；其余 switch 是签到开关，Surge 下值是定时任务名
// （汇总/战报行带全部开关，参数多于一个，不算）
const valueKeys = checkin.args.filter((a) => scripts.some((s) => s.args.length === 1 && s.args[0] === a.key)).map((a) => a.key);
const toggles = checkin.args.filter((a) => a.type === "switch" && !valueKeys.includes(a.key));
const inputs = checkin.args.filter((a) => a.type === "input");
const cronsOf = (key) => scripts.filter((s) => s.kind === "cron" && s.enable === key);
const toggleName = {};
for (const t of toggles) {
  const tags = cronsOf(t.key).map((s) => s.tag);
  toggleName[t.key] = tags.length > 1 ? commonPrefix(tags) : tags[0];
}
// 脚本目录 → 开关名（Cookie 合集复用，如 app/lhtj → lhtj_app）
const toggleOfDir = {};
for (const s of scripts) if (s.kind === "cron" && toggleName[s.enable]) toggleOfDir[dirOf(s.url)] = s.enable;

const surgeArg = (keys) => keys.map((k) => `${k}={{{${k}}}}`).join("&");
const plainTag = (tag) => tag.replace(/[【】]/g, "");

// Loon 注释里说的是 Loon 的开关和小组件，Surge 版换个说法
const SURGE_COMMENT = {
  "# 签到汇总：按「汇总时间」每天一条通知（「统一通知」打开时）；填了小组件推送参数会顺带刷新小组件": "# 签到汇总：按「汇总时间」每天一条通知（merge 为 true 时）；填了小组件推送参数会顺带刷新小组件",
  "# 定时签到：每个脚本按自己的时间跑，跟随各自的签到开关": "# 定时签到：每个脚本按自己的时间跑；签到开关改成 # 就不跑",
  "# 只在小组件请求 1.1.1.1/checkin/... 时运行，不会按时间触发，也不影响上面的定时签到": "# 只在请求 http://1.1.1.1/checkin/... 时运行，不会按时间触发",
  "# 立即签到：小组件点按钮时现跑一次该脚本，跟随各自的签到开关；跑得久的脚本没有": "# 立即签到：现跑一次该脚本，跟随各自的签到开关；跑得久的脚本没有",
};

function surgeCheckinLine(s) {
  let keys = s.args;
  if (keys.some((k) => toggleName[k])) keys = [...valueKeys.filter((k) => !keys.includes(k)), ...keys];
  const argument = keys.length ? `,argument="${surgeArg(keys)}"` : "";
  const toggle = toggleName[s.enable] ? s.enable : "";
  if (s.kind === "cron") {
    let name = s.tag;
    if (toggle) name = `{{{${toggle}}}}` + s.tag.slice(toggleName[toggle].length);
    return `${name} = type=cron,cronexp="${s.cron}",timeout=${s.timeout || 120},script-path=${s.url}${argument}`;
  }
  const name = toggle ? `{{{${toggle}}}} · ${s.tag.replace(/^小组件 · .*$/, "小组件")}` : s.tag;
  return `${name} = type=http-${s.kind},pattern=${s.pattern}${s.timeout ? `,timeout=${s.timeout}` : ""},script-path=${s.url}${argument}`;
}

function surgeCheckin() {
  const summaryLine = scripts.find((s) => s.kind === "cron" && s.args.length > 1);
  const allKeys = [...valueKeys, ...summaryLine.args.filter((k) => !valueKeys.includes(k))];
  const argDefaults = [
    ...valueKeys.map((k) => `${k}:${checkin.args.find((a) => a.key === k).def}`),
    ...checkin.args.filter((a) => a.type === "input" || toggleName[a.key]).map((a) =>
      a.type === "input" ? `${a.key}:"${a.def}"` : `${a.key}:"${toggleName[a.key]}"`),
  ];
  const desc = [
    "merge：统一通知，true 时各脚本不单独弹通知，每天到汇总时间发一条汇总；false 则各自通知",
    "summary_cron：汇总时间，cron「分 时 * * *」，默认 30 11 * * * 即每天 11:30",
    "签到开关：每个脚本一项，值是它的定时任务名；改成 # 就关掉这个脚本（定时签到、立即签到都停，汇总里也不显示），想再打开填回原名",
    ...toggles.map((t) => `${t.key}：${plainTag(t.tag)}`),
    `${inputs.filter((a) => a.key !== "summary_cron").map((a) => a.key).join(" / ")}：小组件推送，选填，见 README`,
  ];
  const out = [
    `#!name=${checkin.meta.name}`,
    "#!desc=【测试版，走 testing 分支，不测时请关掉】paperclip 全部在用签到脚本的定时签到，每个脚本一个签到开关（默认全开，没抓 Cookie 的脚本会自动跳过）；打开统一通知后每天只弹一条汇总（默认 11:30，可改）；面板显示今天的签到汇总。Cookie 用「Paperclip · Cookie 抓取合集」模块获取。",
    `#!author=${checkin.meta.author}`,
    `#!homepage=${checkin.meta.homepage.replace("/loon/", "/surge/")}`,
    "#!category=签到",
    `#!arguments=${argDefaults.join(",")}`,
    `#!arguments-desc=${desc.join("\\n")}`,
    "",
    "[Script]",
  ];
  for (const l of checkin.lines) {
    if (l.blank) out.push("");
    else if (l.comment) out.push(SURGE_COMMENT[l.comment] || l.comment);
    else {
      out.push(surgeCheckinLine(l));
      if (l === summaryLine || l.tag !== "签到战报") continue;
      // 面板：Loon 没有，跟在战报后面
      out.push("# 面板：今天的签到汇总，点一下刷新");
      out.push(`签到汇总面板 = type=generic,timeout=10,script-path=${l.url},argument="${surgeArg(allKeys)}"`);
    }
  }
  out.push("", "[Panel]", 'Paperclip 签到汇总 = script-name=签到汇总面板,update-interval=3600,title="签到汇总",content="点一下刷新",style=info', "");
  return out.join("\n");
}

// QX 任务仓库只显示 144 像素以内的图标（12-11 真机实测：108/144 显示，180/512 不显示），
// 所以用 qx/icons/<开关名>.png 这套 144 像素、四角不透明的小图（透明的角会透出 QX 的橙色底）。新脚本缺图时报错，按 CONTRIBUTING 补一张。
function qxIcon(key) {
  if (!fs.existsSync(path.join(ROOT, `qx/icons/${key}.png`))) throw new Error(`缺 QX 图标 qx/icons/${key}.png（144×144），见 CONTRIBUTING 新脚本接入清单`);
  return `https://raw.githubusercontent.com/MaYIHEI/paperclip/testing/qx/icons/${key}.png`;
}

function qxCheckin() {
  const task = scripts.filter((s) => s.kind === "cron" && toggleName[s.enable]).map((s) =>
    `${s.cron} ${s.url}, tag=${s.tag}, img-url=${qxIcon(s.enable)}, enabled=true`);
  return JSON.stringify({
    name: checkin.meta.name,
    description: "paperclip 全部在用签到脚本的定时签到。按需添加任务，Cookie 先用对应脚本的方法抓取。",
    task,
  }, null, 2) + "\n";
}

// ---------- Cookie 抓取合集 ----------

function surgeCookie() {
  const cookie = parseLpx(read("loon/paperclip-cookie/paperclip-cookie.lpx"));
  const rules = cookie.lines.filter((l) => l.kind);
  const keys = [], nameOf = {}, count = {};
  for (const r of rules) {
    const dir = dirOf(r.url);
    r.key = toggleOfDir[dir] || dir.split("/").pop();
    if (!nameOf[r.key]) { keys.push(r.key); nameOf[r.key] = r.tag; }
    count[r.key] = (count[r.key] || 0) + 1;
    r.n = count[r.key];
    if (r.extra) console.warn(`注意：${r.tag} 的条件「${r.extra}」Surge 不支持，只按地址匹配`);
  }
  const out = [
    `#!name=${cookie.meta.name}`,
    "#!desc=【测试版，走 testing 分支，和正式版只开一个】抓取 paperclip 全部在用签到脚本的 Cookie。打开本模块，进要用的 App 或小程序页面，收到「✅ <名称> Cookie 获取成功」后关掉本模块，避免一直解密这些域名。签到用「Paperclip · 签到合集」模块。",
    `#!author=${cookie.meta.author}`,
    `#!homepage=${cookie.meta.homepage.replace("/loon/", "/surge/")}`,
    "#!category=签到",
    `#!arguments=${keys.map((k) => `${k}:"${nameOf[k]}"`).join(",")}`,
    `#!arguments-desc=${[
      "每个脚本一项，值是它的抓取规则名；改成 # 就不抓这个脚本，想再打开填回原名",
      ...keys.map((k) => `${k}：${nameOf[k]}`),
    ].join("\\n")}`,
    "",
    "[Script]",
  ];
  for (const r of rules) {
    const name = `{{{${r.key}}}}${r.n > 1 ? ` ${r.n}` : ""}`;
    out.push(`${name} = type=http-${r.kind},pattern=${r.pattern}${r.requires_body === "true" ? ",requires-body=true" : ""}${r.timeout ? `,timeout=${r.timeout}` : ""},script-path=${r.url}`);
  }
  out.push("", "[MITM]", `hostname = %APPEND% ${cookie.mitm.join(", ")}`, "");
  return out.join("\n");
}

write("surge/paperclip-checkin/paperclip-checkin.sgmodule", finish(surgeCheckin()));
write("qx/paperclip-checkin/paperclip-checkin.json", finish(qxCheckin()));
write("surge/paperclip-cookie/paperclip-cookie.sgmodule", finish(surgeCookie()));
