/**
 * shortcuts.ts
 *
 * 键盘快捷键（渐进增强）：
 * - "/"      聚焦站内搜索（在输入框内输入时不触发）
 * - Escape   从搜索框退出并收起面板
 *
 * 只注册一次；Swup 切页会重跑模块脚本，靠 window 标记幂等。
 */

declare global {
	interface Window {
		__fireflyShortcuts?: boolean;
	}
}

function isTypingTarget(el: Element | null): boolean {
	if (!el) return false;
	const tag = el.tagName.toLowerCase();
	return (
		tag === "input" ||
		tag === "textarea" ||
		tag === "select" ||
		(el as HTMLElement).isContentEditable === true
	);
}

function findSearchInput(): HTMLInputElement | null {
	// 桌面端输入框在 #search-bar 内，移动端在 #search-panel 内；
	// 取第一个「真正可见」的，避免聚焦到隐藏节点导致无效。
	const candidates = [
		...document.querySelectorAll<HTMLInputElement>(
			"#search-bar input, #search-panel input, input[type='search'], input[name='q']",
		),
	];
	return candidates.find((el) => el.offsetParent !== null) ?? candidates[0] ?? null;
}

function openSearch(): void {
	const input = findSearchInput();
	if (input && input.offsetParent !== null) {
		input.focus();
		input.select?.();
		return;
	}
	const trigger = document.getElementById("search-switch");
	trigger?.click();
	window.setTimeout(() => {
		const next = findSearchInput();
		next?.focus();
		next?.select?.();
	}, 120);
}

function closeSearch(): void {
	const active = document.activeElement as HTMLElement | null;
	if (active && isTypingTarget(active)) active.blur();

	const panel = document.getElementById("search-panel");
	if (panel && !panel.classList.contains("float-panel-closed")) {
		panel.classList.add("float-panel-closed");
		panel.setAttribute("aria-hidden", "true");
		panel.setAttribute("inert", "");
		document.getElementById("search-switch")?.setAttribute("aria-expanded", "false");
	}
}

function onKeydown(event: KeyboardEvent): void {
	if (event.key === "Escape") {
		closeSearch();
		return;
	}

	if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
	if (isTypingTarget(document.activeElement)) return;

	event.preventDefault();
	openSearch();
}

/** 由 layout-init 调用一次 */
export function initShortcuts(): void {
	if (typeof window === "undefined") return;
	if (window.__fireflyShortcuts) return;
	window.__fireflyShortcuts = true;

	window.addEventListener("keydown", onKeydown);
}