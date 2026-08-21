---
layout: knowledge
title: ROS2 与 MoveIt 2
description: 搭建机械臂通信、模型描述、状态发布与运动规划框架。
permalink: /resources/embodied-ai/ros2-moveit/
knowledge_section: embodied-ai
doc_index: "机械臂运控组 · 2"
source_label: 从原有具身智能方向第二阶段整理
---

## 学习目标

让机械臂模型在 RViz 或仿真环境中正确显示并运动，掌握 ROS2 通信机制和 MoveIt 2 的基础规划流程。

## 核心内容

- ROS2 节点、话题、服务和动作。
- URDF/Xacro、关节限制、TF2 与 robot_state_publisher。
- MoveIt 2 规划组、碰撞模型、轨迹规划与执行。
- 仿真和实物驱动之间的接口边界。

## 配套课程

- [ROS2 零基础入门](https://www.bilibili.com/video/BV1AudeB6Ebv/)
- [古月居 ROS 入门 21 讲](https://www.bilibili.com/video/BV1zt411G7Vn/)
- [MoveIt 2 官方文档](https://moveit.picknik.ai/main/index.html)
- [MoveIt Tutorials](https://moveit.github.io/moveit_tutorials/)

## 阶段练习

完成一个多关节模型的 URDF/Xacro，验证 TF 树和关节方向，再用 MoveIt 2 规划并执行若干目标位姿，记录失败案例与原因。
