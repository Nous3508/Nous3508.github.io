import type { BooknavGroup, BooknavPageConfig } from "../types/booknavConfig";

export const booknavPageConfig: BooknavPageConfig = {
	title: "书签导航",
	description: "常用站点、学习资料与工具入口",
	favicon: {
		enabled: true,
		api: "https://a.favicon.im/{domain}",
	},
};

export const booknavConfig: BooknavGroup[] = [
	{
		id: "daily",
		name: "常用",
		icon: "material-symbols:star-rounded",
		desc: "每天都会打开的站点",
		weight: 100,
		items: [
			{ title: "GitHub", url: "https://github.com/Nous3508", desc: "代码与项目", icon: "fa7-brands:github", weight: 10 },
			{ title: "Bilibili", url: "https://www.bilibili.com/", desc: "课程与教程", icon: "fa7-brands:bilibili", weight: 9 },
			{ title: "知网", url: "https://www.cnki.net/", desc: "文献检索", weight: 8 },
			{ title: "飞书", url: "https://feishu.cn/", desc: "文档协作", weight: 7 },
		],
	},
	{
		id: "embedded",
		name: "嵌入式与电控",
		icon: "material-symbols:memory",
		desc: "C、单片机、PCB",
		weight: 90,
		items: [
			{ title: "ST STM32 Education", url: "https://www.st.com/content/st_com/en/support/learning/stm32-education.html", desc: "官方学习资料", weight: 10 },
			{ title: "STM32 入门教程（江协科技）", url: "https://www.bilibili.com/video/BV1GztDe4En7/", desc: "B 站视频课", weight: 9 },
			{ title: "STM32 HAL 库开发", url: "https://www.bilibili.com/video/BV1vt4y1k7DV", desc: "HAL + CubeMX", weight: 8 },
			{ title: "51 单片机入门教程（江协科技）", url: "https://www.bilibili.com/video/BV1MJ411A7cV/", desc: "入门第一阶段", weight: 7 },
			{ title: "嘉立创 EDA PCB 设计 100 讲", url: "https://www.bilibili.com/video/BV1wsCrB8ES8/", desc: "PCB 设计", weight: 6 },
			{ title: "C 语言环境设置与 VS Code", url: "https://www.bilibili.com/video/BV112z3YUEmU/", desc: "开发环境", weight: 5 },
		],
	},
	{
		id: "robotics",
		name: "机器人与运控",
		icon: "material-symbols:precision-manufacturing",
		desc: "ROS2、MoveIt、机器人学",
		weight: 80,
		items: [
			{ title: "ROS 2 官方文档", url: "https://docs.ros.org/en/rolling/index.html", desc: "权威文档", weight: 10 },
			{ title: "古月居 ROS 入门 21 讲", url: "https://www.bilibili.com/video/BV1zt411G7Vn/", desc: "ROS 入门", weight: 9 },
			{ title: "ROS2 零基础入门", url: "https://www.bilibili.com/video/BV1AudeB6Ebv/", desc: "B 站视频课", weight: 8 },
			{ title: "ROS 快速入门教程", url: "https://www.bilibili.com/video/BV1BP4y1o7pw/", desc: "速查", weight: 7 },
			{ title: "Robotics 机器人学合集", url: "https://www.bilibili.com/video/BV1gL4y177s4/", desc: "理论", weight: 6 },
			{ title: "工业机器人技术基础", url: "https://www.bilibili.com/video/BV1C7411K7HP/", desc: "基础课", weight: 5 },
		],
	},
	{
		id: "mechanical",
		name: "机械设计",
		icon: "material-symbols:settings",
		desc: "CAD、建模、仿真",
		weight: 70,
		items: [
			{ title: "CAD 2020 入门级教程", url: "https://www.bilibili.com/video/BV1Hx411f772/", desc: "二维绘图", weight: 10 },
			{ title: "AutoCAD 机械制图入门", url: "https://www.bilibili.com/video/BV1qP41187Pq/", desc: "制图规范", weight: 9 },
			{ title: "AutoCAD CAD 零基础入门", url: "https://www.bilibili.com/video/BV1b741127mm/", desc: "零基础", weight: 8 },
			{ title: "ANSYS Academic Resources", url: "https://www.ansys.com/academic/learning-resources", desc: "官方教学资源", weight: 7 },
		],
	},
];
