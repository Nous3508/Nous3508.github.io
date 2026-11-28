// 全站横向溢出审计：node .cache/overflow.mjs <width>
const width = Number(process.argv[2] || 320);
const paths = ["/", "/archive/", "/posts/electrical-overview/", "/posts/mechanical-overview/", "/about/", "/booknav/", "/search/", "/series/", "/dynamic/", "/projects/", "/tags/", "/categories/", "/404/"];

const targets = await (await fetch("http://127.0.0.1:9222/json/list")).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
let id = 0;
const pending = new Map();
const send = (method, params = {}) =>
	new Promise((resolve, reject) => {
		const msgId = ++id;
		pending.set(msgId, { resolve, reject });
		ws.send(JSON.stringify({ id: msgId, method, params }));
	});
ws.addEventListener("message", (ev) => {
	const msg = JSON.parse(ev.data);
	if (msg.id && pending.has(msg.id)) {
		const { resolve, reject } = pending.get(msg.id);
		pending.delete(msg.id);
		msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
	}
});
await new Promise((r) => ws.addEventListener("open", r));
await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height: 844, deviceScaleFactor: 2, mobile: true });

const probe = `(() => {
	const doc = document.documentElement;
	const offenders = [];
	for (const el of document.querySelectorAll("body *")) {
		const r = el.getBoundingClientRect();
		if (r.width === 0) continue;
		if (r.right > doc.clientWidth + 1) {
			const cs = getComputedStyle(el);
			if (cs.position === "fixed" || cs.overflowX === "auto" || cs.overflowX === "scroll") continue;
			offenders.push({ tag: el.tagName, cls: (el.className || "").toString().slice(0, 40), right: Math.round(r.right), w: Math.round(r.width) });
			if (offenders.length >= 4) break;
		}
	}
	return { scrollW: doc.scrollWidth, clientW: doc.clientWidth, overflow: doc.scrollWidth > doc.clientWidth, offenders };
})()`;

for (const p of paths) {
	await send("Page.navigate", { url: `http://127.0.0.1:4321${p}` });
	await new Promise((r) => setTimeout(r, 3500));
	const res = await send("Runtime.evaluate", { expression: probe, returnByValue: true });
	const v = res.result.value;
	const flag = v.overflow ? "溢出" : "OK";
	console.log(`${String(p).padEnd(34)} ${flag.padEnd(6)} scroll=${v.scrollW} client=${v.clientW}`);
	if (v.offenders.length) {
		for (const o of v.offenders) console.log(`    ${o.tag} .${o.cls} right=${o.right} w=${o.w}`);
	}
}
ws.close();
process.exit(0);