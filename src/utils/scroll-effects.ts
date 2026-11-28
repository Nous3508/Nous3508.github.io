/**
 * scroll-effects.ts
 *
 * 首页视觉特效（渐进增强，无 JS 时内容照常可见）：
 * 1. 横幅视差：滚动时背景图以更慢的速度位移，制造纵深。
 * 2. 卡片渐显：进入视口时轻微上浮淡入。
 *
 * 约束：
 * - 仅在首页启用视差，移动端与 reduced-motion 下禁用。
 * - 滚动回调走 rAF 节流，只写 transform，不读布局。
 */

declare global {
	interface Window {
		__fireflyScrollEffects?: boolean;
	}
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function prefersReducedMotion(): boolean {
	return window.matchMedia(REDUCED_MOTION).matches;
}

function initParallax(): void {
	if (prefersReducedMotion()) return;
	if (!document.body.classList.contains("is-home")) return;
	if (window.innerWidth < 1024) return;

	const container = document.getElementById("banner-images-container");
	if (!container) return;

	let ticking = false;
	let lastY = 0;

	const apply = () => {
		ticking = false;
		const y = window.scrollY;
		if (y === lastY) return;
		lastY = y;

		// 超过一屏就不再计算，避免长页面无谓的样式写入
		if (y > window.innerHeight) {
			if (container.style.transform) container.style.transform = "";
			return;
		}
		// 0.18 的系数：背景看起来比内容“慢一点”
		container.style.transform = `translate3d(0, ${(y * 0.18).toFixed(2)}px, 0) scale(1.04)`;
	};

	container.style.willChange = "transform";
	window.addEventListener(
		"scroll",
		() => {
			if (ticking) return;
			ticking = true;
			requestAnimationFrame(apply);
		},
		{ passive: true },
	);
}

function initReveal(): void {
	if (prefersReducedMotion()) return;
	if (!("IntersectionObserver" in window)) return;

	const targets = Array.from(
		document.querySelectorAll<HTMLElement>(
			".post-card-wrapper, .path-board, .widget-layout, #post-container, .dropdown-item",
		),
	).slice(0, 40);
	if (targets.length === 0) return;

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				entry.target.classList.add("is-revealed");
				observer.unobserve(entry.target);
			}
		},
		{ rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
	);

	for (const el of targets) {
		// 首屏已可见的元素不加初始位移，避免开屏“抖一下”
		const rect = el.getBoundingClientRect();
		if (rect.top < window.innerHeight * 0.9) continue;
		el.classList.add("reveal");
		observer.observe(el);
	}

	// 兜底：预览缩略图、不可见 iframe 等环境里 IntersectionObserver 可能不触发，
	// 1.2s 后仍未显形的元素强制显形，避免内容永远停在透明状态。
	window.setTimeout(() => {
		for (const el of document.querySelectorAll<HTMLElement>(".reveal:not(.is-revealed)")) {
			el.classList.add("is-revealed");
		}
	}, 1200);
}



/**
 * 站点统计数字：进入视口时从 0 递增到真实值。
 * 只处理纯数字（允许千分位逗号），"今天" 之类的文本直接跳过。
 */
function initStatCountUp(): void {
	if (prefersReducedMotion()) return;

	const nodes = Array.from(
		document.querySelectorAll<HTMLElement>(
			"#site-stats span.font-bold, #site-stats [data-stat-id], [data-stat-id]",
		),
	);
	if (nodes.length === 0) return;

	const animate = (el: HTMLElement) => {
		const original = el.textContent?.trim() ?? "";
		const digits = original.replace(/,/g, "");
		if (!/^\d+$/.test(digits)) return;

		const target = Number(digits);
		if (!Number.isFinite(target) || target <= 0) return;

		const withComma = original.includes(",");
		const duration = 900;
		const start = performance.now();

		const frame = (now: number) => {
			const p = Math.min(1, (now - start) / duration);
			// easeOutCubic：起步快、收尾稳
			const eased = 1 - Math.pow(1 - p, 3);
			const value = Math.round(target * eased);
			el.textContent = withComma ? value.toLocaleString("en-US") : String(value);
			if (p < 1) requestAnimationFrame(frame);
			else el.textContent = original;
		};
		requestAnimationFrame(frame);
	};

	const observer = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (!entry.isIntersecting) continue;
				animate(entry.target as HTMLElement);
				observer.unobserve(entry.target);
			}
		},
		{ threshold: 0.4 },
	);

	for (const node of nodes) observer.observe(node);
}

/** 由 layout-init 调用一次 */
export function initScrollEffects(): void {
	if (typeof window === "undefined") return;
	if (window.__fireflyScrollEffects) return;
	window.__fireflyScrollEffects = true;

	// 等首屏布局稳定后再挂载，避免影响 LCP
	requestAnimationFrame(() => {
		initParallax();
		initReveal();
		initStatCountUp();
	});
}