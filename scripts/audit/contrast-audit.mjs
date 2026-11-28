// 亮色模式对比度审计：计算每个文本元素相对其有效背景的 WCAG 对比度
const paths = ["/", "/posts/electrical-overview/", "/archive/"];

const targets = await (await fetch("http://127.0.0.1:9222/json/list")).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const send = (m, p = {}) =>
	new Promise((res, rej) => {
		const i = ++id;
		pending.set(i, { res, rej });
		ws.send(JSON.stringify({ id: i, method: m, params: p }));
	});
ws.addEventListener("message", (ev) => {
	const msg = JSON.parse(ev.data);
	if (msg.id && pending.has(msg.id)) {
		const { res, rej } = pending.get(msg.id);
		pending.delete(msg.id);
		msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
	}
});
await new Promise((r) => ws.addEventListener("open", r));
await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });

const probe = `(() => {
  const parse = (c) => {
    const m = c.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const p = m[1].split(",").map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const s = [r, g, b].map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * s[0] + 0.7152 * s[1] + 0.0722 * s[2];
  };
  const blend = (fg, bg) => ({
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  });
  const effectiveBg = (el) => {
    let node = el;
    let acc = null;
    while (node && node !== document.documentElement) {
      const c = parse(getComputedStyle(node).backgroundColor);
      if (c && c.a > 0) {
        acc = acc ? blend(acc, c) : c;
        if (acc.a >= 0.99) return acc;
      }
      node = node.parentElement;
    }
    return blend(acc || { r: 255, g: 255, b: 255, a: 0 }, { r: 255, g: 255, b: 255, a: 1 });
  };
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  };

  const out = [];
  const els = [...document.querySelectorAll("body *")].filter((el) => {
    const t = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!t) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== "hidden" && cs.opacity !== "0";
  });
  for (const el of els) {
    const cs = getComputedStyle(el);
    const fg = parse(cs.color);
    if (!fg) continue;
    const bg = effectiveBg(el);
    const fgSolid = fg.a < 1 ? blend(fg, bg) : fg;
    const fs = parseFloat(cs.fontSize);
    const bold = Number(cs.fontWeight) >= 600;
    const large = fs >= 24 || (fs >= 18.66 && bold);
    const r = ratio(fgSolid, bg);
    const need = large ? 3 : 4.5;
    if (r < need) {
      out.push({ txt: (el.innerText || "").trim().replace(/\\s+/g, " ").slice(0, 22), fs: Math.round(fs * 10) / 10, r: Math.round(r * 100) / 100, need, color: cs.color, bg: \`rgb(\${Math.round(bg.r)}, \${Math.round(bg.g)}, \${Math.round(bg.b)})\` });
    }
  }
  return out.slice(0, 12);
})()`;

for (const p of paths) {
	await send("Page.navigate", { url: `http://127.0.0.1:4321${p}` });
	await new Promise((r) => setTimeout(r, 3500));
	const res = await send("Runtime.evaluate", { expression: probe, returnByValue: true });
	console.log(`\n=== ${p} — 低于标准的文本 ${res.result.value.length} 处`);
	for (const v of res.result.value) {
		console.log(`  ${v.r} (需 ${v.need}) ${v.fs}px "${v.txt}" ${v.color} on ${v.bg}`);
	}
}
ws.close();
process.exit(0);