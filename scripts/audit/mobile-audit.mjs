// 移动端走查：每页测溢出、过小点击目标、字号 < 13px 的正文
const paths = ["/", "/posts/electrical-stm32/", "/archive/", "/tags/", "/projects/", "/booknav/", "/about/", "/search/", "/404/", "/series/"];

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
await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

const probe = `(() => {
  const doc = document.documentElement;
  const small = [];
  for (const el of document.querySelectorAll("a, button")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden") continue;
    const isInline = cs.display === "inline" && el.closest("p, li, .prose");
    if (isInline) continue;
    if (r.height < 36 || r.width < 36) {
      small.push({ t: el.tagName, txt: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 14), w: Math.round(r.width), h: Math.round(r.height) });
    }
    if (small.length >= 4) break;
  }
  const tiny = [];
  for (const el of document.querySelectorAll(".prose p, .prose li, .card-base p, .card-base span")) {
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs && fs < 13) { tiny.push({ fs, txt: (el.innerText || "").trim().slice(0, 12) }); if (tiny.length >= 3) break; }
  }
  return { overflow: doc.scrollWidth > doc.clientWidth, scrollW: doc.scrollWidth, small, tiny };
})()`;

for (const p of paths) {
	await send("Page.navigate", { url: `http://127.0.0.1:4321${p}` });
	await new Promise((r) => setTimeout(r, 3200));
	const res = await send("Runtime.evaluate", { expression: probe, returnByValue: true });
	const v = res.result.value;
	console.log(`${p.padEnd(32)} ${v.overflow ? "溢出" + v.scrollW : "OK"}  small=${v.small.length} tiny=${v.tiny.length}`);
	for (const s of v.small) console.log(`   ↳ ${s.t} "${s.txt}" ${s.w}x${s.h}`);
	for (const t of v.tiny) console.log(`   ↳ ${t.fs}px "${t.txt}"`);
}
ws.close();
process.exit(0);