---
title: URDF Inspector — 离线 URDF 校验与预览
published: 2026-11-27
image: "/assets/images/projects/urdf-inspector.svg"
description: 单个 HTML 文件即可双击打开的 URDF 校验器，检查关节、连杆、质量、惯量与网格引用，提前发现 RViz 里才会暴露的问题。
tags: [ROS2, 工具, 前端]
status: 维护中
order: 20
link:
  - label: GitHub
    icon: fa7-brands:github
    value: https://github.com/Nous3508/urdf-inspector
  - label: 在线试用
    value: https://nous3508.github.io/urdf-inspector/
---

## 它解决什么问题

机器人在 RViz 里加载失败，报错往往只有一句「模型有问题」，却不说哪里有问题。**URDF Inspector** 在打开模型之前先把文件读一遍：链接是否闭合、关节类型与轴向是否合法、质量和惯量有没有缺失、网格路径能不能找到。

## 形态

整个工具是**一个自包含的 HTML 文件**，双击即可在浏览器里打开，不需要安装依赖、不需要起服务、不需要联网——这对离线环境或临时排查很实用。

## 检查项

- 关节（joint）的父子链接引用是否完整
- 关节类型与轴向参数是否合法
- 连杆（link）的质量、惯量是否缺项
- 网格（mesh）路径与引用是否可解析
- 结构预览与三维查看

## 仓库信息

| 项 | 值 |
| --- | --- |
| 语言 | JavaScript |
| 创建 | 2026-11-27 |
| 最近更新 | 2026-11-28 |
| 形态 | 单文件静态页面 |

> 项目说明取自仓库描述；细节与用法以仓库为准。