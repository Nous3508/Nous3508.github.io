import type { SidebarLayoutConfig } from "../types/sidebarConfig";

export const sidebarLayoutConfig: SidebarLayoutConfig = {
	enable: true,
	position: "both",
	tabletSidebar: "left",
	hideSidebarOnPostPage: false,
	noSidebarContentWidth: 0.6,

	leftComponents: [
		{ type: "profile", enable: true, position: "top", showOnPostPage: true },
		{ type: "announcement", enable: false, position: "top", showOnPostPage: true },
		{
			// 顶部分类胶囊条已经列出全部分类，侧栏重复一份只会增加噪音
			type: "categories",
			enable: false,
			position: "sticky",
			showOnPostPage: true,
			specificConfig: { collapseThreshold: 5 },
		},
		{
			type: "tags",
			enable: true,
			position: "sticky",
			// 阅读文章时不显示标签云：29 个标签在正文旁是干扰，列表页仍然展示
			showOnPostPage: false,
			specificConfig: { collapseThreshold: 10 },
		},
	],

	rightComponents: [
		{
			type: "dynamic",
			enable: false,
			position: "top",
			showOnPostPage: true,
			specificConfig: { dynamic: { limit: 2 } },
		},
		{ type: "stats", enable: true, position: "top", showOnPostPage: false },
		{
			type: "calendar",
			enable: true,
			// 显示标题，否则这个挂件看不出是什么；热力图在内容集中同一天时没有信息量，先关掉。
			showTitle: true,
			position: "sticky",
			showOnPostPage: false,
			specificConfig: { calendar: { showHeatmap: false } },
		},
		{
			type: "sidebarToc",
			enable: true,
			position: "sticky",
			showOnPostPage: true,
			hideOnNonPostPage: true,
		},
	],
};
