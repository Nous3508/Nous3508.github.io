import {
	type NavBarConfig,
	type NavBarLink,
	type NavBarSearchConfig,
	NavBarSearchMethod,
} from "../types/navBarConfig";

// 主导航：6 项，其中「学习」「关于」带下拉
const getDynamicNavBarConfig = (): NavBarConfig => {
	const links: NavBarLink[] = [
		{
			name: "主页",
			url: "/",
			icon: "material-symbols:home",
		},
		{
			name: "学习",
			url: "#",
			icon: "material-symbols:school",
			children: [LinkPresets.Series, LinkPresets.Categories, LinkPresets.Tags, LinkPresets.Archive],
		},
		{
			name: "项目",
			url: "/projects/",
			icon: "material-symbols:rocket-launch",
			pageKey: "projects",
		},
		{
			name: "动态",
			url: "/dynamic/",
			icon: "material-symbols:forum-rounded",
			pageKey: "dynamic",
		},
		{
			name: "关于",
			url: "#",
			icon: "material-symbols:person",
			children: [LinkPresets.About, LinkPresets.Booknav, LinkPresets.Friends],
		},
		{
			name: "工具",
			url: "https://nous3508.github.io/nous3508-apps/",
			icon: "material-symbols:build",
			external: true,
		},
	];

	return { links } as NavBarConfig;
};

export const navBarSearchConfig: NavBarSearchConfig = {
	method: NavBarSearchMethod.PageFind,
};

export const LinkPresets: Record<string, NavBarLink> = {
	Home: { name: "主页", url: "/", icon: "material-symbols:home" },
	Archive: { name: "归档", url: "/archive/", icon: "material-symbols:archive" },
	Categories: { name: "分类", url: "/categories/", icon: "material-symbols:folder-open-rounded" },
	Tags: { name: "标签", url: "/tags/", icon: "material-symbols:tag-rounded" },
	Series: { name: "系列", url: "/series/", icon: "material-symbols:layers" },
	Friends: { name: "友链", url: "/friends/", icon: "material-symbols:link-2-rounded", pageKey: "friends" },
	Guestbook: { name: "留言", url: "/guestbook/", icon: "material-symbols:chat", pageKey: "guestbook" },
	Dynamic: { name: "动态", url: "/dynamic/", icon: "material-symbols:forum-rounded", pageKey: "dynamic" },
	Projects: { name: "项目", url: "/projects/", icon: "material-symbols:rocket-launch", pageKey: "projects" },
	Gallery: { name: "相册", url: "/gallery/", icon: "material-symbols:photo-library", pageKey: "gallery" },
	Booknav: { name: "书签导航", url: "/booknav/", icon: "material-symbols:bookmarks", pageKey: "booknav" },
	Sponsor: { name: "打赏", url: "/sponsor/", icon: "material-symbols:favorite", pageKey: "sponsor" },
	About: { name: "关于我", url: "/about/", icon: "material-symbols:person" },
};

export const navBarConfig: NavBarConfig = getDynamicNavBarConfig();
