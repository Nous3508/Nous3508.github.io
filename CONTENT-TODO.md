# 内容待补清单

> 生成于 2026-11-28，由本轮迭代整理。按“影响读者体验的程度”排序。
> 每项都标了文件路径，改完直接能构建。

## P0 · 读者会点进去发现的空页

| 页面 | 文件 | 现状 | 需要你写 |
|---|---|---|---|
| ANSYS 仿真基础 | `src/content/posts/mechanical-ansys.md` | 占位（7 个计划点） | Workbench 流程、约束载荷、网格与结果判断 |
| 机械设计入门 | `src/content/posts/mechanical-design-intro.md` | 占位（7 个计划点） | 材料、标准件、传动、轴承、连接、加工装配 |
| 基础设计软件的使用 | `src/content/posts/mechanical-design-software.md` | 占位（4 个计划点） | 软件选择、安装、练习任务、验收标准 |
| 机器人机械结构设计 | `src/content/posts/mechanical-robot-structure.md` | 占位（8 个计划点） | 底盘、机械臂、夹爪、传动、关节、轻量化 |
| 常用工具与机械模型库 | `src/content/posts/mechanical-tools-library.md` | 占位（6 个计划点） | 软件、插件、标准件库、选型网站 |
| 相关资料 | `src/content/posts/mechanical-related.md` | 占位（5 个计划点） | 书单、手册、课程、协会文档 |

> 6 篇都是机械组系列的第 3–10 阶段，**它们是系列连续性的组成部分**，
> 不能简单删除或设为草稿，否则系列顺序会出现断点。

## P1 · 缺内容但有入口

| 位置 | 现状 | 需要你给 |
|---|---|---|
| 动态 `/dynamic/` | 空（0 条） | 三五行碎片即可：今天在调什么、踩了什么坑 |
| 项目页 `/projects/` | 2 个（六轴臂、URDF 校验器） | 其余 9 个仓库缺 README，只能先挂在仓库索引里 |
| 关于页 `/about/` | 用 profile 资料拼的 | 是否补一段自己的话（现在全是从 profile.yml 抄的） |

## P2 · 事实性信息缺省

| 项 | 现状 | 说明 |
|---|---|---|
| 文章发布日期 | 全部 `2026-11-28` | 迁移时原文没有日期。给我粒度（如“电控 5 月、机械 6 月”）我批量改 |
| 仓库 README | 14 个仓库里只有 1 个完整 | 有 README 我就能写项目页，否则只有一行描述 |
| 标签体系 | 27 个标签，21 个只用一次 | 是否合并（如“机器人结构”“机器人学”合为“机器人结构”） |

## 已确认不需要补的

- 页脚、404、搜索空态、项目空态：都已改成有引导的界面
- 许可协议：已链接到 CC BY-NC-SA 4.0 原文
- 社交链接、RSS/Atom/Sitemap：均已验证有效

## 怎么验证改完的效果

```bash
pnpm build                      # 构建
pnpm preview                    # 本地预览 http://localhost:4321
python scripts/audit/link-check.py     # 内部链接是否失效
python scripts/audit/content-audit.py  # 分类/标签/系列/描述一致性
```