/**
 * scroll-restore.ts
 *
 * Swup 无刷新跳转会替换容器内容，浏览器原生「后退保留滚动位置」因此失效：
 * 从首页滚到第二屏点进文章，再按后退会回到首页顶部。
 *
 * 这里用 sessionStorage 按 URL 记录滚动位置，只在浏览器前进/后退（popstate）时恢复。
 * 普通链接跳转仍按 Swup 默认行为回到顶部。
 */

declare global {
	interface Window {
		__fireflyScrollRestore?: boolean;
		__scrollRestoreHooked?: boolean;
	}
}

const KEY = "nous:scroll-positions";

function readMap(): Record<string, number> {
	try {
		return JSON.parse(sessionStorage.getItem(KEY) || "{}");
	} catch {
		return {};
	}
}

function writeMap(map: Record<string, number>): void {
	try {
		sessionStorage.setItem(KEY, JSON.stringify(map));
	} catch {
		/* 隐私模式下 sessionStorage 可能不可写，忽略 */
	}
}

function currentKey(): string {
	return `${window.location.pathname}${window.location.search}`;
}

function saveCurrent(key: string = currentKey()): void {
	const map = readMap();
	map[key] = Math.round(window.scrollY);
	writeMap(map);
}

// 最近一次「已经展示过」的页面地址。popstate 触发时 location 已切到新页，
// 此时滚动位置仍属于旧页，必须按旧地址记录，否则会污染新页的记录。
let lastKey = currentKey();

function normalize(url: string): string {
	try {
		const u = new URL(url, window.location.origin);
		return `${u.pathname}${u.search}`;
	} catch {
		return url;
	}
}

// 导航进行中不记录：Swup 的 visit:start 会把页面滚回顶部，
// 此时记下的位置是 0，会覆盖用户真实的阅读位置。
let navigating = false;

let ticking = false;
window.addEventListener(
	"scroll",
	() => {
		if (ticking) return;
		ticking = true;
		requestAnimationFrame(() => {
			ticking = false;
			if (!navigating) saveCurrent();
		});
	},
	{ passive: true },
);

// 点击站内链接前先记下当前位置，避免 Swup 替换内容后拿不到旧的 scrollY
document.addEventListener(
	"click",
	(event) => {
		const anchor = (event.target as Element | null)?.closest?.("a[href]");
		if (!anchor) return;
		const href = anchor.getAttribute("href") || "";
		if (/^(mailto:|tel:|javascript:|#)/i.test(href)) return;
		if (anchor.getAttribute("target") === "_blank") return;
		try {
			const url = new URL((anchor as HTMLAnchorElement).href, window.location.origin);
			if (url.origin !== window.location.origin) return;
		} catch {
			return;
		}
		saveCurrent();
	},
	true,
);

// 浏览器前进/后退：捕获阶段先按「离开的页面」记录位置，早于 Swup 的回顶逻辑
window.addEventListener(
	"popstate",
	() => {
		saveCurrent(lastKey);
	},
	{ capture: true },
);

function installSwupHooks(): void {
	const swup = window.swup;
	if (!swup?.hooks) return;
	if (window.__scrollRestoreHooked) return;
	window.__scrollRestoreHooked = true;

	swup.hooks.on("visit:start", () => {
		navigating = true;
	});

	let pendingTarget: number | null = null;

	const applyPending = () => {
		if (pendingTarget === null) return;
		window.scrollTo({ top: pendingTarget, behavior: "instant" as ScrollBehavior });
	};

	swup.hooks.on("page:view", (visit: { history?: { popstate?: boolean }; to?: { url?: string } }) => {
		const key = normalize(visit.to?.url || window.location.href);
		// 无论前进还是后退，先把 lastKey 更新为「当前展示的页面」
		lastKey = key;

		// 只在浏览器前进/后退时恢复；普通跳转保持回顶部
		if (!visit?.history?.popstate) {
			pendingTarget = null;
			return;
		}
		const target = readMap()[key];
		if (typeof target !== "number") return;

		// Swup 在切页动画期间会多次调整滚动（visit:start 回顶、布局稳定后重算），
		// 单次 scrollTo 会被覆盖。这里在多个时间点重复落位，直到超过动画窗口。
		pendingTarget = target;
		requestAnimationFrame(applyPending);
		for (const delay of [80, 200, 350, 600]) {
			window.setTimeout(applyPending, delay);
		}
	});

	// 动画结束（visit:end）再补一次，避免最后一帧被覆盖
	swup.hooks.on("visit:end", () => {
		window.setTimeout(applyPending, 60);
		window.setTimeout(() => {
			navigating = false;
		}, 400);
	});
}

/** 由 layout-init 调用一次（Swup 切页会重跑模块脚本，需要幂等） */
export function initScrollRestore(): void {
	if (typeof window === "undefined") return;
	if (window.__fireflyScrollRestore) return;
	window.__fireflyScrollRestore = true;

	// Swup 由 @swup/astro 注入，时机可能晚于本脚本；轮询等待其就绪
	let attempts = 0;
	const tryInstall = () => {
		if (window.swup?.hooks) {
			installSwupHooks();
			return;
		}
		if (attempts++ > 60) return; // 最多等 6 秒
		window.setTimeout(tryInstall, 100);
	};
	tryInstall();
}